# DisputeLens AI

## Development Plan

**Product:** DisputeLens AI  
**Document type:** Development Plan  
**Version:** 1.0  
**Status:** Approved
**Date:** July 16, 2026
**Delivery window:** Three consecutive build days
**Capacity ceiling:** 36 hours
**Planned effort:** 34.5 hours
**Protected contingency:** 1.5 hours
**Delivery model:** Solo Scrumban, WIP limit one
**Release:** `v0.1.0`
**Release branch:** `main`
**Integration branch:** `staging`
**Issue prefix:** `dl`
**Plan ID:** `disputelens-v1`
**Repository:** `MathanKA/DisputeLensAI`
**Data classification:** Synthetic and public data only
**Deployment target:** Public Vercel deployment
**Controlling documents:**

1. `DisputeLens_AI_Vision_v1.0.md`
2. `DisputeLens_AI_PRD_v1.0.md`
3. `DisputeLens_AI_Architecture_v1.0.md`
4. `DisputeLens_AI_Development_Plan_v1.0.md`
5. `ENGINEERING_PROJECT_PLAYBOOK_MASTER.md`
6. Approved GitHub issues and acceptance criteria

> Hard Gate G0 has passed. Technical Architecture v1.0 and this Development Plan v1.0 are Approved. Product implementation may proceed only through authorized stories after E0 completion.

---

# 1. Planning Objective

Deliver one reliable, public, interview-ready transaction-dispute investigation journey in which an authenticated NovaPay analyst:

1. Signs in through Google or Microsoft.
2. Views tenant-scoped synthetic disputes.
3. Opens the seeded duplicate-debit case.
4. Starts a bounded AI investigation.
5. Observes genuine Databricks-backed tools and policy retrieval.
6. Receives a schema-validated draft recommendation with citations.
7. Accepts, overrides, requests evidence, or escalates.
8. Reviews the immutable audit history.
9. Inspects evaluation, latency, token, and failure metrics.

The delivery must preserve the product rule:

> **The AI investigates and recommends. The analyst decides.**

---

# 2. Planning Assumptions and Approval Decisions

The following are explicit planning assumptions. Changes require an updated plan and, where product behaviour changes, an ADR or PRD revision.

| Decision | Planned value | Approval requirement |
|---|---|---|
| Repository | `MathanKA/DisputeLensAI` | Confirmed at G0 |
| Release branch | `main` | Approve at G0 |
| Integration branch | `staging` | Approve at G0 |
| Merge method | Merge commit | Approve at G0 |
| Feature branch retention | Retain merged branches | Approve at G0 |
| Capacity | 36 hours across three build days | Approve at G0 |
| Runtime stack | Next.js 16.2, React 19.2, Node.js 24, TypeScript, pnpm | Approve architecture at G0 |
| Operational database | PostgreSQL on Neon through Prisma | Confirm at G0 |
| Analytical platform | Databricks SQL, Delta, AI Search, Unity Catalog | Validate at G1 |
| Runtime LLM | OpenAI Responses API through `LlmPort` | Approve and validate at G1 |
| Initial model | Configurable GPT-5.6 Terra identifier | Confirm supported model at G1 |
| Authentication | Auth.js with Google and Microsoft Entra ID | Validate provider configuration at G1 |
| Deployment | Vercel | Validate preview connectivity at G2 |
| Agent execution | Cursor implementation context, independent read-only verifier | Approve at G0 |

No framework, provider, vector database, authentication model, or deployment platform may be silently substituted.

---

# 3. Planning Summary

| Item | Count |
|---|---:|
| Increments | 4 |
| Epics | 9 |
| Stories | 16 |
| Engineering tasks | 71 |
| Hard gates | 6, G0 to G5 |
| Planned effort | 34.5 hours |
| Contingency | 1.5 hours |
| Total capacity | 36 hours |
| Mandatory P0 stories | 14 |
| P1 cut-line stories | 2 |
| P2 stories | 0 scheduled |

## 3.1 Effort allocation by epic

| Epic | Outcome | Scope | Effort |
|---|---|---|---:|
| E0 | Authority, governance, backlog, and agent controls | P0 | 2.0 h |
| E1 | External capability validation and walking skeleton | P0 | 4.0 h |
| E2 | Application foundation and PostgreSQL operational model | P0 | 4.0 h |
| E3 | Authentication, tenant isolation, queue, and workspace | P0 | 6.0 h |
| E4 | Databricks analytical data and policy RAG | P0 | 5.0 h |
| E5 | Bounded AI investigation and validated recommendation | P0 | 6.0 h |
| E6 | Human decision workflow and auditability | P0 with P1 reviewer return | 2.5 h |
| E7 | Evaluations, testing, accessibility, and hardening | P0 | 3.5 h |
| E8 | CI, deployment, documentation, and release evidence | P0 | 1.5 h |
|  | **Planned total** |  | **34.5 h** |
|  | **Protected contingency** |  | **1.5 h** |
|  | **Capacity ceiling** |  | **36.0 h** |

## 3.2 Allocation by engineering concern

| Concern | Effort | Share |
|---|---:|---:|
| Governance, repository, and CI foundations | 3.5 h | 10.1% |
| Authentication, authorization, and operational data | 8.5 h | 24.6% |
| Databricks, synthetic data, and RAG | 7.5 h | 21.7% |
| AI orchestration, tools, validation, and streaming | 6.0 h | 17.4% |
| UX and human workflow | 3.5 h | 10.1% |
| Evaluation, tests, accessibility, performance, and security | 4.0 h | 11.6% |
| Release documentation and demo readiness | 1.5 h | 4.3% |

The estimate for every story includes implementation, relevant tests, review and repair allowance, integration, and required documentation.

---

# 4. Delivery Model

## 4.1 Workflow

```text
Backlog -> Ready -> In Progress -> Verify -> Done
                         |             |
                         +-> Blocked <-+
Backlog or Ready -> Cut
```

Rules:

- WIP limit is one implementation story.
- One story maps to one branch, one pull request, and one verification cycle.
- A story is not Done until merged and evidence is recorded.
- Optional work removed through the cut-line is marked `Cut`, never `Done`.
- Failed hard gates stop new feature work.
- The next epic cannot begin until the previous epic convergence check passes, except for explicitly safe setup work with no dependency conflict.

## 4.2 Increments

| Increment | Epics | Purpose | Exit evidence |
|---|---|---|---|
| A. Walking skeleton | E0, E1 | Prove repository controls, Postgres, Databricks SQL, AI Search, OAuth configuration, LLM access, and Vercel reachability | G0, G1, G2 |
| B. Core workflow | E2, E3, E4, E5 | Deliver tenant-scoped dispute investigation with genuine tool calls, RAG, streaming, citations, and validated draft persistence | G3 |
| C. Governance and integration | E6, part of E7 | Deliver human decisions, audit trail, authorization denial, concurrency, failure, retry, and guardrail evidence | G4 |
| D. Release hardening | remainder of E7, E8 | Deliver evaluations, CI, critical E2E, accessibility, deployment, documentation, rollback, and demo evidence | G5 |

---

# 5. Repository and Git Standards

## 5.1 Required repository structure

```text
README.md
AGENTS.md
package.json
pnpm-lock.yaml

app/
src/
  ai/
  domain/
  application/
  infrastructure/
  features/
  shared/

prisma/
databricks/
  notebooks/
  policies/
  fixtures/

tests/
e2e/

docs/
  DisputeLens_AI_Vision_v1.0.md
  DisputeLens_AI_PRD_v1.0.md
  DisputeLens_AI_Architecture_v1.0.md
  DisputeLens_AI_Development_Plan_v1.0.md
  architecture-decisions.md
  traceability.md
  release-acceptance-v0.1.0.md
  runbook.md
  release-notes-v0.1.0.md
  performance/dispute-queue-explain.md

.agents/
  skills/disputelens-story-loop/SKILL.md
  verifiers/disputelens-story-verifier.md
  runs/

.cursor/rules/disputelens-story-loop.mdc
.codex/agents/disputelens-story-verifier.toml

.github/
  import/development-plan.json
  pull_request_template.md
  workflows/quality.yml
  workflows/e2e.yml
  workflows/commit-signatures.yml

scripts/
  agent/validate-agent-control.ts
  agent/project-status.ts
  ci/verify-commit-signatures.ts
  import-github-project.ts
```

