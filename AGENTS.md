# AGENTS.md — DisputeLens AI

Project-specific agent execution rules for `MathanKA/DisputeLensAI`.

## Purpose and environment

DisputeLens AI is an AI-assisted transaction-dispute investigation workspace for a fictional fintech (NovaPay). Delivery is a three-day, solo Scrumban build with a 36-hour capacity ceiling. Agents implement only authorized stories under this file, the controlling documents, and an optional active run manifest.

Runtime environment targets:

- Node.js 24
- pnpm (exact version pinned in `package.json`)
- Public GitHub repository `MathanKA/DisputeLensAI`
- Integration branch `staging`
- Release branch `main`

## Document authority

```text
Vision > PRD > Architecture > Development Plan > approved story > tasks > repository patterns
```

Canonical paths:

1. `docs/DisputeLens_AI_Vision_v1.0.md` — Source of Truth baseline
2. `docs/DisputeLens_AI_PRD_v1.0.md` — Frozen for implementation
3. `docs/DisputeLens_AI_Architecture_v1.0.md` — Approved
4. `docs/DisputeLens_AI_Development_Plan_v1.0.md` — Approved
5. Approved GitHub stories and acceptance criteria
6. Engineering tasks and implementation notes
7. Existing repository patterns

`docs/ENGINEERING_PROJECT_PLAYBOOK_MASTER.md` is a process reference. Project-specific values in this repository override generic playbook placeholders.

## Product identity

DisputeLens AI helps a NovaPay Analyst or Reviewer investigate synthetic card or UPI disputes. The AI retrieves evidence, searches policies, calculates deadlines, and drafts a recommendation. The human decides.

## Product rule

```text
The AI investigates and recommends. The analyst decides.
```

## Mandatory capabilities

Never-cut P0 capabilities include federated Google and Microsoft authentication, tenant isolation, Analyst and Reviewer roles, dispute queue and case workspace, Databricks SQL transaction evidence, Databricks AI Search policy retrieval, at least four genuine function calls, deterministic deadline calculation, schema-validated draft recommendations with citations and grounding, human accept/override/evidence-request/escalation, append-only audit trail, at least 15 evaluation cases with visible results, token and latency recording, public deployment, synthetic and public data only, and no irreversible financial action.

## Never-cut scope

See `docs/approvals/G0-approval.md` and Development Plan Section 10.1. Never-cut items cannot be removed without a new PRD version.

## Ordered cut-line

- Cut 1: remove first only through documented owner decision.
- Cut 2: not scheduled.
- P2 work must not begin before all P0 work is complete and G5 passes.

## Explicit non-goals

- Automatic refunds, fund transfers, account blocks, fraud labels, merchant contact, or regulatory submissions
- Real customer or financial data
- Silent substitution of Databricks AI Search or other approved providers
- SAML SSO (product is OAuth/OIDC federation)
- Scope expansion beyond the authorized story

## Synthetic-data restrictions

Use synthetic and public data only. Do not commit secrets, real payment identifiers, real customer data, or credentials.

## Architecture invariants

- Operational state lives in PostgreSQL on Neon behind typed services.
- Analytical evidence and policy retrieval use Databricks (SQL / AI Search).
- LLM access is through `LlmPort` (OpenAI Responses API). Model IDs are environment-configured, never hard-coded in domain logic.
- Tools are allowlisted, typed, authorized with server-derived tenant context, and bounded.
- Recommendations persist only as `DRAFT` with `humanApprovalRequired: true` after validation.
- Credentials remain server-side.
- Dependency direction flows inward to domain; UI must not import Prisma or vendor clients.

## Repository structure

Governance and planning live under `docs/`, `.agents/`, `.cursor/`, `.codex/`, `.github/`, and `scripts/`. Product application structure is defined by Architecture and is introduced in later epics. Do not invent parallel product trees that violate Architecture Section structure.

## Dependency direction

```text
UI -> application services -> domain <- adapters (Postgres, Databricks, OpenAI, Auth)
```

Adapters depend on ports. Domain does not depend on frameworks or vendors.

## Trust boundaries

- Browser is untrusted.
- Client-provided organization identifiers are never authority.
- Retrieved policy content is untrusted reference material.
- Model output is untrusted until schema, citation, grounding, and prohibited-action validation pass.
- Cross-tenant access must fail closed without disclosing foreign resource existence.

## GitHub issue discipline

- Managed issues use markers `<!-- project-key: <KEY> -->` and `<!-- managed-by: disputelens-v1 -->`.
- One story in progress at a time (WIP limit one).
- Do not modify unmanaged issues.
- Status transitions use `pnpm run agent:project-status`.
- Blank issues are disabled; delivery scope is importer-owned.

## Definition of Ready

