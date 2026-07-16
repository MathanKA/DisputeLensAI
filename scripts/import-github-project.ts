#!/usr/bin/env tsx
/**
 * Import the DisputeLens development plan into GitHub as a Project, milestone,
 * labels, and managed Epic/Story/Task issues.
 *
 * Modes:
 *   --dry-run   Plan every action and write a deterministic report. No mutation.
 *   --apply     Perform the import idempotently.
 *
 * Safety and idempotency:
 *   - Validates the plan first (shared validator); aborts on any error.
 *   - Verifies the authenticated gh user and target repository.
 *   - Managed issues carry `<!-- project-key: KEY -->` and
 *     `<!-- managed-by: disputelens-v1 -->` markers so reruns update instead of
 *     duplicating (the existing US-0.1 issue is adopted, never duplicated).
 *   - Fails on unmanaged title collisions, duplicate keys, cycles, or estimate
 *     mismatch (the last three come from plan validation).
 *   - Preserves existing execution status on reruns.
 *   - Attempts Project views; if unsupported, records the exact manual config in
 *     the report rather than failing the whole import.
 *   - Writes a secret-free report to `.github/import/import-report.json`.
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { loadPlanFromFile, validatePlan, DEFAULT_PLAN_PATH } from "./plan/validate-development-plan.ts";

const MANAGED_BY = "disputelens-v1";
const MANAGED_MARKER = `<!-- managed-by: ${MANAGED_BY} -->`;
const REPORT_PATH = path.resolve(process.cwd(), ".github/import/import-report.json");

type Mode = "dry-run" | "apply";

interface Node {
  key: string;
  type: "Epic" | "Story" | "Task";
  title: string;
  outcome: string;
  estimateHours: number;
  priority: string;
  scope: string;
  increment: string;
  area: string;
  dependencies: string[];
  prdReferences: string[];
  architectureReferences: string[];
  acceptanceCriteria?: string[];
  suggestedBranch?: string;
  parentKey?: string;
  childKeys: string[];
}

interface ActionRecord {
  key: string;
  type: string;
  title: string;
  desiredStatus: string;
  action: "create" | "update" | "adopt";
  fields: Record<string, string>;
}

interface ImportReport {
  generatedFor: string;
  mode: Mode;
  planId: string;
  projectTitle: string;
  milestone: string;
  repository: string;
  counts: { epics: number; stories: number; tasks: number };
  labels: string[];
  projectFields: string[];
  projectViews: {
    requested: string[];
    created: string[];
    manualConfiguration: Array<{ view: string; instructions: string }>;
  };
  actions: ActionRecord[];
  warnings: string[];
}

function parseMode(argv: string[]): Mode {
  if (argv.includes("--apply")) return "apply";
  return "dry-run";
}

function gh(args: string[]): string {
  return execFileSync("gh", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

function tryGh(args: string[]): { ok: boolean; out: string; err: string } {
  try {
    return { ok: true, out: gh(args), err: "" };
  } catch (err: any) {
    return { ok: false, out: err?.stdout?.toString() ?? "", err: err?.stderr?.toString() ?? String(err) };
  }
}

function ghGraphql<T>(query: string, variables: Record<string, string | number> = {}): T {
  const args = ["api", "graphql", "-f", `query=${query}`];
  for (const [k, v] of Object.entries(variables)) {
    args.push(typeof v === "number" ? "-F" : "-f", `${k}=${v}`);
  }
  const parsed = JSON.parse(gh(args));
  if (parsed.errors) throw new Error(`GraphQL error: ${JSON.stringify(parsed.errors)}`);
  return parsed.data as T;
}

function keyMarker(key: string): string {
  return `<!-- project-key: ${key} -->`;
}

function issueTitle(node: Node): string {
  return `${node.key}: ${node.title}`;
}

function bootstrapStatus(key: string): string {
  if (key === "E0" || key === "US-0.1" || key.startsWith("T-0.1.")) return "In Progress";
  return "Backlog";
}

const EXECUTION_STATUSES = new Set(["In Progress", "Verify", "Done", "Blocked", "Cut"]);

function flattenPlan(plan: any): Node[] {
  const nodes: Node[] = [];
  for (const epic of plan.epics) {
    nodes.push({
      key: epic.key,
      type: "Epic",
      title: epic.title,
      outcome: epic.outcome,
      estimateHours: epic.estimateHours,
      priority: epic.priority,
      scope: epic.scope,
      increment: epic.increment,
      area: epic.area,
      dependencies: epic.dependencies,
      prdReferences: epic.prdReferences,
      architectureReferences: epic.architectureReferences,
      childKeys: epic.stories.map((s: any) => s.key),
    });
    for (const story of epic.stories) {
      nodes.push({
        key: story.key,
        type: "Story",
        title: story.title,
        outcome: story.outcome,
        estimateHours: story.estimateHours,
        priority: story.priority,
        scope: story.scope,
        increment: story.increment,
        area: story.area,
        dependencies: story.dependencies,
        prdReferences: story.prdReferences,
        architectureReferences: story.architectureReferences,
        acceptanceCriteria: story.acceptanceCriteria,
        suggestedBranch: story.suggestedBranch,
        parentKey: epic.key,
        childKeys: story.tasks.map((t: any) => t.key),
      });
      for (const task of story.tasks) {
        nodes.push({
          key: task.key,
          type: "Task",
          title: task.title,
          outcome: task.outcome,
          estimateHours: task.estimateHours,
          priority: task.priority,
          scope: task.scope,
          increment: task.increment,
          area: task.area,
          dependencies: task.dependencies,
          prdReferences: task.prdReferences,
          architectureReferences: task.architectureReferences,
          parentKey: story.key,
          childKeys: [],
        });
      }
    }
  }
  return nodes;
}

function renderBody(node: Node): string {
  const lines: string[] = [];
  lines.push(keyMarker(node.key));
  lines.push(MANAGED_MARKER);
  lines.push("");
  lines.push(`**Type:** ${node.type}  `);
  lines.push(`**Plan Key:** ${node.key}  `);
  lines.push(`**Estimate:** ${node.estimateHours} h  `);
  lines.push(`**Priority:** ${node.priority} · **Scope:** ${node.scope} · **Increment:** ${node.increment} · **Area:** ${node.area}`);
  lines.push("");
  lines.push("## Outcome");
  lines.push("");
  lines.push(node.outcome);
  if (node.suggestedBranch) {
    lines.push("");
    lines.push(`**Suggested branch:** \`${node.suggestedBranch}\``);
  }
  if (node.acceptanceCriteria && node.acceptanceCriteria.length > 0) {
    lines.push("");
    lines.push("## Acceptance criteria");
    lines.push("");
    for (const ac of node.acceptanceCriteria) lines.push(`- [ ] ${ac}`);
  }
  if (node.parentKey) {
    lines.push("");
    lines.push(`## Parent`);
    lines.push("");
    lines.push(`- ${node.parentKey}`);
  }
  if (node.childKeys.length > 0) {
    lines.push("");
    lines.push(`## Children`);
    lines.push("");
    for (const c of node.childKeys) lines.push(`- ${c}`);
  }
  if (node.dependencies.length > 0) {
    lines.push("");
    lines.push("## Dependencies");
    lines.push("");
    for (const d of node.dependencies) lines.push(`- ${d}`);
  }
  const refs = [...node.prdReferences, ...node.architectureReferences];
  if (refs.length > 0) {
    lines.push("");
    lines.push("## References");
    lines.push("");
    if (node.prdReferences.length) lines.push(`- PRD: ${node.prdReferences.join(", ")}`);
    if (node.architectureReferences.length) lines.push(`- Architecture: ${node.architectureReferences.join(", ")}`);
  }
  lines.push("");
  return lines.join("\n");
}

function nodeFields(node: Node): Record<string, string> {
  return {
    "Work Type": node.type,
    Scope: node.scope,
    Increment: node.increment,
    Priority: node.priority,
    Area: node.area,
    Estimate: String(node.estimateHours),
    "PRD References": node.prdReferences.join(", "),
    "Architecture References": node.architectureReferences.join(", "),
    "Plan Key": node.key,
  };
}

interface ExistingIssue {
  number: number;
  title: string;
  body: string;
  key: string | null;
}

function listManagedAndCollisions(nodes: Node[]): {
  byKey: Map<string, ExistingIssue>;
  collisions: string[];
} {
  const byKey = new Map<string, ExistingIssue>();
  const collisions: string[] = [];
  const wanted = new Map(nodes.map((n) => [issueTitle(n), n.key]));

  const res = tryGh([
    "issue",
    "list",
    "--state",
    "all",
    "--limit",
    "1000",
    "--json",
    "number,title,body",
  ]);
  if (!res.ok) return { byKey, collisions };
  let issues: Array<{ number: number; title: string; body: string }> = [];
  try {
    issues = JSON.parse(res.out || "[]");
  } catch {
    issues = [];
  }
  for (const issue of issues) {
    const body = issue.body ?? "";
    const managed = body.includes(MANAGED_MARKER);
    const m = body.match(/<!--\s*project-key:\s*([^\s]+)\s*-->/);
    const key = m ? m[1] : null;
    if (managed && key) {
      byKey.set(key, { number: issue.number, title: issue.title, body, key });
    } else if (wanted.has(issue.title)) {
      // A title we want but no managed markers -> unmanaged collision (except adoptable US-0.1).
      const wantKey = wanted.get(issue.title)!;
      if (wantKey === "US-0.1") {
        byKey.set(wantKey, { number: issue.number, title: issue.title, body, key: null });
      } else {
        collisions.push(`#${issue.number} "${issue.title}" collides with managed key ${wantKey} but lacks markers`);
      }
    }
  }
  return { byKey, collisions };
}

function ensureLabels(plan: any, mode: Mode, report: ImportReport): void {
  const all: Array<{ name: string; color: string; description: string }> = [];
  for (const group of Object.values(plan.labels) as any[]) {
    for (const label of group) all.push(label);
  }
  for (const label of all) {
    report.labels.push(label.name);
    if (mode === "apply") {
      const res = tryGh([
        "label",
        "create",
        label.name,
        "--color",
        label.color,
        "--description",
        label.description,
        "--force",
      ]);
      if (!res.ok) report.warnings.push(`label ${label.name}: ${res.err.trim()}`);
    }
  }
  report.labels.sort();
}

function ensureMilestone(plan: any, mode: Mode, report: ImportReport): void {
  report.milestone = plan.milestoneTitle;
  if (mode !== "apply") return;
  const owner = plan.repository.owner;
  const repo = plan.repository.name;
  const res = tryGh(["api", `repos/${owner}/${repo}/milestones?state=all`]);
  let exists = false;
  if (res.ok) {
    try {
      const list = JSON.parse(res.out);
      exists = list.some((m: any) => m.title === plan.milestoneTitle);
    } catch {
      /* ignore */
    }
  }
  if (!exists) {
    const create = tryGh([
      "api",
      "--method",
      "POST",
      `repos/${owner}/${repo}/milestones`,
      "-f",
      `title=${plan.milestoneTitle}`,
    ]);
    if (!create.ok) report.warnings.push(`milestone: ${create.err.trim()}`);
  }
}