## 5.2 Branch policy

| Branch | Role |
|---|---|
| `main` | Accepted release line |
| `staging` | Integration branch and story PR target |

Working branch pattern:

```text
<type>/dl-<issue-number>-<slug>
```

Approved types:

```text
feat
fix
chore
test
docs
```

Rules:

- Branch from the latest `staging`.
- Story PRs target `staging`.
- Release PR is `staging` to `main`.
- Never push directly to `main` or `staging`.
- Never weaken protection rules to unblock a merge.
- Retain merged feature branches for audit and interview evidence.

## 5.3 Commit policy

```text
<type>(<scope>): <outcome> [#<issue>]

Summary:
- <delivered outcome>
- <delivered outcome>

Verification:
- <command and result>

Traceability:
- <PRD references>
- <Architecture references>
```

Every commit must:

- Be signed with `git commit -S`.
- Pass `git verify-commit HEAD`.
- Contain only story-related files.
- Exclude secrets, customer data, agent attribution, and generated evidence unless intentionally documented.

## 5.4 Pull request policy

Every story PR must include:

- Outcome summary.
- Acceptance criteria evidence.
- Completed task references.
- Focused and full check results.
- Architecture and PRD references.
- Visual evidence for visible changes.
- Security and dependency review.
- Risks and rollback.
- Independent verifier verdict.
- Local and remote signature status.

---

# 6. GitHub Project and Plan-as-Code Standards

## 6.1 Project identity

| Property | Value |
|---|---|
| Project title | `DisputeLens AI v0.1.0 Delivery` |
| Milestone | `v0.1.0` |
| Plan file | `.github/import/development-plan.json` |
| Importer | `scripts/import-github-project.ts` |
| Plan ID | `disputelens-v1` |

## 6.2 Required fields

| Field | Values |
|---|---|
| Status | Backlog, Ready, In Progress, Verify, Done, Cut, Blocked |
| Work Type | Epic, Story, Task |
| Scope | Mandatory, Cut 1, Cut 2, Documentation |
| Increment | A, B, C, D |
| Priority | P0, P1, P2 |
| Area | Foundation, UI, API, Data, Auth, AI, RAG, Security, Quality, Deployment |
| Estimate | Hours |
| PRD References | Requirement IDs |
| Architecture References | Sections and ADRs |
| Plan Key | Stable key |

## 6.3 Required views

- Delivery Board.
- Backlog Table.
- Release Scope.
- Blocked and Cut.
- Day 1, Day 2, and Day 3 execution view.

## 6.4 Plan validation

Before importing issues:

```bash
pnpm run plan:validate
pnpm run github:import:dry
pnpm run github:import
```

Safe-stop conditions:

- Wrong authenticated GitHub account.
- Missing Project permissions.
- Duplicate plan keys.
- Dependency cycle.
- Estimate mismatch between epic, stories, and tasks.
- Existing unmanaged issue with a managed title.
- Diverged or missing permanent branches.

---

# 7. Definition of Ready

A story cannot enter `In Progress` unless:

- [ ] Vision, PRD, Architecture, and Development Plan are available.
- [ ] G0 has passed.
- [ ] Story and child tasks are approved and open.
- [ ] Acceptance criteria are observable and testable.
- [ ] PRD and Architecture references are present.
- [ ] Scope is classified as Mandatory, Cut 1, or Cut 2.
- [ ] Dependencies and previous hard gates are complete.
- [ ] Estimate fits remaining capacity.
- [ ] Required schemas, APIs, fixtures, designs, and credentials are identified.
- [ ] Working tree is clean.
- [ ] Latest `staging` is synchronized.
- [ ] Exact branch name is approved.
- [ ] No conflicting PR exists.
- [ ] Required external service is available or a controlled test double is explicitly permitted.
- [ ] Exactly one valid active run manifest exists when autonomous execution is authorized.

---

# 8. Definition of Done

A story is Done only when:

- [ ] Every child task is complete.
- [ ] Every acceptance criterion has evidence.
- [ ] Focused checks pass.
- [ ] Full applicable quality gate passes.
- [ ] API, tool, model, and persistence boundaries are schema validated.
- [ ] Tenant authorization is tested for protected work.
- [ ] Accessibility evidence exists for visible UI work.
- [ ] Security and dependency review is complete.
- [ ] No secrets or real financial/customer data are present.
- [ ] Independent verifier returns `PASS` and `SAFE_TO_COMMIT: YES`.
- [ ] Commit is signed locally and verified remotely.
- [ ] PR is complete and merged through the approved method.
- [ ] Story and task statuses are updated.
- [ ] Traceability and documentation are updated.

Implementation without merge and evidence is not Done.

---

# 9. Hard Gates

## G0. Authority and architecture approval

**When:** Before any implementation story.  
**Owner:** Product owner and engineering owner.  
**Pass conditions:**

- Vision remains the approved product baseline.
- PRD v1.0 remains Frozen for implementation.
- Technical Architecture v1.0 is changed from Proposed to Approved.
- Stack, provider, model configuration approach, PostgreSQL host, Vercel, branch model, merge method, and 36-hour cap are approved.
- P0 never-cut scope and ordered cut-line are accepted.
- Human decision authority and synthetic-data restriction are accepted.
- Development Plan v1.0 is approved.

**Fail action:** No coding. Record unresolved decision and update the controlling document.

## G1. External platform viability

**When:** End of US-1.1, no later than 4.5 elapsed build hours.  
**Pass conditions:**

- Databricks SQL Warehouse can execute one parameterized statement.
- Unity Catalog access is available.
- Databricks AI Search endpoint and required embedding endpoint can be provisioned and queried.
- Credentials remain server-side.
- PostgreSQL is reachable.
- Google and Microsoft OAuth applications can be configured.
- OpenAI tool calling and structured response access are available through the adapter.
- Vercel environment can hold required server-side variables.

**Fail action:** Stop feature work. Document the exact limitation. A fallback requires an approved ADR and must not silently replace Databricks AI Search.

## G2. Walking skeleton

**When:** End of E1, before queue and investigation depth.  
**Pass conditions:**

- Next.js application builds locally.
- Preview deployment is reachable.
- Health route verifies PostgreSQL and reports external dependency configuration without leaking secrets.
- One server-side request reaches Databricks SQL.
- One server-side retrieval reaches Databricks AI Search.
- Deployed environment can reach PostgreSQL and Databricks.
- Repository protections, CI skeleton, and signed commit flow work.

**Fail action:** Stop core workflow development and repair the foundation.

## G3. Core investigation workflow

**When:** End of E5.  
**Pass conditions:**

- Authenticated NovaPay user can open a tenant-scoped duplicate-debit case.
- Cross-tenant access is denied without disclosing foreign resource existence.
- Investigation invokes at least four genuine controlled tools.
- Transaction evidence comes from Databricks SQL.
- Policy evidence comes from Databricks AI Search.
- Deadline comes from deterministic code.
- Recommendation passes schema, citation, grounding, amount, date, confidence, and prohibited-action validation.
- Recommendation is saved only as `DRAFT`.
- Missing critical evidence produces failure or escalation, never fabricated success.

**Fail action:** Stop human-workflow and evaluation feature work. Repair the failing invariant.

## G4. Integration safety and human authority

**When:** End of E6 and guardrail portion of E7.  
**Pass conditions:**

- Only one active investigation exists per case.
- Duplicate submission is blocked by UI, idempotency key, and database constraint.
- Accept, override, evidence request, and escalation require authenticated human action.
- Override requires a reason and preserves the original recommendation.
- Audit events are append-only through application policy.
- Prompt injection, unapproved tool request, arbitrary SQL attempt, invalid arguments, timeout, missing transaction, missing policy, and malformed output are tested.
- Human approval cannot be bypassed.

