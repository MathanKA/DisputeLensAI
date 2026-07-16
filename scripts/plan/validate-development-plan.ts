#!/usr/bin/env tsx
/**
 * Validate `.github/import/development-plan.json`.
 *
 * Fails (non-zero exit) on invalid JSON, missing fields, duplicate keys,
 * missing parents, missing dependencies, dependency cycles, estimate
 * mismatches, wrong backlog counts, invalid enums, invalid branch patterns,
 * missing acceptance criteria, missing references, or scheduled P2 work.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { z } from "zod";

export const DEFAULT_PLAN_PATH = path.resolve(
  process.cwd(),
  ".github/import/development-plan.json",
);

const EXPECTED_EPICS = 9;
const EXPECTED_STORIES = 16;
const EXPECTED_TASKS = 71;

const referenceArray = z.array(z.string());

const taskSchema = z.object({
  key: z.string().min(1),
  title: z.string().min(1),
  outcome: z.string().min(1),
  estimateHours: z.number().nonnegative(),
  priority: z.string().min(1),
  scope: z.string().min(1),
  increment: z.string().min(1),
  area: z.string().min(1),
  dependencies: z.array(z.string()),
  parentStoryKey: z.string().min(1),
  prdReferences: referenceArray,
  architectureReferences: referenceArray,
});

const storySchema = z.object({
  key: z.string().min(1),
  title: z.string().min(1),
  outcome: z.string().min(1),
  estimateHours: z.number().nonnegative(),
  priority: z.string().min(1),
  scope: z.string().min(1),
  increment: z.string().min(1),
  area: z.string().min(1),
  dependencies: z.array(z.string()),
  parentEpicKey: z.string().min(1),
  suggestedBranch: z.string().min(1),
  prdReferences: referenceArray,
  architectureReferences: referenceArray,
  acceptanceCriteria: z.array(z.string()),
  tasks: z.array(taskSchema),
});

const epicSchema = z.object({
  key: z.string().min(1),
  title: z.string().min(1),
  outcome: z.string().min(1),
  estimateHours: z.number().nonnegative(),
  priority: z.string().min(1),
  scope: z.string().min(1),
  increment: z.string().min(1),
  area: z.string().min(1),
  dependencies: z.array(z.string()),
  prdReferences: referenceArray,
  architectureReferences: referenceArray,
  stories: z.array(storySchema),
});

const planSchema = z.object({
  planId: z.string().min(1),
  release: z.string().min(1),
  milestoneTitle: z.string().min(1),
  projectTitle: z.string().min(1),
  repository: z.object({
    owner: z.string().min(1),
    name: z.string().min(1),
    full: z.string().min(1),
  }),
  branchPolicy: z.object({
    release: z.string().min(1),
    integration: z.string().min(1),
    mergeMethod: z.string().min(1),
    featureBranchRetention: z.string().min(1),
    issuePrefix: z.string().min(1),
    wipLimit: z.number(),
    approvedBranchPrefixes: z.array(z.string()).min(1),
    branchPattern: z.string().min(1),
  }),
  capacity: z.object({
    plannedHours: z.number(),
    contingencyHours: z.number(),
    totalHours: z.number(),
  }),
  workflowStatuses: z.array(z.string()).min(1),
  workTypes: z.array(z.string()).min(1),
  scopeValues: z.array(z.string()).min(1),
  increments: z.array(z.string()).min(1),
  priorities: z.array(z.string()).min(1),
  areas: z.array(z.string()).min(1),
  labels: z.record(z.string(), z.array(z.object({ name: z.string() }).passthrough())),
  projectFields: z.array(z.string()).min(1),
  projectViews: z.array(z.string()).min(1),
  hardGates: z.array(z.object({ id: z.string() }).passthrough()).min(1),
  neverCutScope: z.array(z.string()).min(1),
  cutLine: z.object({ cut1: z.array(z.string()), cut2: z.array(z.string()) }),
  definitionOfReady: z.array(z.string()).min(1),
  definitionOfDone: z.array(z.string()).min(1),
  epics: z.array(epicSchema).min(1),
});

export type Plan = z.infer<typeof planSchema>;

const STORY_BRANCH_PATTERN =
  /^(feat|fix|chore|test|docs)\/dl-(<issue>|[0-9]+)-[a-z0-9]+(-[a-z0-9]+)*$/;

const round2 = (n: number): number => Math.round(n * 100) / 100;

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  summary: {
    epics: number;
    stories: number;
    tasks: number;
    epicHours: number;
    taskHours: number;
    plannedHours: number;
  };
}

export function loadPlanFromFile(planPath: string = DEFAULT_PLAN_PATH): {
  raw?: unknown;
  parseError?: string;
} {
  let text: string;
  try {
    text = readFileSync(planPath, "utf8");
  } catch (err) {
    return { parseError: `Cannot read plan file at ${planPath}: ${(err as Error).message}` };
  }
  try {
    return { raw: JSON.parse(text) };
  } catch (err) {
    return { parseError: `Invalid JSON in ${planPath}: ${(err as Error).message}` };
  }
}

export function validatePlan(raw: unknown): ValidationResult {
  const errors: string[] = [];
  const emptySummary = {
    epics: 0,
    stories: 0,
    tasks: 0,
    epicHours: 0,
    taskHours: 0,
    plannedHours: 0,
  };

  const parsed = planSchema.safeParse(raw);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      errors.push(`shape: ${issue.path.join(".") || "<root>"}: ${issue.message}`);
    }
    return { ok: false, errors, summary: emptySummary };
  }

  const plan = parsed.data;

  const allowedScopes = new Set(plan.scopeValues);
  const allowedPriorities = new Set(plan.priorities);
  const allowedIncrements = new Set(plan.increments);
  const allowedAreas = new Set(plan.areas);

  // Collect keys for uniqueness and reference resolution.
  const epicKeys = new Set<string>();
  const storyKeys = new Set<string>();
  const taskKeys = new Set<string>();
  const allKeys = new Set<string>();
  const dependencyEdges = new Map<string, string[]>();

  const registerKey = (kind: string, key: string): void => {
    if (allKeys.has(key)) {
      errors.push(`duplicate-key: ${kind} key "${key}" is not unique across the plan`);
    }
    allKeys.add(key);
  };

  let storyCount = 0;
  let taskCount = 0;
  let epicHoursSum = 0;
  let taskHoursSum = 0;

  const checkEnums = (kind: string, item: {
    key: string;
    scope: string;
    priority: string;
    increment: string;
    area: string;
  }): void => {
    if (!allowedScopes.has(item.scope)) {
      errors.push(`enum: ${kind} "${item.key}" has invalid scope "${item.scope}"`);
    }
    if (!allowedPriorities.has(item.priority)) {
      errors.push(`enum: ${kind} "${item.key}" has invalid priority "${item.priority}"`);
    }
    if (!allowedIncrements.has(item.increment)) {
      errors.push(`enum: ${kind} "${item.key}" has invalid increment "${item.increment}"`);
    }
    if (!allowedAreas.has(item.area)) {
      errors.push(`enum: ${kind} "${item.key}" has invalid area "${item.area}"`);
    }
    if (item.priority === "P2") {
      errors.push(
        `p2-scheduled: ${kind} "${item.key}" is priority P2; the plan schedules zero P2 work`,
      );
    }
  };

  for (const epic of plan.epics) {
    registerKey("epic", epic.key);
    epicKeys.add(epic.key);
    dependencyEdges.set(epic.key, epic.dependencies);
    checkEnums("epic", epic);
    epicHoursSum += epic.estimateHours;

    if (epic.architectureReferences.length < 1) {
      errors.push(`references: epic "${epic.key}" must have at least one architectureReference`);
    }

    let storyHoursForEpic = 0;
    for (const story of epic.stories) {
      storyCount++;
      registerKey("story", story.key);
      storyKeys.add(story.key);
      dependencyEdges.set(story.key, story.dependencies);
      checkEnums("story", story);
      storyHoursForEpic += story.estimateHours;

      if (story.parentEpicKey !== epic.key) {
        errors.push(
          `parent: story "${story.key}" declares parentEpicKey "${story.parentEpicKey}" but is nested under "${epic.key}"`,
        );
      }
      if (story.acceptanceCriteria.length < 1) {
        errors.push(`acceptance: story "${story.key}" must have at least one acceptance criterion`);
      }
      if (!STORY_BRANCH_PATTERN.test(story.suggestedBranch)) {
        errors.push(
          `branch: story "${story.key}" has invalid suggestedBranch "${story.suggestedBranch}"`,
        );
      }
      // E0 may rely on architecture refs only; E1+ stories need at least one of PRD/Arch.
      const isE0 = epic.key === "E0";
      if (story.architectureReferences.length < 1 && !isE0) {
        errors.push(
          `references: story "${story.key}" must have at least one architectureReference`,
        );
      }
      if (!isE0 && story.prdReferences.length < 1 && story.architectureReferences.length < 1) {
        errors.push(
          `references: story "${story.key}" must have at least one PRD or Architecture reference`,
        );
      }
      if (isE0 && story.architectureReferences.length < 1) {
        errors.push(
          `references: E0 story "${story.key}" must have at least one architectureReference`,
        );
      }

      let taskHoursForStory = 0;
      for (const task of story.tasks) {
        taskCount++;
        registerKey("task", task.key);
        taskKeys.add(task.key);
        dependencyEdges.set(task.key, task.dependencies);
        checkEnums("task", task);
        taskHoursForStory += task.estimateHours;
        taskHoursSum += task.estimateHours;

        if (task.parentStoryKey !== story.key) {
          errors.push(
            `parent: task "${task.key}" declares parentStoryKey "${task.parentStoryKey}" but is nested under "${story.key}"`,
          );
        }
      }

      if (round2(taskHoursForStory) !== round2(story.estimateHours)) {
        errors.push(
          `estimate: story "${story.key}" estimate ${story.estimateHours}h != sum of task estimates ${round2(taskHoursForStory)}h`,
        );
      }
    }

    if (round2(storyHoursForEpic) !== round2(epic.estimateHours)) {
      errors.push(
        `estimate: epic "${epic.key}" estimate ${epic.estimateHours}h != sum of story estimates ${round2(storyHoursForEpic)}h`,
      );
    }
  }

  // Dependency references must resolve to real keys.
  for (const [key, deps] of dependencyEdges.entries()) {
    for (const dep of deps) {
      if (!allKeys.has(dep)) {
        errors.push(`dependency: "${key}" depends on unknown key "${dep}"`);
      }
    }
  }

  // Dependency cycle detection (DFS across the full graph).
  const cycle = detectCycle(dependencyEdges);
  if (cycle) {
    errors.push(`cycle: dependency cycle detected: ${cycle.join(" -> ")}`);
  }

  // Backlog counts.
  if (plan.epics.length !== EXPECTED_EPICS) {
    errors.push(`count: expected ${EXPECTED_EPICS} epics, found ${plan.epics.length}`);
  }
  if (storyCount !== EXPECTED_STORIES) {
    errors.push(`count: expected ${EXPECTED_STORIES} stories, found ${storyCount}`);
  }
  if (taskCount !== EXPECTED_TASKS) {
    errors.push(`count: expected ${EXPECTED_TASKS} tasks, found ${taskCount}`);
  }

  // Planned total vs capacity.
  if (round2(epicHoursSum) !== round2(plan.capacity.plannedHours)) {
    errors.push(
      `capacity: epic estimate sum ${round2(epicHoursSum)}h != capacity.plannedHours ${plan.capacity.plannedHours}h`,
    );
  }
  if (round2(taskHoursSum) !== round2(plan.capacity.plannedHours)) {
    errors.push(
      `capacity: task estimate sum ${round2(taskHoursSum)}h != capacity.plannedHours ${plan.capacity.plannedHours}h`,
    );
  }
  if (
    round2(plan.capacity.plannedHours + plan.capacity.contingencyHours) !==
    round2(plan.capacity.totalHours)
  ) {
    errors.push(
      `capacity: plannedHours + contingencyHours != totalHours (${plan.capacity.plannedHours} + ${plan.capacity.contingencyHours} != ${plan.capacity.totalHours})`,
    );
  }

  return {
    ok: errors.length === 0,
    errors,
    summary: {
      epics: plan.epics.length,
      stories: storyCount,
      tasks: taskCount,
      epicHours: round2(epicHoursSum),
      taskHours: round2(taskHoursSum),
      plannedHours: plan.capacity.plannedHours,
    },
  };
}

function detectCycle(edges: Map<string, string[]>): string[] | null {
  const WHITE = 0;
  const GRAY = 1;
  const BLACK = 2;
  const color = new Map<string, number>();
  const stack: string[] = [];
  for (const key of edges.keys()) color.set(key, WHITE);

  const visit = (node: string): string[] | null => {
    color.set(node, GRAY);
    stack.push(node);
    for (const next of edges.get(node) ?? []) {
      if (!edges.has(next)) continue; // unknown deps reported separately
      const c = color.get(next);
      if (c === GRAY) {
        const idx = stack.indexOf(next);
        return [...stack.slice(idx), next];
      }
      if (c === WHITE) {
        const found = visit(next);
        if (found) return found;
      }
    }
    stack.pop();
    color.set(node, BLACK);
    return null;
  };

  for (const key of edges.keys()) {
    if (color.get(key) === WHITE) {
      const found = visit(key);
      if (found) return found;
    }
  }
  return null;
}

function main(): void {
  const planPath = process.argv[2] ?? DEFAULT_PLAN_PATH;
  const { raw, parseError } = loadPlanFromFile(planPath);
  if (parseError) {
    console.error(`FAIL: ${parseError}`);
    process.exit(1);
  }

  const result = validatePlan(raw);
  if (!result.ok) {
    console.error(`FAIL: development plan validation found ${result.errors.length} error(s):`);
    for (const err of result.errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log("PASS: development plan is valid.");
  console.log(
    `  epics=${result.summary.epics} stories=${result.summary.stories} tasks=${result.summary.tasks}`,
  );
  console.log(
    `  epicHours=${result.summary.epicHours} taskHours=${result.summary.taskHours} plannedHours=${result.summary.plannedHours}`,
  );
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  main();
}