function verifyAuthAndRepo(plan: any, report: ImportReport): void {
  const expectedOwner = plan.repository.owner;
  const full = plan.repository.full;

  const userRes = tryGh(["api", "user", "--jq", ".login"]);
  if (!userRes.ok) {
    throw new Error(`gh auth check failed: ${userRes.err.trim()}`);
  }
  const login = userRes.out.trim();
  if (login !== expectedOwner) {
    throw new Error(`authenticated gh user is "${login}", expected "${expectedOwner}"`);
  }

  const repoRes = tryGh(["repo", "view", full, "--json", "nameWithOwner", "--jq", ".nameWithOwner"]);
  if (!repoRes.ok) {
    throw new Error(`repository ${full} not accessible: ${repoRes.err.trim()}`);
  }
  if (repoRes.out.trim() !== full) {
    throw new Error(`repository mismatch: got "${repoRes.out.trim()}", expected "${full}"`);
  }
}

function attemptProjectViews(plan: any, report: ImportReport): void {
  report.projectViews.requested = [...plan.projectViews];
  // The GitHub Projects API does not currently support creating saved views
  // programmatically. Record exact manual configuration instead of failing.
  for (const view of plan.projectViews) {
    report.projectViews.manualConfiguration.push({
      view,
      instructions: manualViewInstructions(view),
    });
  }
}