**Fail action:** Stop release preparation. No demo claim of responsible AI is allowed.

## G5. Release readiness

**When:** End of E8, before `staging` to `main`.  
**Pass conditions:**

- Frozen-lockfile install, lint, typecheck, unit/integration tests, build, Playwright critical flow, plan validation, agent-control validation, and commit-signature checks pass.
- At least 15 evaluation cases exist and results are visible.
- Deployed primary journey passes against the production URL.
- Accessibility automated checks and manual keyboard review are recorded.
- Secrets scan and synthetic-data review pass.
- README, runbook, release acceptance, traceability, known limitations, architecture diagram, setup, Databricks, evaluation, test, and deployment instructions are accurate.
- Rollback path is documented and rehearsed at least at the artifact or deployment level.
- No P0 requirement is silently cut.

**Fail action:** Do not merge the release PR or tag `v0.1.0`.

---

# 10. Scope Cut-Line

## 10.1 Never-cut P0 capabilities

The following cannot be removed without a new PRD version:

- Google authentication.
- Microsoft authentication.
- Tenant isolation.
- Analyst and Reviewer roles.
- Dispute queue and case workspace.
- Databricks SQL transaction evidence.
- Databricks AI Search policy retrieval.
- At least four genuine function calls in the primary journey.
- Deterministic deadline calculation.
- Schema-validated draft recommendation.
- Policy citations and grounding checks.
- Human accept, override, evidence request, and escalation actions.
- Append-only audit trail.
- At least 15 evaluation cases and visible results.
- Token and latency recording.
- Public deployment and documented GitHub repository.
- Synthetic and public data only.
- No irreversible financial action.

## 10.2 Cut 1, remove first

Activate only through a documented owner decision:

- Reviewer return workflow depth beyond basic review visibility.
- Similar resolved-case retrieval.
- MLflow trace integration when PostgreSQL fallback is functioning.
- Advanced token-cost chart, while raw token and cost metrics remain visible.
- Detailed expandable tool trace viewer, while summarized tool evidence remains visible.
- Full `EXPLAIN ANALYZE` before/after narrative, while required indexes and query notes remain.
- Tablet-specific polish beyond a functional responsive layout.

## 10.3 Cut 2, not scheduled

- Full mobile optimization.
- Advanced evaluation charts.
- Additional dispute reasons beyond the seeded journey.
- Additional organizations.
- Additional policy versions.
- Cached investigation replay.
- Exportable audit report.

P2 work must not begin before all P0 work is complete and G5 passes.

---

# 11. Dependency Graph

```mermaid
flowchart LR
    E0[E0 Authority and Controls]
    E1[E1 External Viability]
    E2[E2 Operational Foundation]
    E3[E3 Auth and Experience]
    E4[E4 Databricks and RAG]
    E5[E5 AI Investigation]
    E6[E6 Human Decision]
    E7[E7 Evaluation and Hardening]
    E8[E8 Release]

    E0 --> E1
    E1 --> E2
    E1 --> E4
    E2 --> E3
    E2 --> E5
    E3 --> E5
    E4 --> E5
    E5 --> E6
    E5 --> E7
    E6 --> E7
    E7 --> E8
```

Critical path:

```text
E0 -> E1 -> E2 -> E3 -> E4 -> E5 -> E6 -> E7 -> E8
```

External dependencies:

- Google OAuth credentials.
- Microsoft Entra ID OAuth credentials.
- Neon PostgreSQL database.
- Databricks trial workspace, SQL Warehouse, Unity Catalog, AI Search, and embedding endpoint.
- OpenAI API access and supported model identifier.
- Vercel project and environment configuration.
- GitHub repository and Project permissions.

---

# 12. Detailed Backlog

## E0. Authority, Governance, and Agent Control

**Outcome:** The project has approved authority, a version-controlled backlog, repository governance, and a bounded agent execution model before product implementation.  
**Estimate:** 2.0 h  
**Priority:** P0  
**Scope:** Mandatory  
**Increment:** A  
**Dependencies:** None  
**Traceability:** Architecture Sections 30, 31, 33, 37; Playbook Sections 2 to 5.

### US-0.1: Approve baseline and bootstrap delivery controls

**Outcome:** As the engineering owner, I need a controlled repository and approved planning baseline so that implementation is traceable and cannot silently exceed scope.  
**Estimate:** 2.0 h  
**Dependencies:** None  
**Suggested branch:** `chore/dl-<issue>-bootstrap-delivery-controls`

#### Tasks

| Task | Outcome | Effort |
|---|---|---:|
| T-0.1.1 | Resolve and record architecture exit decisions, repository constants, branch policy, merge method, capacity, model configuration approach, and cut-line | 0.4 h |
| T-0.1.2 | Add controlling documents, ADR index, traceability skeleton, release acceptance skeleton, and runbook skeleton under `docs/` | 0.4 h |
| T-0.1.3 | Create plan-as-code schema, managed issue keys, importer dry-run, Project fields, labels, milestone, and views | 0.5 h |
| T-0.1.4 | Add `AGENTS.md`, canonical story-loop skill, read-only verifier, Cursor adapter, Codex adapter, PR template, and validation script skeleton | 0.7 h |

#### Acceptance criteria

- [ ] G0 decisions are explicitly recorded.
- [ ] Architecture status is Approved before implementation starts.
- [ ] Plan validation detects duplicate keys, dependency cycles, and estimate mismatch.
- [ ] WIP one, one story per branch and PR, signed commits, and independent verification are repository policy.
- [ ] Autonomy is disabled unless exactly one valid active run manifest exists.
- [ ] No product implementation is introduced by this story.

#### Verification

```text
pnpm run plan:validate
pnpm run agent:validate
pnpm run github:import:dry
```

---

## E1. External Capability Validation and Walking Skeleton

**Outcome:** The riskiest external integrations are proven before feature depth.  
**Estimate:** 4.0 h  
**Priority:** P0  
**Scope:** Mandatory  
**Increment:** A  
**Dependencies:** E0  
**Traceability:** PRD Sections 18, 19, 21, 27, 30, 31; Architecture Sections 4, 12, 13, 31, 32, 37; ADR-002, ADR-003, ADR-005, ADR-006.

### US-1.1: Validate required providers and credentials

**Outcome:** As an engineering owner, I need evidence that every mandatory external platform is available so that the project does not build against an invalid assumption.  
**Estimate:** 2.5 h  
**Dependencies:** US-0.1  
**Suggested branch:** `chore/dl-<issue>-validate-external-platforms`

#### Tasks

| Task | Outcome | Effort |
|---|---|---:|
| T-1.1.1 | Create typed environment schema and `.env.example` without secrets | 0.3 h |
| T-1.1.2 | Validate Neon PostgreSQL connectivity and migration permissions | 0.3 h |
| T-1.1.3 | Execute one parameterized Databricks SQL statement through a minimal server adapter | 0.6 h |
| T-1.1.4 | Provision or validate Unity Catalog, embedding endpoint, AI Search endpoint, and one searchable test chunk | 0.8 h |
| T-1.1.5 | Validate Google, Microsoft, OpenAI, GitHub, and Vercel configuration feasibility, recording limitations and evidence | 0.5 h |

#### Acceptance criteria

- [ ] G1 pass conditions have evidence.
- [ ] No credential is exposed to browser code, logs, fixtures, or repository history.
- [ ] AI Search is not silently replaced by another vector database.
- [ ] Databricks query and AI Search responses pass runtime schema validation.
- [ ] Model identifier is environment-configured and supported by the selected API account.

#### Verification

```text
pnpm run env:validate
pnpm run test:integration:databricks
pnpm run test:integration:openai
```

### US-1.2: Deploy the application walking skeleton

**Outcome:** As an evaluator, I need a deployed application shell with health evidence so that the complete delivery path is proven early.  
**Estimate:** 1.5 h  
**Dependencies:** US-1.1  
**Suggested branch:** `feat/dl-<issue>-deploy-walking-skeleton`

#### Tasks

