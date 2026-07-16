# DisputeLens Story Loop

Tool-neutral canonical story execution skill for DisputeLens AI.

## When to use

Use this skill for every authorized implementation story after E0. Do not begin work without an approved GitHub story and a clean authorization boundary.

## Required read order

1. `docs/DisputeLens_AI_Vision_v1.0.md`
2. `docs/DisputeLens_AI_PRD_v1.0.md`
3. `docs/DisputeLens_AI_Architecture_v1.0.md`
4. `docs/DisputeLens_AI_Development_Plan_v1.0.md`
5. `AGENTS.md`
6. Active run manifest under `.agents/runs/`, when applicable
7. Approved story issue
8. Child task issues
9. Existing repository patterns
10. Package scripts in `package.json`

## Authorization rules

- Autonomous execution is prohibited unless exactly one valid active run manifest exists.
- Zero active manifests is valid when no autonomous run is authorized.
- More than one active manifest is always invalid.
- Manual human authorization for a single story does not require an active manifest, but still requires an approved story and clean working tree.

## Story-loop sequence

1. **Validate authorization** — confirm story key, issue number, authority hierarchy, and run-manifest state.
2. **Validate story readiness** — Definition of Ready must pass.
3. **Validate dependencies** — prior stories, tasks, and hard gates must be complete.
4. **Set story In Progress** — `pnpm run agent:project-status -- --issue <n> --status "In Progress"` (WIP limit one).
5. **Synchronize staging** — `git switch staging && git pull --ff-only origin staging`.
6. **Create exact approved branch** — from latest `staging` using the approved naming pattern.
7. **Implement smallest coherent vertical slice** — only story-scoped files.
8. **Run focused checks** — story-relevant validators and tests.
9. **Run full checks** — applicable repository quality gate.
10. **Perform visual/manual verification** where applicable.
11. **Invoke independent verifier** — read-only context using `.agents/verifiers/disputelens-story-verifier.md`.
12. **Stage only story-related files**.
13. **Create signed commit** — `git commit -S`.
14. **Verify local signature** — `git verify-commit HEAD`.
15. **Push branch**.
16. **Open one PR to staging**.
17. **Monitor CI**.
18. **Confirm remote signature**.
19. **Merge only when authorized** — merge commit; retain feature branch.
20. **Update tasks and story** statuses.
21. **Run epic convergence** when the final story completes.
22. **Stop before next epic** unless separately authorized.

## Retry budgets

| Budget | Maximum |
|---|---:|
| Implementation repair | 1 |
| Verifier rerun | 1 |
| Transient CI rerun | 1 |
| Deployment repair | 1 when applicable |

Persist counters in the active run manifest when autonomy is enabled. Restarting an agent must not reset counters. Exhausted budgets are a hard stop.

## Interrupted-run recovery

1. Inspect working tree, branch, PR, and Project status.
2. Read the active run manifest, if any, and restore retry counters.
3. Do not create a second active manifest.
4. Resume at the last incomplete phase without redoing irreversible merges.
5. If authority is unclear, stop and report `BLOCKED`.

## Hard stops

Follow `AGENTS.md` hard stops. Examples include wrong base branch, signing failure, Databricks AI Search substitution, more than one active manifest, and scope expansion beyond the authorized story.

## Non-goals for this skill

- Do not duplicate full product policy from `AGENTS.md`.
- Do not perform independent verification inside the same mutable context as implementation.
- Do not open release PRs unless the authorized story is the release story.