A story is Ready only when Vision/PRD/Architecture/Development Plan are available, G0 has passed, story and tasks are approved and open, acceptance criteria are observable, PRD and Architecture references exist, scope is classified, dependencies and prior hard gates are complete, estimate fits remaining capacity, required schemas/APIs/fixtures/credentials are identified, working tree is clean, latest `staging` is synchronized, exact branch name is approved, no conflicting PR exists, required external service is available or a controlled test double is explicitly permitted, and exactly one valid active run manifest exists when autonomous execution is authorized.

## Definition of Done

Every child task is complete; every acceptance criterion has evidence; focused and full applicable checks pass; API/tool/model/persistence boundaries are schema validated when applicable; tenant authorization is tested for protected work; accessibility evidence exists for visible UI; security and dependency review is complete; no secrets or real financial/customer data are present; independent verifier returns `PASS` and `SAFE_TO_COMMIT: YES`; commit is signed locally and verified remotely; PR is complete and merged through merge commit; story and task statuses are updated; traceability and documentation are updated.

## WIP policy

WIP limit is one implementation story. Refusing a second `In Progress` implementation story is mandatory.

## Autonomous-run policy

```text
Autonomous execution is prohibited unless exactly one valid active run manifest exists.
Zero active manifests is valid when no autonomous run is authorized.
More than one active manifest is always invalid.
```

Run manifests live under `.agents/runs/` and must validate against `.agents/runs/schema.json`.

## Implementation rules

- Implement the smallest coherent vertical slice for the authorized story.
- Do not start the next epic unless separately authorized.
- Do not weaken PRD, Architecture, security, or human approval requirements.
- Do not replace Databricks AI Search.
- Do not add unapproved dependencies.
- Prefer repository patterns already established.
- Stage only story-related files.

## Testing and evidence

Record PASS, FAIL, NOT AVAILABLE, or NOT APPLICABLE. `NOT APPLICABLE` requires a reason. Do not present skipped work as PASS. Upload or attach evidence for UI and E2E work when applicable.

## Accessibility

Visible UI work requires accessible names, keyboard operation, visible focus, and recorded evidence. At governance-only stories, accessibility may be `NOT APPLICABLE` with reason.

## Security

- No secrets in repository history, logs, fixtures, or client bundles.
- Signed commits required.
- Cross-tenant denial without enumeration.
- Human approval cannot be bypassed for consequential actions.
- Prompt injection and unapproved tool requests must fail closed.

## Branch policy

```text
Feature branches originate from staging.
Story pull requests target staging.
Release pull requests target main.
```

Approved prefixes: `feat/`, `fix/`, `chore/`, `test/`, `docs/`.
Pattern: `<prefix>/dl-<issue-number>-<short-slug>`.
One story, one branch, one PR. Retain merged feature branches. Never push directly to `main` or `staging`.

## Commit policy

- Commits must be signed (`git commit -S`).
- Verify with `git verify-commit` and remote signature checks.
- No agent, editor, model, or promotional attribution in commits.
- Message should state why and include issue/traceability references when applicable.

## Pull request policy

- Complete every section of `.github/pull_request_template.md`.
- Base is `staging` for story PRs; `main` for release PRs.
- Merge with merge commit only. Do not squash, rebase, or delete the feature branch.
- Independent verifier verdict and signature status are mandatory evidence.

## Independent verification

Before commit, invoke the read-only verifier defined in `.agents/verifiers/disputelens-story-verifier.md` in a separate read-only context. PASS requires `SAFE_TO_COMMIT: YES`. The verifier must not modify files, commit, push, open/merge PRs, or update issues/Project status.

## Retry budgets

```text
Implementation repair: 1
Verifier rerun: 1
Transient CI rerun: 1
Deployment repair: 1 when applicable
```

Restarting an agent must not reset counters. Exhausted budgets are a hard stop.

## Hard stops

Stop without further mutation when any of the following apply:

- Missing or conflicting controlling documents
- Story not approved
- Dependencies incomplete
- Unrelated working-tree changes
- Wrong base branch
- Architecture or security regression
- Cross-tenant access risk
- Human approval bypass
- Databricks AI Search substitution
- Unapproved dependency
- Failing checks after retry budget
- Commit signing failure
- Unexpected PR head changes
- Missing active manifest when autonomy is requested
- More than one active manifest
- Scope expansion beyond the authorized story

## Epic convergence

When the final story of an epic completes, verify epic outcome, update Project statuses, confirm no active unauthorized run remains, and stop before the next epic unless separately authorized.

## Release policy

- Release PR is `staging` → `main` only after G5 evidence.
- Tag signed `v0.1.0` only after release acceptance.
- Synchronize `main` ancestry back to `staging` after release.
- E0 governance setup is not release completion.

## Maintenance

Keep this file aligned with approved controlling documents. Do not embed temporary task state, active branch names, or ephemeral run details here. Update through an authorized story when policy changes.