| Task | Outcome | Effort |
|---|---|---:|
| T-1.2.1 | Bootstrap Next.js, React, TypeScript, Tailwind, lint, formatting, test, and build scripts with pinned runtime and pnpm version | 0.4 h |
| T-1.2.2 | Add modular folders, dependency-boundary rules, typed API envelope, logger, error taxonomy, and request correlation ID | 0.4 h |
| T-1.2.3 | Add `/api/health` with safe Postgres, Databricks, OpenAI configuration status and no secret leakage | 0.3 h |
| T-1.2.4 | Configure Vercel preview deployment and confirm deployed server reachability to PostgreSQL and Databricks | 0.4 h |

#### Acceptance criteria

- [ ] Production build succeeds from a frozen-lockfile install.
- [ ] Preview deployment is publicly reachable.
- [ ] Health response does not expose credentials or raw vendor errors.
- [ ] Deployed server reaches PostgreSQL and Databricks.
- [ ] G2 passes before E2 begins.

---

## E2. Application Foundation and PostgreSQL Operational Model

**Outcome:** Operational state, workflows, constraints, and tenant-first data access exist behind typed application services.  
**Estimate:** 4.0 h  
**Priority:** P0  
**Scope:** Mandatory  
**Increment:** B  
**Dependencies:** E1 and G2  
**Traceability:** PRD Sections 9, 11.2 to 11.4, 11.9, 17.4, 19, 22; Architecture Sections 9, 10, 11, 22, 23; ADR-001, ADR-002.

### US-2.1: Implement operational schema, migrations, and seed data

**Outcome:** As the application, I need transactional operational state so that authentication, disputes, investigations, recommendations, decisions, and audit history remain consistent.  
**Estimate:** 2.0 h  
**Dependencies:** US-1.2  
**Suggested branch:** `feat/dl-<issue>-create-operational-data-model`

#### Tasks

| Task | Outcome | Effort |
|---|---|---:|
| T-2.1.1 | Model Auth.js entities, organizations, memberships, roles, dispute cases, investigation runs, tool executions, recommendations, citations, human decisions, and audit events in Prisma | 0.8 h |
| T-2.1.2 | Add enums, foreign keys, uniqueness, case versioning, idempotency key, money-in-minor-units, and one-active-investigation partial constraint | 0.4 h |
| T-2.1.3 | Add tenant-first indexes, cursor ordering indexes, migrations, and rollback notes | 0.4 h |
| T-2.1.4 | Seed NovaPay, Analyst and Reviewer memberships, queue cases, and the deterministic duplicate-debit demo case | 0.4 h |

#### Acceptance criteria

- [ ] Migration applies to local and hosted PostgreSQL.
- [ ] Seed is deterministic and repeatable.
- [ ] One active investigation per case is enforced at database level.
- [ ] Audit records have no application update or delete path.
- [ ] No real names, payment identifiers, financial accounts, or customer data are used.

### US-2.2: Implement typed case and workflow application services

**Outcome:** As an authenticated product user, I need stable server contracts for queue and case retrieval so that the UI never accesses infrastructure directly.  
**Estimate:** 2.0 h  
**Dependencies:** US-2.1  
**Suggested branch:** `feat/dl-<issue>-implement-case-services`

#### Tasks

| Task | Outcome | Effort |
|---|---|---:|
| T-2.2.1 | Create domain types, Zod request/response schemas, repository ports, clock and ID ports, and typed errors | 0.4 h |
| T-2.2.2 | Implement tenant-scoped queue query with search, filters, stable sorting, cursor pagination, bounded page size, and selected fields | 0.7 h |
| T-2.2.3 | Implement case workspace query with latest investigation, recommendation, decision, and bounded audit history | 0.5 h |
| T-2.2.4 | Add unit and integration tests for pagination, tenant filters, not-found semantics, indexes, and N+1 avoidance | 0.4 h |

#### Acceptance criteria

- [ ] Every case query requires server-created `TenantContext`.
- [ ] Foreign case access returns a non-enumerating authorization or not-found response according to policy.
- [ ] Search, sorting, and cursor pagination are deterministic.
- [ ] APIs return typed success and failure envelopes with request IDs.
- [ ] No UI module imports Prisma or vendor clients.

---

## E3. Authentication, Tenant Isolation, and Core Experience

**Outcome:** Google and Microsoft users receive role-aware, tenant-scoped access to a polished queue and case workspace.  
**Estimate:** 6.0 h  
**Priority:** P0  
**Scope:** Mandatory  
**Increment:** B  
**Dependencies:** E2  
**Traceability:** FR-AUTH-01 to FR-AUTH-09, FR-QUEUE-01 to FR-QUEUE-08, FR-DASH-01 to FR-DASH-03, FR-CASE-01 to FR-CASE-10; Architecture Sections 8, 9, 10, 27; ADR-006.

### US-3.1: Deliver federated authentication, membership, RBAC, and route protection

**Outcome:** As a NovaPay Analyst or Reviewer, I need secure federated sign-in and server-resolved authorization so that protected data and actions are tenant and role scoped.  
**Estimate:** 3.0 h  
**Dependencies:** US-2.1, US-2.2  
**Suggested branch:** `feat/dl-<issue>-implement-auth-and-tenant-policy`

#### Tasks

| Task | Outcome | Effort |
|---|---|---:|
| T-3.1.1 | Configure Auth.js database sessions and Prisma adapter | 0.5 h |
| T-3.1.2 | Configure Google and Microsoft Entra ID providers, callbacks, error routing, sign-out, and secure cookie settings | 0.8 h |
| T-3.1.3 | Resolve active organization membership and role server-side into `TenantContext` | 0.6 h |
| T-3.1.4 | Implement capability-based authorization for case, investigation, decision, review, evaluation, and trace actions | 0.6 h |
| T-3.1.5 | Add tests for unauthenticated access, inactive membership, Analyst and Reviewer permissions, cross-tenant denial, session expiry, and audit events | 0.5 h |

#### Acceptance criteria

- [ ] Google and Microsoft sign-in complete successfully in the deployed environment.
- [ ] Users without active NovaPay membership are blocked.
- [ ] Client-provided organization identifiers are ignored as authority.
- [ ] Protected pages and APIs reject unauthenticated requests.
- [ ] Cross-tenant attempts create sanitized security audit events.
- [ ] The product is described as OAuth/OIDC federation, not SAML SSO.

### US-3.2: Deliver sign-in, dashboard, queue, and case workspace

**Outcome:** As a dispute analyst, I need a clear, fast, accessible workspace so that I can find a case, understand its context, and initiate an investigation.  
**Estimate:** 3.0 h  
**Dependencies:** US-3.1, US-2.2  
**Suggested branch:** `feat/dl-<issue>-deliver-core-dispute-experience`

#### Tasks

| Task | Outcome | Effort |
|---|---|---:|
| T-3.2.1 | Build sign-in screen with provider actions, synthetic-data notice, loading, callback failure, unauthorized, and session-expiry states | 0.4 h |
| T-3.2.2 | Build dashboard summary cards linked to filtered queue states | 0.4 h |
| T-3.2.3 | Build server-backed queue with search, filters, sorting, cursor pagination, deadline and status indicators, loading, empty, no-results, and error states | 0.9 h |
| T-3.2.4 | Build case workspace with claim, transaction placeholder, timeline area, customer history, deadline, evidence, investigation state, recommendation area, decision controls, and audit timeline | 0.9 h |
| T-3.2.5 | Add component tests, semantic structure, keyboard interaction, visible focus, live status regions, responsive stacking, and reduced-motion behaviour | 0.4 h |

#### Acceptance criteria

- [ ] Queue URL preserves search, filters, sort, and cursor state.
- [ ] A seeded case opens from the queue.
- [ ] Stored facts, policy sources, AI interpretation, human action, and audit history are visually distinct.
- [ ] Loading appears within 300 ms for asynchronous UI operations.
- [ ] Required controls have accessible names and keyboard operation.
- [ ] Basic mobile layout remains functional, with desktop prioritized.

---

## E4. Databricks Analytical Data and Policy RAG