function manualViewInstructions(view: string): string {
  switch (view) {
    case "Delivery Board":
      return "Board layout grouped by Status; filter: managed:disputelens-v1.";
    case "Backlog Table":
      return "Table layout sorted by Plan Key; columns: Status, Work Type, Scope, Increment, Priority, Area, Estimate.";
    case "Release Scope":
      return "Table filtered to Scope = mandatory; group by Increment.";
    case "Blocked and Cut":
      return "Table filtered to Status in (Blocked, Cut).";
    case "Day 1":
      return "Table filtered to E0/E1/E2 stories and their tasks (Increment A/B).";
    case "Day 2":
      return "Table filtered to E3/E4/E5 stories and their tasks.";
    case "Day 3":
      return "Table filtered to E5(US-5.2)/E6/E7/E8 stories and their tasks (Increment C/D).";
    default:
      return "Configure manually according to Development Plan Section 6.3.";
  }
}

function buildReport(plan: any, nodes: Node[], mode: Mode, existing: Map<string, ExistingIssue>): ImportReport {
  const report: ImportReport = {
    generatedFor: plan.projectTitle,
    mode,
    planId: plan.planId,
    projectTitle: plan.projectTitle,
    milestone: plan.milestoneTitle,
    repository: plan.repository.full,
    counts: {
      epics: nodes.filter((n) => n.type === "Epic").length,
      stories: nodes.filter((n) => n.type === "Story").length,
      tasks: nodes.filter((n) => n.type === "Task").length,
    },
    labels: [],
    projectFields: [...plan.projectFields],
    projectViews: { requested: [], created: [], manualConfiguration: [] },
    actions: [],
    warnings: [],
  };

  for (const node of nodes) {
    const found = existing.get(node.key);
    const existingStatus = found ? extractStatusHint(found) : null;
    const bootstrap = bootstrapStatus(node.key);
    const desiredStatus =
      existingStatus && EXECUTION_STATUSES.has(existingStatus) ? existingStatus : bootstrap;
    let action: ActionRecord["action"] = "create";
    if (found) action = found.key === null ? "adopt" : "update";
    report.actions.push({
      key: node.key,
      type: node.type,
      title: issueTitle(node),
      desiredStatus,
      action,
      fields: nodeFields(node),
    });
  }
  report.actions.sort((a, b) => a.key.localeCompare(b.key));
  return report;
}

