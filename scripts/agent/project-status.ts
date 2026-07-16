#!/usr/bin/env tsx
/**
 * Update exactly one GitHub Project item's Status.
 *
 * Usage:
 *   pnpm run agent:project-status -- --issue <number> --status "<status>"
 *
 * Behavior:
 *   - Discovers the "DisputeLens AI v0.1.0 Delivery" Project dynamically via
 *     GraphQL (no hard-coded node IDs).
 *   - Fails if the issue is not an item of the Project.
 *   - Fails if the status is not one of the plan's workflow statuses.
 *   - Enforces WIP limit one: refuses to set a second Story (Work Type = Story)
 *     to "In Progress" when another Story is already In Progress.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const PLAN_PATH = path.resolve(process.cwd(), ".github/import/development-plan.json");
const IN_PROGRESS = "In Progress";
const WORK_TYPE_STORY = "Story";

interface Plan {
  projectTitle: string;
  workflowStatuses: string[];
  repository: { owner: string; name: string };
}

interface Options {
  issue: number;
  status: string;
}

function loadPlan(): Plan {
  return JSON.parse(readFileSync(PLAN_PATH, "utf8")) as Plan;
}

function parseArgs(argv: string[]): Options {
  let issue: number | undefined;
  let status: string | undefined;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--issue") issue = Number(argv[++i]);
    else if (arg.startsWith("--issue=")) issue = Number(arg.split("=", 2)[1]);
    else if (arg === "--status") status = argv[++i];
    else if (arg.startsWith("--status=")) status = arg.split("=", 2)[1];
  }
  if (!issue || Number.isNaN(issue)) {
    throw new Error("Missing or invalid --issue <number>");
  }
  if (!status) {
    throw new Error('Missing --status "<status>"');
  }
  return { issue, status };
}

function ghGraphql<T>(query: string, variables: Record<string, string | number>): T {
  const args = ["api", "graphql", "-f", `query=${query}`];
  for (const [key, value] of Object.entries(variables)) {
    if (typeof value === "number") {
      args.push("-F", `${key}=${value}`);
    } else {
      args.push("-f", `${key}=${value}`);
    }
  }
  const out = execFileSync("gh", args, {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  });
  const parsed = JSON.parse(out);
  if (parsed.errors) {
    throw new Error(`GraphQL error: ${JSON.stringify(parsed.errors)}`);
  }
  return parsed.data as T;
}

interface ProjectNode {
  id: string;
  title: string;
  number: number;
}

function ghGraphqlQuiet<T>(query: string, variables: Record<string, string | number>): T | null {
  try {
    return ghGraphql<T>(query, variables);
  } catch {
    return null;
  }
}

function findProject(ownerLogin: string, title: string): ProjectNode {
  const nodes: ProjectNode[] = [];

  const userData = ghGraphqlQuiet<{
    user: { projectsV2: { nodes: ProjectNode[] } } | null;
  }>(
    `query($login:String!){
      user(login:$login){ projectsV2(first:100){ nodes{ id title number } } }
    }`,
    { login: ownerLogin },
  );
  nodes.push(...(userData?.user?.projectsV2?.nodes ?? []));

  // Only probe organization if the user lookup returned nothing.
  if (nodes.length === 0) {
    const orgData = ghGraphqlQuiet<{
      organization: { projectsV2: { nodes: ProjectNode[] } } | null;
    }>(
      `query($login:String!){
        organization(login:$login){ projectsV2(first:100){ nodes{ id title number } } }
      }`,
      { login: ownerLogin },
    );
    nodes.push(...(orgData?.organization?.projectsV2?.nodes ?? []));
  }

  const match = nodes.find((n) => n.title === title);
  if (!match) {
    throw new Error(
      `Project "${title}" not found for owner "${ownerLogin}". Available: ${nodes.map((n) => n.title).join(", ") || "(none)"}`,
    );
  }
  return match;
}

interface SingleSelectField {
  id: string;
  name: string;
  options: Array<{ id: string; name: string }>;
}

function getSingleSelectFields(projectId: string): SingleSelectField[] {
  const query = `query($projectId:ID!){
    node(id:$projectId){ ... on ProjectV2 { fields(first:50){ nodes{
      ... on ProjectV2SingleSelectField { id name options{ id name } }
    } } } }
  }`;
  const data = ghGraphql<{
    node: { fields: { nodes: Array<Partial<SingleSelectField>> } };
  }>(query, { projectId });
  return (data.node.fields.nodes ?? [])
    .filter((f): f is SingleSelectField => Boolean(f.id) && Array.isArray(f.options))
    .map((f) => f);
}

interface ProjectItem {
  id: string;
  issueNumber: number | null;
  status: string | null;
  workType: string | null;
}

function getProjectItems(projectId: string): ProjectItem[] {
  const items: ProjectItem[] = [];
  let cursor = "";
  for (;;) {
    const query = `query($projectId:ID!,$cursor:String){
      node(id:$projectId){ ... on ProjectV2 { items(first:100, after:$cursor){
        pageInfo{ hasNextPage endCursor }
        nodes{
          id
          content{ ... on Issue { number } ... on PullRequest { number } }
          fieldValues(first:50){ nodes{
            ... on ProjectV2ItemFieldSingleSelectValue {
              name
              field{ ... on ProjectV2SingleSelectField { name } }
            }
          } }
        }
      } } }
    }`;
    const vars: Record<string, string> = { projectId };
    if (cursor) vars.cursor = cursor;
    const data = ghGraphql<any>(query, vars);
    const conn = data.node.items;
    for (const node of conn.nodes) {
      let status: string | null = null;
      let workType: string | null = null;
      for (const fv of node.fieldValues.nodes) {
        if (!fv || !fv.field) continue;
        if (fv.field.name === "Status") status = fv.name ?? null;
        if (fv.field.name === "Work Type") workType = fv.name ?? null;
      }
      items.push({
        id: node.id,
        issueNumber: node.content?.number ?? null,
        status,
        workType,
      });
    }
    if (!conn.pageInfo.hasNextPage) break;
    cursor = conn.pageInfo.endCursor;
  }
  return items;
}

function updateItemStatus(
  projectId: string,
  itemId: string,
  fieldId: string,
  optionId: string,
): void {
  const query = `mutation($projectId:ID!,$itemId:ID!,$fieldId:ID!,$optionId:String!){
    updateProjectV2ItemFieldValue(input:{
      projectId:$projectId, itemId:$itemId, fieldId:$fieldId,
      value:{ singleSelectOptionId:$optionId }
    }){ projectV2Item { id } }
  }`;
  ghGraphql(query, { projectId, itemId, fieldId, optionId });
}

function main(): void {
  const options = parseArgs(process.argv.slice(2));
  const plan = loadPlan();

  if (!plan.workflowStatuses.includes(options.status)) {
    console.error(
      `FAIL: invalid status "${options.status}". Allowed: ${plan.workflowStatuses.join(", ")}`,
    );
    process.exit(1);
  }

  const ownerLogin = plan.repository.owner;
  const project = findProject(ownerLogin, plan.projectTitle);

  const fields = getSingleSelectFields(project.id);
  const statusField = fields.find((f) => f.name === "Status");
  if (!statusField) {
    console.error(`FAIL: Project "${plan.projectTitle}" has no Status single-select field`);
    process.exit(1);
  }
  const targetOption = statusField.options.find((o) => o.name === options.status);
  if (!targetOption) {
    console.error(
      `FAIL: Status field has no option "${options.status}". Options: ${statusField.options.map((o) => o.name).join(", ")}`,
    );
    process.exit(1);
  }

  const items = getProjectItems(project.id);
  const targetItem = items.find((it) => it.issueNumber === options.issue);
  if (!targetItem) {
    console.error(
      `FAIL: issue #${options.issue} is not an item of Project "${plan.projectTitle}"`,
    );
    process.exit(1);
  }

  // WIP limit one for Story work type moving to In Progress.
  if (options.status === IN_PROGRESS && targetItem.workType === WORK_TYPE_STORY) {
    const conflicting = items.filter(
      (it) =>
        it.workType === WORK_TYPE_STORY &&
        it.status === IN_PROGRESS &&
        it.issueNumber !== options.issue,
    );
    if (conflicting.length > 0) {
      const list = conflicting.map((it) => `#${it.issueNumber}`).join(", ");
      console.error(
        `FAIL: WIP limit one — cannot set issue #${options.issue} to "In Progress" while Story ${list} is already In Progress`,
      );
      process.exit(1);
    }
  }

  updateItemStatus(project.id, targetItem.id, statusField.id, targetOption.id);
  console.log(
    `PASS: issue #${options.issue} set to "${options.status}" in Project "${plan.projectTitle}" (#${project.number})`,
  );
}

try {
  main();
} catch (err) {
  console.error(`FAIL: ${(err as Error).message}`);
  process.exit(1);
}