**Outcome:** Synthetic transaction evidence and policy knowledge are reproducibly loaded, queried, retrieved, and cited through Databricks.  
**Estimate:** 5.0 h  
**Priority:** P0  
**Scope:** Mandatory, with similar-case enrichment in Cut 1  
**Increment:** B  
**Dependencies:** E1; integrates with E2 and E3  
**Traceability:** PRD Sections 11.6, 12, 17.1 to 17.5, 18; Architecture Sections 12, 15, 16; ADR-002, ADR-005.

### US-4.1: Build reproducible synthetic analytical data and SQL tools

**Outcome:** As the investigation system, I need trusted transaction, event, customer, merchant, and historical dispute evidence from Databricks so that factual claims are grounded.  
**Estimate:** 3.0 h  
**Dependencies:** US-1.1  
**Suggested branch:** `feat/dl-<issue>-build-databricks-transaction-data`

#### Tasks

| Task | Outcome | Effort |
|---|---|---:|
| T-4.1.1 | Create deterministic Python/PySpark synthetic-data generator for minimum viable dataset and seeded duplicate-debit scenario | 0.7 h |
| T-4.1.2 | Create Unity Catalog schemas and Delta tables for transactions, events, customers, merchants, historical disputes, policies, chunks, and evaluation cases | 0.6 h |
| T-4.1.3 | Normalize, validate, write, and document dataset generation, rerun, and cleanup notebooks or scripts | 0.5 h |
| T-4.1.4 | Implement predefined, parameterized Databricks SQL adapter and tools for transaction, timeline, and customer dispute history | 0.8 h |
| T-4.1.5 | Add schema, tenant, row-limit, chronological ordering, timeout, fixture-adapter, and live smoke tests | 0.4 h |

#### Acceptance criteria

- [ ] Required Delta tables exist and contain synthetic NovaPay data.
- [ ] Seeded dispute maps to deterministic transaction and timeline evidence.
- [ ] The LLM cannot construct SQL or supply tenant authority.
- [ ] Query outputs are runtime validated and bounded.
- [ ] Dates and amounts originate from stored data.

### US-4.2: Build policy ingestion, AI Search retrieval, and citation sources

**Outcome:** As the investigation system, I need policy-backed retrieval with source metadata so that every policy claim can be verified.  
**Estimate:** 2.0 h  
**Dependencies:** US-4.1, G1  
**Suggested branch:** `feat/dl-<issue>-implement-policy-rag`

#### Tasks

| Task | Outcome | Effort |
|---|---|---:|
| T-4.2.1 | Author or import eight or more synthetic/public policy documents with version, jurisdiction, payment method, dispute reason, effective date, and source type | 0.4 h |
| T-4.2.2 | Implement semantic-section chunking, deterministic chunk IDs, 400 to 800 token target, bounded overlap, deduplication, and injection labelling | 0.5 h |
| T-4.2.3 | Create and synchronize Databricks AI Search Delta Sync policy index with Databricks-managed embeddings | 0.4 h |
| T-4.2.4 | Implement metadata-filtered hybrid retrieval with `topK <= 5`, source validation, effective-policy filtering, and citation contract | 0.5 h |
| T-4.2.5 | Add relevant, irrelevant, cross-jurisdiction, superseded-policy, missing-policy, and prompt-injection retrieval tests | 0.2 h |

#### Acceptance criteria

- [ ] Policy retrieval uses Databricks AI Search.
- [ ] Results contain chunk, document, section, policy version, date, and source metadata.
- [ ] Unrelated jurisdiction and superseded policy are excluded where metadata permits.
- [ ] Retrieved content is marked and handled as untrusted reference material.
- [ ] Historical cases, when enabled, are supporting context and never policy authority.

---

## E5. Bounded AI Investigation and Validated Recommendation

**Outcome:** A controlled function-calling investigation collects evidence, streams progress, validates model output, and persists only a safe draft.  
**Estimate:** 6.0 h  
**Priority:** P0  
**Scope:** Mandatory  
**Increment:** B  
**Dependencies:** E2, E3, E4, G3 prerequisites  
**Traceability:** FR-AI-01 to FR-AI-12, all Tool requirements, PRD Sections 13 to 16; Architecture Sections 13 to 19, 23, 24; ADR-003, ADR-004, ADR-007, ADR-008, ADR-009.

### US-5.1: Implement typed tools, authorization, and bounded orchestration

**Outcome:** As the application, I need a bounded orchestrator that permits genuine model-selected tools without granting arbitrary authority.  
**Estimate:** 3.0 h  
**Dependencies:** US-3.1, US-4.1, US-4.2  
**Suggested branch:** `feat/dl-<issue>-implement-bounded-investigation-orchestrator`

#### Tasks

| Task | Outcome | Effort |
|---|---|---:|
| T-5.1.1 | Define typed tool interface, execution context, registry, input/output schemas, provenance envelope, criticality, and access classification | 0.5 h |
| T-5.1.2 | Implement `get_transaction`, `get_transaction_timeline`, `get_customer_dispute_history`, `retrieve_dispute_policy`, and deterministic `calculate_resolution_deadline` | 0.8 h |
| T-5.1.3 | Implement optional `find_similar_resolved_cases` behind Cut 1 boundary and validated PostgreSQL `save_investigation` release condition | 0.3 h |
| T-5.1.4 | Implement bounded planning loop with mandatory evidence policy, allowlist, maximum 10 calls, duplicate-call detection, timeout, one transient retry, and termination rules | 0.9 h |
| T-5.1.5 | Authorize every tool using server-derived tenant, user, role, case, run, and deadline context; record sanitized execution traces | 0.5 h |

#### Acceptance criteria

- [ ] Primary duplicate-debit journey executes at least four genuine tools.
- [ ] The model cannot execute arbitrary SQL, URLs, shell commands, or unapproved functions.
- [ ] Critical tool failure prevents recommendation generation.
- [ ] Enrichment failure is disclosed and may continue only according to policy.
- [ ] Identical tool and argument combinations cannot loop.
- [ ] Tool-call evidence records provenance, duration, status, and sanitized error code.

### US-5.2: Stream progress and persist only validated recommendations

**Outcome:** As an analyst, I need visible investigation progress and a trustworthy draft recommendation so that I can understand what the AI used and safely decide.  
**Estimate:** 3.0 h  
**Dependencies:** US-5.1  
**Suggested branch:** `feat/dl-<issue>-deliver-validated-investigation-result`

#### Tasks

| Task | Outcome | Effort |
|---|---|---:|
| T-5.2.1 | Implement investigation creation, idempotency, persisted state transitions, and typed SSE events for run and tool progress | 0.6 h |
| T-5.2.2 | Implement versioned system, planning, synthesis, and repair prompts with evidence hierarchy, untrusted-content policy, human authority, and context limits | 0.5 h |
| T-5.2.3 | Implement OpenAI Responses adapter for tool planning and structured recommendation synthesis through `LlmPort` | 0.5 h |
| T-5.2.4 | Implement recommendation schema, one repair attempt, citation resolution, fact grounding, amount/date checks, confidence policy, prohibited-claim checks, draft enforcement, and token/cost accounting | 0.9 h |
| T-5.2.5 | Persist recommendation and citations transactionally only after validation; expose success, partial enrichment, timeout, missing transaction, missing policy, LLM failure, and invalid-output UI states | 0.5 h |

#### Acceptance criteria

- [ ] Progress events begin immediately after run creation and do not expose prompts, credentials, hidden reasoning, raw SQL, or unrestricted records.
- [ ] Only one active run can exist per case.
- [ ] Recommendation includes summary, evidence, policy, missing information, action, confidence, citations, tools, token usage, latency, deadline, `DRAFT`, and `humanApprovalRequired: true`.
- [ ] Every policy claim maps to retrieved citation IDs.
- [ ] Every amount, status, and deadline maps to deterministic evidence.
- [ ] One failed repair marks the run Failed and does not create a valid recommendation.
- [ ] G3 passes.

---

## E6. Human Decision Workflow and Auditability