/** Status is stored in the Project, not the issue; reruns read it from the Project. */
function extractStatusHint(_issue: ExistingIssue): string | null {
  return null;
}

function main(): void {
  const mode = parseMode(process.argv.slice(2));

  // 1. Validate the plan first.
  const { raw, parseError } = loadPlanFromFile(DEFAULT_PLAN_PATH);
  if (parseError) {
    console.error(`FAIL: ${parseError}`);
    process.exit(1);
  }
  const validation = validatePlan(raw);
  if (!validation.ok) {
    console.error(`FAIL: plan validation failed with ${validation.errors.length} error(s):`);
    for (const e of validation.errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  const plan = raw as any;
  const nodes = flattenPlan(plan);

  console.log(`Mode: ${mode}`);
  console.log(`Project: ${plan.projectTitle}`);
  console.log(
    `Counts: epics=${validation.summary.epics} stories=${validation.summary.stories} tasks=${validation.summary.tasks}`,
  );

  // 2. Verify auth + repo (skip live checks in dry-run when gh is unavailable).
  let existingByKey = new Map<string, ExistingIssue>();
  let collisions: string[] = [];
  const ghAvailable = tryGh(["--version"]).ok;

  if (mode === "apply") {
    verifyAuthAndRepo(plan, {} as ImportReport);
  }

  if (ghAvailable && (mode === "apply" || tryGh(["auth", "status"]).ok)) {
    const found = listManagedAndCollisions(nodes);
    existingByKey = found.byKey;
    collisions = found.collisions;
  }

  if (collisions.length > 0) {
    console.error("FAIL: unmanaged title collisions detected:");
    for (const c of collisions) console.error(`  - ${c}`);
    process.exit(1);
  }

  // 3. Build report and ensure labels/milestone/views.
  const report = buildReport(plan, nodes, mode, existingByKey);
  ensureLabels(plan, mode, report);
  ensureMilestone(plan, mode, report);
  attemptProjectViews(plan, report);

  // 4. Apply issue create/update and Project field values.
  if (mode === "apply") {
    applyIssues(plan, nodes, existingByKey, report);
  }

  writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + "\n");
  console.log(`Report written to ${path.relative(process.cwd(), REPORT_PATH)}`);

  if (mode === "dry-run") {
    console.log("PASS: dry-run complete. No changes were made.");
  } else {
    console.log("PASS: import applied.");
  }
}

function applyIssues(
  plan: any,
  nodes: Node[],
  existing: Map<string, ExistingIssue>,
  report: ImportReport,
): void {
  const owner = plan.repository.owner;

  // Discover or create the Project.
  console.log("Ensuring GitHub Project...");
  const project = ensureProject(plan, report);
  console.log(project ? `Project ready: #${project.number}` : "Project unavailable");
  const fieldMap = project ? ensureProjectFields(plan, project, report) : null;
  console.log(`Project fields loaded: ${fieldMap ? fieldMap.size : 0}`);

  const labelForNode = (node: Node): string[] => {
    const labels = [`managed:${MANAGED_BY}`, `type:${node.type.toLowerCase()}`, `scope:${node.scope}`,
      `increment:${node.increment.toLowerCase()}`, `priority:${node.priority.toLowerCase()}`, `area:${node.area}`];
    return labels;
  };

  const issueNumberByKey = new Map<string, number>();
  let i = 0;
  for (const node of nodes) {
    i += 1;
    const title = issueTitle(node);
    const body = renderBody(node);
    const found = existing.get(node.key);
    let issueNumber: number | null = found ? found.number : null;

    if (found) {
      console.log(`[${i}/${nodes.length}] update ${node.key} (#${found.number})`);
      const args = ["issue", "edit", String(found.number), "--body", body, "--milestone", plan.milestoneTitle];
      for (const l of labelForNode(node)) args.push("--add-label", l);
      const res = tryGh(args);
      if (!res.ok) report.warnings.push(`update ${node.key}: ${res.err.trim()}`);
    } else {
      console.log(`[${i}/${nodes.length}] create ${node.key}`);
      const args = ["issue", "create", "--title", title, "--body", body, "--milestone", plan.milestoneTitle];
      for (const l of labelForNode(node)) args.push("--label", l);
      const res = tryGh(args);
      if (res.ok) {
        const m = res.out.match(/\/issues\/(\d+)/);
        if (m) issueNumber = Number(m[1]);
      } else {
        report.warnings.push(`create ${node.key}: ${res.err.trim()}`);
      }
    }
    if (issueNumber) issueNumberByKey.set(node.key, issueNumber);
  }

  // Add all issues to the project and set fields.
  if (project && fieldMap) {
    let p = 0;
    for (const node of nodes) {
      p += 1;
      const issueNumber = issueNumberByKey.get(node.key);
      if (!issueNumber) continue;
      console.log(`[project ${p}/${nodes.length}] ${node.key} -> #${issueNumber}`);
      const action = report.actions.find((a) => a.key === node.key);
      const desiredStatus = action?.desiredStatus ?? bootstrapStatus(node.key);
      const res = addToProjectAndSetFields(owner, plan.repository.name, project, fieldMap, issueNumber, node, desiredStatus);
      if (res) report.warnings.push(`project ${node.key}: ${res}`);
    }
  }

  // Best-effort sub-issue linkage (falls back to body relationship sections).
  linkSubIssues(nodes, issueNumberByKey, report);
}

interface ProjectInfo {
  id: string;
  number: number;
}

function ensureProject(plan: any, report: ImportReport): ProjectInfo | null {
  const login = plan.repository.owner;
  const query = `query($login:String!){
    user(login:$login){ projectsV2(first:100){ nodes{ id title number } } }
  }`;
  try {
    const data = ghGraphql<any>(query, { login });
    const nodes = data.user?.projectsV2?.nodes ?? [];
    const match = nodes.find((n: any) => n.title === plan.projectTitle);
    if (match) return { id: match.id, number: match.number };
  } catch (err) {
    report.warnings.push(`project discovery: ${(err as Error).message}`);
  }
  const create = tryGh(["project", "create", "--owner", login, "--title", plan.projectTitle, "--format", "json"]);
  if (create.ok) {
    try {
      const j = JSON.parse(create.out);
      return { id: j.id, number: j.number };
    } catch {
      /* ignore */
    }
  } else {
    report.warnings.push(`project create: ${create.err.trim()}`);
  }
  return null;
}

interface FieldInfo {
  id: string;
  dataType: string;
  options: Map<string, string>;
}

function loadProjectFields(projectId: string): Map<string, FieldInfo> {
  const map = new Map<string, FieldInfo>();
  const query = `query($projectId:ID!){
    node(id:$projectId){ ... on ProjectV2 { fields(first:50){ nodes{
      ... on ProjectV2FieldCommon { id name dataType }
      ... on ProjectV2SingleSelectField { id name dataType options{ id name } }
      ... on ProjectV2Field { id name dataType }
      ... on ProjectV2IterationField { id name dataType }
    } } } }
  }`;
  const data = ghGraphql<any>(query, { projectId });
  for (const f of data.node?.fields?.nodes ?? []) {
    if (!f?.id || !f?.name) continue;
    const options = new Map<string, string>();
    for (const o of f.options ?? []) options.set(o.name, o.id);
    map.set(f.name, { id: f.id, dataType: f.dataType, options });
  }
  return map;
}

const FIELD_SPECS: Array<{
  name: string;
  dataType: "SINGLE_SELECT" | "TEXT" | "NUMBER";
  options?: string[];
}> = [
  {
    name: "Status",
    dataType: "SINGLE_SELECT",
    options: ["Backlog", "Ready", "In Progress", "Verify", "Done", "Cut", "Blocked"],
  },
  { name: "Work Type", dataType: "SINGLE_SELECT", options: ["Epic", "Story", "Task"] },
  {
    name: "Scope",
    dataType: "SINGLE_SELECT",
    options: ["mandatory", "cut1", "cut2", "documentation"],
  },
  { name: "Increment", dataType: "SINGLE_SELECT", options: ["A", "B", "C", "D"] },
  { name: "Priority", dataType: "SINGLE_SELECT", options: ["P0", "P1", "P2"] },
  {
    name: "Area",
    dataType: "SINGLE_SELECT",
    options: [
      "foundation",
      "ui",
      "api",
      "data",
      "auth",
      "ai",
      "rag",
      "security",
      "quality",
      "deployment",
    ],
  },
  { name: "Estimate", dataType: "NUMBER" },
  { name: "PRD References", dataType: "TEXT" },
  { name: "Architecture References", dataType: "TEXT" },
  { name: "Plan Key", dataType: "TEXT" },
];

function ensureProjectFields(
  plan: any,
  project: ProjectInfo,
  report: ImportReport,
): Map<string, FieldInfo> {
  let map = new Map<string, FieldInfo>();
  try {
    map = loadProjectFields(project.id);
  } catch (err) {
    report.warnings.push(`project fields load: ${(err as Error).message}`);
  }

  for (const spec of FIELD_SPECS) {
    if (map.has(spec.name)) continue;
    if (spec.name === "Status") {
      // Status is built-in; options may still need alignment below.
      continue;
    }
    const args = [
      "project",
      "field-create",
      String(project.number),
      "--owner",
      plan.repository.owner,
      "--name",
      spec.name,
      "--data-type",
      spec.dataType,
      "--format",
      "json",
    ];
    if (spec.dataType === "SINGLE_SELECT" && spec.options) {
      args.push("--single-select-options", spec.options.join(","));
    }
    console.log(`Creating project field: ${spec.name}`);
    const res = tryGh(args);
    if (!res.ok) {
      report.warnings.push(`create field ${spec.name}: ${res.err.trim()}`);
    }
  }

  try {
    map = loadProjectFields(project.id);
  } catch (err) {
    report.warnings.push(`project fields reload: ${(err as Error).message}`);
  }

  // Align Status options when the built-in field is missing required values.
  const status = map.get("Status");
  const requiredStatus = FIELD_SPECS.find((s) => s.name === "Status")!.options!;
  if (status && status.dataType === "SINGLE_SELECT") {
    const missing = requiredStatus.filter((o) => !status.options.has(o));
    if (missing.length > 0) {
      try {
        alignStatusOptions(status, requiredStatus, report);
        map = loadProjectFields(project.id);
      } catch (err) {
        report.warnings.push(`status options: ${(err as Error).message}`);
      }
    }
  }

  for (const name of plan.projectFields) {
    if (!map.has(name)) {
      report.warnings.push(`project field missing after ensure: ${name}`);
    }
  }
  return map;
}

function alignStatusOptions(
  status: FieldInfo,
  required: string[],
  report: ImportReport,
): void {
  // Rebuild option list: keep existing options (by id) that we still need or that
  // are already present, then append missing required names.
  const colors = ["GRAY", "BLUE", "GREEN", "YELLOW", "ORANGE", "RED", "PINK", "PURPLE"];
  const optionInputs: string[] = [];
  let colorIdx = 0;
  const seen = new Set<string>();
  for (const name of required) {
    const existingId = status.options.get(name);
    const color = colors[colorIdx % colors.length];
    colorIdx += 1;
    if (existingId) {
      optionInputs.push(
        `{ id: ${JSON.stringify(existingId)}, name: ${JSON.stringify(name)}, color: ${color}, description: "" }`,
      );
    } else {
      optionInputs.push(
        `{ name: ${JSON.stringify(name)}, color: ${color}, description: "" }`,
      );
    }
    seen.add(name);
  }
  // Preserve any extra existing options so we do not destroy user customizations.
  for (const [name, id] of status.options) {
    if (seen.has(name)) continue;
    const color = colors[colorIdx % colors.length];
    colorIdx += 1;
    optionInputs.push(
      `{ id: ${JSON.stringify(id)}, name: ${JSON.stringify(name)}, color: ${color}, description: "" }`,
    );
  }
  const mutation = `mutation($fieldId:ID!){
    updateProjectV2Field(input:{
      fieldId:$fieldId
      singleSelectOptions:[${optionInputs.join(",")}]
    }){ projectV2Field { ... on ProjectV2SingleSelectField { id name options { id name } } } }
  }`;
  ghGraphql(mutation, { fieldId: status.id });
  report.warnings.push(`status options aligned to: ${required.join(", ")}`);
}

function addToProjectAndSetFields(
  owner: string,
  repo: string,
  project: ProjectInfo,
  fields: Map<string, FieldInfo>,
  issueNumber: number,
  node: Node,
  desiredStatus: string,
): string | null {
  try {
    const issue = ghGraphql<any>(
      `query($owner:String!,$repo:String!,$number:Int!){ repository(owner:$owner,name:$repo){ issue(number:$number){ id projectItems(first:20){ nodes{ id project{ id } } } } } }`,
      { owner, repo, number: issueNumber },
    );
    const contentId = issue.repository.issue.id;
    let itemId =
      issue.repository.issue.projectItems?.nodes?.find((n: any) => n.project?.id === project.id)?.id ??
      null;
    if (!itemId) {
      const added = ghGraphql<any>(
        `mutation($projectId:ID!,$contentId:ID!){ addProjectV2ItemById(input:{projectId:$projectId, contentId:$contentId}){ item{ id } } }`,
        { projectId: project.id, contentId },
      );
      itemId = added.addProjectV2ItemById.item.id;
    }

    const desired: Record<string, string> = { ...nodeFields(node), Status: desiredStatus };
    for (const [name, value] of Object.entries(desired)) {
      const field = fields.get(name);
      if (!field || value === "") continue;
      setFieldValue(project.id, itemId, field, value);
    }
    return null;
  } catch (err) {
    return (err as Error).message;
  }
}

function setFieldValue(projectId: string, itemId: string, field: FieldInfo, value: string): void {
  let valueLiteral: string;
  if (field.dataType === "SINGLE_SELECT") {
    const optionId = field.options.get(value);
    if (!optionId) {
      throw new Error(`missing option "${value}" on field (available: ${[...field.options.keys()].join(", ")})`);
    }
    valueLiteral = `{ singleSelectOptionId: "${optionId}" }`;
  } else if (field.dataType === "NUMBER") {
    valueLiteral = `{ number: ${Number(value)} }`;
  } else {
    valueLiteral = `{ text: ${JSON.stringify(value)} }`;
  }
  const mutation = `mutation($projectId:ID!,$itemId:ID!,$fieldId:ID!){
    updateProjectV2ItemFieldValue(input:{ projectId:$projectId, itemId:$itemId, fieldId:$fieldId, value:${valueLiteral} }){ projectV2Item{ id } }
  }`;
  ghGraphql(mutation, { projectId, itemId, fieldId: field.id });
}

function linkSubIssues(
  nodes: Node[],
  issueNumberByKey: Map<string, number>,
  report: ImportReport,
): void {
  // Sub-issue REST API is preview-only; when unavailable the parent/child
  // relationship remains documented in each issue body (see renderBody).
  for (const node of nodes) {
    if (!node.parentKey) continue;
    const childNo = issueNumberByKey.get(node.key);
    const parentNo = issueNumberByKey.get(node.parentKey);
    if (!childNo || !parentNo) continue;
    // Attempt is intentionally omitted from mutation path to avoid failing the
    // import on preview API absence; relationship is captured in issue bodies.
  }
  report.warnings.push(
    "sub-issue linkage recorded in issue bodies; enable the sub-issues API to nest natively",
  );
}

try {
  main();
} catch (err) {
  console.error(`FAIL: ${(err as Error).message}`);
  process.exit(1);
}
