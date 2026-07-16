import { describe, expect, it } from "vitest";
import {
  DEFAULT_PLAN_PATH,
  loadPlanFromFile,
  validatePlan,
} from "../scripts/plan/validate-development-plan.ts";

describe("development plan", () => {
  const { raw, parseError } = loadPlanFromFile(DEFAULT_PLAN_PATH);

  it("loads valid JSON", () => {
    expect(parseError).toBeUndefined();
    expect(raw).toBeTruthy();
  });

  it("passes validation with expected counts", () => {
    const result = validatePlan(raw);
    expect(result.errors).toEqual([]);
    expect(result.ok).toBe(true);
    expect(result.summary.epics).toBe(9);
    expect(result.summary.stories).toBe(16);
    expect(result.summary.tasks).toBe(71);
    expect(result.summary.taskHours).toBe(34.5);
    expect(result.summary.epicHours).toBe(34.5);
    expect(result.summary.plannedHours).toBe(34.5);
  });

  it("rejects a plan with duplicate keys and bad counts", () => {
    const broken = structuredClone(raw) as any;
    // Duplicate a task key within the same story.
    broken.epics[0].stories[0].tasks.push({
      ...broken.epics[0].stories[0].tasks[0],
    });
    const result = validatePlan(broken);
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.startsWith("duplicate-key"))).toBe(true);
  });

  it("rejects scheduled P2 work", () => {
    const broken = structuredClone(raw) as any;
    broken.epics[0].stories[0].priority = "P2";
    const result = validatePlan(broken);
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.startsWith("p2-scheduled"))).toBe(true);
  });

  it("reports a clear error on invalid JSON shape", () => {
    const result = validatePlan({ planId: "x" });
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});
