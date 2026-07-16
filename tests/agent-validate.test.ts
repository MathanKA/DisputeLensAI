import { describe, expect, it } from "vitest";
import {
  collectActiveManifests,
  validateAgentControl,
} from "../scripts/agent/validate-agent-control.ts";

describe("agent control surface", () => {
  it("validates the governance surface with no active run", () => {
    const result = validateAgentControl({ expectNoActiveRun: true });
    expect(result.errors).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it("finds zero or one active run manifest", () => {
    const { active, errors } = collectActiveManifests();
    expect(errors).toEqual([]);
    expect(active.length).toBeLessThanOrEqual(1);
  });

  it("fails when a specific active run is expected but none is active", () => {
    const result = validateAgentControl({ expectActiveRun: "nonexistent-run" });
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.startsWith("expect"))).toBe(true);
  });
});