**Outcome:** Consequential case actions require authenticated human intent, preserve the AI draft, and create an auditable history.  
**Estimate:** 2.5 h  
**Priority:** P0 with Cut 1 reviewer-return depth  
**Scope:** Mandatory and Cut 1  
**Increment:** C  
**Dependencies:** E5 and G3  
**Traceability:** FR-REC-01 to FR-REC-08, FR-AUDIT-01 to FR-AUDIT-05, reviewer workflow; Architecture Sections 20, 22, 23.

### US-6.1: Deliver analyst decisions and immutable audit history

**Outcome:** As an analyst, I need explicit accept, override, request-evidence, and escalate actions so that the AI remains advisory and every decision is accountable.  
**Estimate:** 2.0 h  
**Dependencies:** US-5.2  
**Suggested branch:** `feat/dl-<issue>-implement-human-decision-workflow`

#### Tasks

| Task | Outcome | Effort |
|---|---|---:|
| T-6.1.1 | Implement decision command schemas, capability checks, allowed state transitions, expected case version, and action-specific validation | 0.5 h |
| T-6.1.2 | Persist human decision, case transition, recommendation status, and audit event in one transaction | 0.5 h |
| T-6.1.3 | Build accessible accept, override, evidence request, and escalation controls; require reason for override and escalation | 0.6 h |
| T-6.1.4 | Display preserved AI draft, human decision, actor, role, reason, state transition, timestamp, and audit history | 0.4 h |

#### Acceptance criteria

- [ ] No decision occurs without explicit authenticated human action.
- [ ] Override requires a non-empty reason and preserves the original AI recommendation.
- [ ] Stale case version returns `409 CASE_STATE_CONFLICT` without partial state.
- [ ] Audit events are appended for investigation, tools, recommendation, and human actions.
- [ ] No UI or API action can issue money, refunds, account blocks, fraud labels, merchant contact, or regulatory submissions.

### US-6.2: Deliver reviewer visibility and basic review action

**Outcome:** As a Reviewer, I need to inspect escalated cases, citations, traces, and analyst reasoning so that difficult cases receive accountable review.  
**Estimate:** 0.5 h  
**Priority:** P1 for return-depth, Reviewer role itself remains P0  
**Dependencies:** US-6.1  
**Suggested branch:** `feat/dl-<issue>-add-reviewer-workflow`

#### Tasks

| Task | Outcome | Effort |
|---|---|---:|
| T-6.2.1 | Add reviewer-only escalated queue, trace visibility, evaluation visibility, and review details | 0.3 h |
| T-6.2.2 | Add approve and basic return action, with detailed return workflow isolated for Cut 1 | 0.2 h |

#### Acceptance criteria

- [ ] Analyst cannot access reviewer-only evaluation run and detailed trace actions.
- [ ] Reviewer sees original claim, tools, citations, AI draft, analyst action, and reason.
- [ ] Basic approve or return action is audited.
- [ ] Cut 1 removal does not affect analyst decisions, escalation, audit, or Reviewer role resolution.

---

## E7. Evaluations, Testing, Accessibility, and Hardening

**Outcome:** The product demonstrates measured AI quality, tested guardrails, release-critical browser behaviour, accessibility, and performance awareness.  
**Estimate:** 3.5 h  
**Priority:** P0  
**Scope:** Mandatory, with MLflow and advanced visualization in Cut 1  
**Increment:** C and D  
**Dependencies:** E5 and E6  
**Traceability:** FR-EVAL-01 to FR-EVAL-07, PRD Sections 15, 21, 24, 29; Architecture Sections 21, 24 to 28; Playbook Section 6.

### US-7.1: Build golden evaluation dataset, runner, and dashboard

**Outcome:** As a Reviewer or evaluator, I need reproducible quality metrics so that the AI is assessed as a system rather than trusted as a chatbot.  
**Estimate:** 2.0 h  
**Dependencies:** US-5.2  
**Suggested branch:** `feat/dl-<issue>-implement-ai-evaluations`

#### Tasks

| Task | Outcome | Effort |
|---|---|---:|
| T-7.1.1 | Define versioned golden evaluation schema and create at least 15 cases covering required tools, policy metadata, recommendation category, escalation, citations, prohibited claims, deadlines, failures, and prompt injection | 0.7 h |
| T-7.1.2 | Implement deterministic scorers for tool selection, arguments, deadline, citations, schema validity, escalation, unsupported claims, latency, tokens, cost, and call efficiency | 0.5 h |
| T-7.1.3 | Implement evaluation runner with deterministic adapters, optional live mode, dataset version, prompt version, model ID, per-case results, and failure categories | 0.4 h |
| T-7.1.4 | Build Reviewer evaluation dashboard with overall pass rate, key metrics, failed categories, per-case inspection, tokens, latency, and cost; log to MLflow when available with PostgreSQL fallback | 0.4 h |

#### Acceptance criteria

- [ ] At least 15 evaluation cases execute reproducibly.
- [ ] Critical guardrails use deterministic assertions rather than only LLM-as-judge.
- [ ] Dashboard shows overall pass rate, tool accuracy, retrieval/citation quality, groundedness, escalation, structured output, token usage, latency, and cost.
- [ ] MLflow failure does not block product evaluation when PostgreSQL fallback is available.
- [ ] Prompt or model change requires a new evaluation result before release.

### US-7.2: Complete quality, security, accessibility, and performance hardening

**Outcome:** As the engineering owner, I need release-critical evidence so that the deployed demo fails closed and remains explainable.  
**Estimate:** 1.5 h  
**Dependencies:** US-7.1, US-6.1  
**Suggested branch:** `test/dl-<issue>-harden-release-critical-flows`

#### Tasks

| Task | Outcome | Effort |
|---|---|---:|
| T-7.2.1 | Complete unit coverage for deadline, schemas, citation/grounding, confidence, capabilities, tenant policy, state transitions, idempotency, cost, injection handling, and context budget | 0.3 h |
| T-7.2.2 | Complete integration coverage for Prisma queries, active-run uniqueness, recommendation persistence, decisions, audit, and controlled vendor adapter responses | 0.3 h |
| T-7.2.3 | Add Playwright critical flow for test sign-in, queue, case, investigation, citations, accept/override/escalate, audit, evaluation dashboard, unauthorized route, and cross-tenant denial | 0.4 h |
| T-7.2.4 | Add console/page-error guard, trace/video/screenshots, accessibility scanner, keyboard walkthrough, focus review, responsive review, and reduced-motion check | 0.3 h |
| T-7.2.5 | Add bounded query-performance evidence, `EXPLAIN ANALYZE` note, secrets/dependency review, timeout/retry checks, and failure-state verification | 0.2 h |

#### Acceptance criteria

- [ ] Required checks are classified as PASS, FAIL, NOT AVAILABLE, or NOT APPLICABLE.
- [ ] No skipped or neutral required check is represented as PASS.
- [ ] Playwright evidence is uploaded even on failure.
- [ ] Unexpected `console.error`, unhandled page error, or failed application resource fails E2E.
- [ ] Cross-tenant, prompt injection, arbitrary SQL, unapproved tool, missing evidence, timeout, malformed output, and human-bypass cases are covered.
- [ ] G4 passes.

---

## E8. CI, Deployment, Documentation, and Release

**Outcome:** A signed, protected, reproducible release is deployed, verified, documented, and ready for interview demonstration and rollback.  
**Estimate:** 1.5 h  
**Priority:** P0  
**Scope:** Mandatory  
**Increment:** D  
**Dependencies:** E0 to E7 and G4  
**Traceability:** PRD Sections 25, 26, 34, 35; Architecture Sections 29 to 32; Playbook Sections 5, 6, 8.

### US-8.1: Release DisputeLens AI v0.1.0

**Outcome:** As an evaluator, I need a working deployed application and transparent repository so that I can verify the complete engineering result.  
**Estimate:** 1.5 h  
**Dependencies:** US-7.2  
**Suggested branch:** `chore/dl-<issue>-prepare-v0-1-0-release`

#### Tasks

