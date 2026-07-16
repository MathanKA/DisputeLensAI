# Agent run manifests

Run manifests authorize bounded autonomous multi-story execution.

## Rules

- Zero active manifests is valid when autonomous execution is not authorized.
- Exactly one active manifest is required only when autonomy is explicitly expected.
- More than one active manifest is always invalid.
- Manifests must validate against `schema.json`.
- After E0, no active autonomous run should remain unless a later story explicitly authorizes one.

## File naming

Use: `<run-id>.json`
Example: `e1-walking-skeleton.json`

Do not store secrets in manifests.

## Validation

```bash
pnpm run agent:validate -- --expect-no-active-run
pnpm run agent:validate -- --expect-active-run <runId>
```