| Task | Outcome | Effort |
|---|---|---:|
| T-8.1.1 | Finalize GitHub Actions for quality, E2E, plan/agent validation, and commit signatures with stable required job names and least privilege | 0.3 h |
| T-8.1.2 | Apply production migration and environment configuration, deploy Vercel production, and verify Databricks/OpenAI/PostgreSQL reachability | 0.3 h |
| T-8.1.3 | Complete README, setup, environment, Databricks, data generation, migration, evaluation, test, deployment, security, known limitations, architecture, and demo instructions | 0.4 h |
| T-8.1.4 | Complete traceability, release acceptance, runbook, release notes, screenshots, demo seed reset, and rollback procedure | 0.3 h |
| T-8.1.5 | Run production critical E2E, open `staging` to `main` release PR, verify signatures and evidence, merge, tag signed `v0.1.0`, create GitHub Release, and synchronize `main` back to `staging` | 0.2 h |

#### Acceptance criteria

- [ ] G5 passes.
- [ ] Public deployment completes the primary journey.
- [ ] Repository contains all required deliverables and no secrets or real data.
- [ ] Release PR accounts for scope, cut-line, effort, gates, quality, deployment, limitations, risks, and rollback.
- [ ] Signed release tag and GitHub Release exist.
- [ ] `staging` contains release ancestry after synchronization.

---

# 13. Requirement-to-Backlog Traceability

| Requirement area | Primary epic and stories | Architecture authority | Release evidence |
|---|---|---|---|
| Authentication and identity | E3, US-3.1 | Sections 10, 26; ADR-006 | OAuth evidence, authorization tests, audit events |
| Queue and dashboard | E2 US-2.2, E3 US-3.2 | Sections 8, 9, 11, 25 | Queue E2E, pagination tests, screenshots |
| Case workspace | E3 US-3.2 | Sections 8, 9 | Case route E2E, component tests, visual evidence |
| Databricks transaction evidence | E1 US-1.1, E4 US-4.1 | Section 12; ADR-002 | Live SQL smoke, tool trace, dataset notebook |
| RAG and policy citations | E4 US-4.2, E5 US-5.2 | Sections 16 to 19; ADR-005, ADR-009 | AI Search smoke, retrieval tests, citation evidence |
| Function calling and orchestration | E5 US-5.1 | Sections 13 to 15; ADR-003, ADR-004, ADR-008 | Tool traces, loop tests, primary demo run |
| Structured recommendation | E5 US-5.2 | Sections 18, 19; ADR-009 | Schema tests, grounding tests, persisted draft |
| Human decision | E6 US-6.1, US-6.2 | Section 20 | Decision E2E, preserved draft, audit history |
| Auditability and observability | E2, E5, E6 | Section 22 | Correlated logs, audit timeline, sanitized trace |
| Evaluation | E7 US-7.1 | Section 21 | 15+ cases, dashboard, result artifact |
| Reliability and guardrails | E5, E7 US-7.2 | Sections 19, 23, 24, 26, 28 | Guardrail tests, failure evidence, G4 result |
| Accessibility and UX quality | E3 US-3.2, E7 US-7.2 | Sections 8, 27, 28 | axe result, keyboard notes, Playwright evidence |
| Deployment and repository | E1 US-1.2, E8 US-8.1 | Sections 29 to 32 | Production URL, README, release acceptance, signed tag |

---

# 14. Three-Day Execution Schedule

This schedule uses a 36-hour ceiling. The 1.5-hour contingency is protected and may be consumed only for P0 repair, provider instability, deployment repair, or verifier-required correction.

## Day 1: Authority, external viability, and operational foundation

**Target effort:** 12.0 h

| Sequence | Work | Effort | Gate |
|---|---|---:|---|
| 1 | E0, US-0.1 baseline and controls | 2.0 h | G0 |
| 2 | E1, US-1.1 provider validation | 2.5 h | G1 |
| 3 | E1, US-1.2 walking skeleton | 1.5 h | G2 |
| 4 | E2, US-2.1 operational schema and seed | 2.0 h |  |
| 5 | E2, US-2.2 case services | 2.0 h |  |
| 6 | Start E3, US-3.1 authentication foundation | 2.0 h |  |

**Day 1 exit conditions:**

- G0, G1, and G2 pass.
- Preview deployment reaches PostgreSQL and Databricks.
- Operational schema and seeded case exist.
- Authentication provider configuration is substantially complete.

**Hard stop:** Do not spend time on UI polish or AI orchestration if G1 or G2 is failing.

## Day 2: Authentication, product experience, Databricks, and orchestration

**Target effort:** 12.0 h

| Sequence | Work | Effort | Gate |
|---|---|---:|---|
| 1 | Finish E3, US-3.1 authentication and tenant policy | 1.0 h |  |
| 2 | E3, US-3.2 queue and case workspace | 3.0 h |  |
| 3 | E4, US-4.1 analytical data and SQL tools | 3.0 h |  |
| 4 | E4, US-4.2 policy RAG and citations | 2.0 h |  |
| 5 | E5, US-5.1 bounded tool orchestration | 3.0 h |  |

**Day 2 exit conditions:**

- Google and Microsoft sign-in work.
- Queue and case workspace work with tenant-scoped operational data.
- Databricks SQL returns transaction evidence.
- Databricks AI Search returns policy chunks with metadata.
- Bounded tool loop exists and required tools execute.

**Hard stop:** Do not begin evaluations while policy claims, tool authority, or cross-tenant protections are unsafe.

## Day 3: Recommendation, human authority, evaluation, quality, and release

**Planned effort:** 10.5 h  
**Protected contingency:** 1.5 h

| Sequence | Work | Effort | Gate |
|---|---|---:|---|
| 1 | E5, US-5.2 streaming and validated recommendation | 3.0 h | G3 |
| 2 | E6, US-6.1 analyst decisions and audit | 2.0 h |  |
| 3 | E6, US-6.2 reviewer workflow | 0.5 h |  |
| 4 | E7, US-7.1 evaluations and dashboard | 2.0 h |  |
| 5 | E7, US-7.2 hardening | 1.5 h | G4 |
| 6 | E8, US-8.1 release | 1.5 h | G5 |

**Day 3 exit conditions:**

- Seeded case completes end to end.
- Human approval cannot be bypassed.
- At least 15 evaluations are visible.
- Production critical E2E passes.
- Release evidence and documentation are complete.
- `v0.1.0` is released only after G5.

---

# 15. Testing and Evidence Matrix

| Layer | Mandatory coverage | Evidence |
|---|---|---|
| Static and repository | Frozen install, plan validation, agent validation, lint, typecheck, build, diff check, secret review | CI logs |
| Unit | Domain rules, deadline, schemas, authorization, state transitions, citations, grounding, confidence, token cost, injection, context budget | Vitest report |
| Component | Queue controls, states, progress, recommendation, citations, forms, focus, keyboard semantics | RTL report |
| Integration | Prisma queries, tenant scoping, run uniqueness, persistence, decisions, audit, controlled vendor adapters | Test report |
| Live smoke | Databricks SQL, AI Search, OpenAI tool calling and structured output | Manual or opt-in CI log |
| E2E | Sign-in entry, queue, case, investigation, citations, decisions, audit, evaluation, unauthorized and cross-tenant denial | Playwright HTML, trace, video, screenshots |
| AI evaluation | Tool, argument, retrieval, citations, groundedness, escalation, schema, injection, latency, tokens, cost | Evaluation dashboard and exported result |
| Accessibility | axe, keyboard, focus, status announcements, zoom/contrast spot check, responsive layout | PR and release acceptance notes |
| Performance | Queue query target, Databricks timing, loading visibility, investigation timing, `EXPLAIN ANALYZE` note | Logs and performance document |
| Security | Tenant denial, secret scan, dependency review, no arbitrary SQL/tool, no real data, no irreversible action | CI and release checklist |

Required package scripts:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:unit": "vitest run tests/unit",
    "test:integration": "vitest run tests/integration",
    "test:integration:databricks": "vitest run tests/live/databricks",
    "test:integration:openai": "vitest run tests/live/openai",
    "test:e2e": "playwright test",
    "test:a11y": "playwright test e2e/accessibility.spec.ts",
    "plan:validate": "tsx scripts/import-github-project.ts --validate",
    "github:import:dry": "tsx scripts/import-github-project.ts --dry-run",
    "github:import": "tsx scripts/import-github-project.ts",
    "agent:validate": "tsx scripts/agent/validate-agent-control.ts",
    "signatures:verify": "tsx scripts/ci/verify-commit-signatures.ts"
  }
}
```

---

# 16. CI and Merge Gates

Required stable CI jobs:

```text
Quality gate
End-to-end
Commit signatures
```

## Quality gate

```text
frozen-lockfile install
-> environment schema compile check
-> plan validation
-> agent-control validation
-> lint
-> typecheck
-> unit and integration tests
-> production build
-> secret and dependency review
```

## End-to-end

```text
frozen-lockfile install
-> production build
-> browser install
-> deterministic critical E2E
-> console and page-error guard
-> trace, video, screenshot, and HTML report upload
```

## Commit signatures

```text
fetch full required history
-> calculate PR or permanent-branch commit range
-> verify local cryptographic signatures
-> verify remote GitHub status
-> fail on unsigned, unknown, invalid, missing, skipped, or indeterminate result
```

A PR cannot merge when:

- Correct base branch is not `staging`.
- Acceptance criteria lack evidence.
- Required CI does not pass.
- Verifier is not PASS.
- Commit signatures are invalid or unknown.
- Review threads remain unresolved.
- Unexpected or unrelated files are present.
- Branch protection would be weakened.
- Dependency addition lacks justification.
- Scope or architecture deviates without approval.

---

# 17. Agent Execution Policy

## 17.1 Canonical read order

1. Vision.
2. PRD.
3. Technical Architecture.
4. Development Plan.
5. `AGENTS.md`.
6. Active run manifest, when authorized.
7. Approved story and child tasks.
8. Existing implementation patterns.
9. Current package scripts.

## 17.2 Story loop

1. Validate authorization and active manifest.
2. Validate Definition of Ready.
3. Validate dependencies and previous gate.
4. Move story to `In Progress`.
5. Synchronize `staging`.
6. Create exact approved branch.
7. Implement the smallest coherent vertical slice.
8. Run focused checks.
9. Run full applicable checks.
10. Perform manual and visual verification where applicable.
11. Invoke fresh read-only verifier.
12. Repair at most once when authorized.
13. Stage only story files.
14. Create and verify signed commit.
15. Push and open one PR.
16. Monitor CI and remote signature status.
17. Merge only through approved merge commit.
18. Close tasks and story and update Project.
19. Run epic convergence after final story.
20. Do not automatically begin the next epic without authorization.

## 17.3 Retry budget

Per story:

| Retry | Maximum |
|---|---:|
| Implementation repair | 1 |
| Verifier rerun | 1 |
| Demonstrated transient CI rerun | 1 |
| Deployment repair | 1 |

Restarting the agent does not reset retry counters. Exhaustion moves the story to `Blocked`.

## 17.4 Independent verifier verdict

```text
VERDICT: PASS | FAIL | BLOCKED
STORY: <story and issue>
SCOPE: PASS | FAIL
ACCEPTANCE:
- AC-1: PASS | FAIL - evidence
TASKS:
- task: PASS | FAIL - evidence
ARCHITECTURE: PASS | FAIL
TESTS: PASS | FAIL
ACCESSIBILITY: PASS | FAIL | NOT_APPLICABLE
SECURITY: PASS | FAIL
FINDINGS:
- severity: blocker | major | minor
  finding: ...
  evidence: ...
REQUIRED_REPAIR:
- ...
SAFE_TO_COMMIT: YES | NO
```

---

# 18. Hard Stops

Stop immediately and report exact evidence when:

- Controlling documents are missing, conflicting, or materially ambiguous.
- Architecture remains Proposed rather than Approved.
- Databricks SQL, AI Search, Unity Catalog, or embedding endpoint is unavailable.
- Deployed Vercel environment cannot reach Databricks.
- Google or Microsoft authentication cannot be configured.
- Required model or structured tool-calling capability is unavailable.
- Scope exceeds 36 hours and no authorized cut-line decision exists.
- A P0 requirement would be weakened to preserve P1 work.
- Cross-tenant access is possible.
- The LLM can create arbitrary SQL, tools, irreversible actions, or final decisions.
- Policy claims can appear without verifiable citations.
- Recommendation persistence can occur before schema and grounding validation.
- Human approval can be bypassed.
- Real personal or financial data enters the system.
- Secrets enter code, logs, fixtures, commits, or build artifacts.
- Working tree contains unrelated changes.
- Commit signing fails.
- Required checks fail and repair budget is exhausted.
- Merge conflicts, unresolved review threads, unexpected PR head changes, or branch protection violations exist.
- Autonomous work is requested without exactly one valid active manifest.

---

# 19. Release Plan

## 19.1 Release acceptance artifacts

Required before the release PR:

- Accurate README.
- Architecture and ADR summary.
- Requirement traceability matrix.
- Release acceptance document.
- Demo and operational runbook.
- Release notes.
- Environment and deployment configuration.
- Database migration and rollback plan.
- Databricks setup and data reset instructions.
- Evaluation dataset and result evidence.
- Product screenshots and Playwright evidence.
- Known limitations and explicit non-goals.

## 19.2 Release sequence

1. Complete E8 on a branch from latest `staging`.
2. Run full local quality gate.
3. Run production build and critical E2E.
4. Invoke independent verifier in release mode.
5. Merge E8 PR to `staging`.
6. Open release PR from `staging` to `main`.
7. Validate G5 and release acceptance.
8. Merge using merge commit.
9. Pull `main` with fast-forward only.
10. Verify production deployment.
11. Run critical E2E against production URL.
12. Create signed annotated `v0.1.0` tag.
13. Create GitHub Release from release notes.
14. Open and merge ancestry synchronization PR from `main` to `staging` with no product changes.
15. Confirm `staging` is not behind `main`.

## 19.3 Rollback

Preferred rollback:

- Revert through a follow-up PR.
- Redeploy the previous known-good Vercel artifact.
- Roll back a migration only through documented compatible migration steps.
- Preserve protected branch history.
- Preserve audit and evaluation evidence.
- Record affected data, provider state, and user-visible impact.

Never force-push permanent branches as a normal rollback mechanism.

---

# 20. Success Criteria

The release is successful only when an interviewer can verify:

- Google and Microsoft authentication.
- Tenant-scoped Analyst and Reviewer access.
- Usable queue, dashboard, and case workspace.
- A genuine Databricks SQL transaction lookup.
- A genuine Databricks AI Search policy retrieval.
- At least four controlled function calls.
- Deterministic deadline calculation.
- Structured, cited, grounded, draft-only recommendation.
- Explicit human accept, override, evidence request, and escalation.
- Visible audit trail.
- At least 15 evaluation cases with visible metrics.
- Token, latency, and estimated cost tracking.
- Tested prompt-injection and cross-tenant resistance.
- Public deployed application.
- Reproducible, documented, signed GitHub release.
- No real data and no irreversible financial action.

---

# 21. Approval Checklist

Before marking this plan Approved:

- [ ] Confirm repository owner and repository name.
- [ ] Approve Technical Architecture v1.0.
- [ ] Confirm 36-hour capacity ceiling.
- [ ] Confirm `staging` to `main` release flow.
- [ ] Confirm merge commits and retained feature branches.
- [ ] Confirm PostgreSQL host, Databricks workspace, Vercel, Google, Microsoft, and OpenAI access.
- [ ] Confirm configurable supported runtime model identifier.
- [ ] Approve P0 never-cut scope and Cut 1 order.
- [ ] Approve independent verifier and signed-commit requirements.
- [ ] Approve Development Plan v1.0.

Once approved, the next controlled action is to convert this plan into `.github/import/development-plan.json`, run a dry import, create the GitHub Project and managed issues, and only then authorize E0 or E1 execution.
