# G0 Approval Record

**Hard gate:** G0 — Authority and architecture approval
**Status:** Passed
**Approval date:** 2026-07-16
**Project owner:** Mathan K A
**Engineering owner:** Mathan K A
**Repository:** MathanKA/DisputeLensAI
**Plan ID:** disputelens-v1
**Release:** v0.1.0

## Canonical documents

| Document | Path | Status |
|---|---|---|
| Vision (Source of Truth) | `docs/DisputeLens_AI_Vision_v1.0.md` | Approved baseline (Frozen Source of Truth) |
| PRD | `docs/DisputeLens_AI_PRD_v1.0.md` | Frozen for implementation |
| Technical Architecture | `docs/DisputeLens_AI_Architecture_v1.0.md` | Approved |
| Development Plan | `docs/DisputeLens_AI_Development_Plan_v1.0.md` | Approved |
| Engineering Playbook | `docs/ENGINEERING_PROJECT_PLAYBOOK_MASTER.md` | Reference |

Authority hierarchy:

```text
Vision > PRD > Architecture > Development Plan > approved story > tasks > repository patterns
```

## Approved repository constants

| Constant | Value |
|---|---|
| Repository owner | MathanKA |
| Repository name | DisputeLensAI |
| Repository | MathanKA/DisputeLensAI |
| Release branch | main |
| Integration branch | staging |
| Merge method | merge commit |
| Feature branch retention | Retain merged feature branches |
| Issue prefix | dl |
| Plan ID | disputelens-v1 |
| Release | v0.1.0 |
| Capacity ceiling | 36 hours |
| Planned effort | 34.5 hours |
| Contingency | 1.5 hours |
| WIP limit | 1 |
| Deployment | Vercel |
| Operational database | PostgreSQL on Neon |
| Analytical platform | Databricks |
| Authentication | Auth.js with Google and Microsoft Entra ID |
| Runtime LLM | OpenAI Responses API behind LlmPort |
| Model configuration | Environment-configured and validated during G1 |

No model identifier may be hard-coded in domain logic.

## Approved stack and providers

- Next.js 16.2, React 19.2, Node.js 24, TypeScript, pnpm (product stack; not scaffolded at E0)
- PostgreSQL on Neon through Prisma
- Databricks SQL, Delta, AI Search, Unity Catalog
- OpenAI Responses API through `LlmPort`
- Auth.js with Google and Microsoft Entra ID
- Vercel deployment
- Cursor implementation context with independent read-only verifier

No framework, provider, vector database, authentication model, or deployment platform may be silently substituted. Databricks AI Search must not be silently replaced.

## Approved capacity

- Planned effort: 34.5 hours
- Protected contingency: 1.5 hours
- Capacity ceiling: 36 hours

## Approved branch and merge policy

- Feature branches originate from `staging`
- Story pull requests target `staging`
- Release pull requests target `main`
- Merge method: merge commit only
- Feature branches are retained after merge
- Direct pushes to `main` and `staging` are prohibited
- Signed commits are required
- One story, one branch, one PR
- Independent verification is required before commit

## Approved never-cut scope

- Google authentication
- Microsoft authentication
- Tenant isolation
- Analyst and Reviewer roles
- Dispute queue and case workspace
- Databricks SQL transaction evidence
- Databricks AI Search policy retrieval
- At least four genuine function calls in the primary journey
- Deterministic deadline calculation
- Schema-validated draft recommendation
- Policy citations and grounding checks
- Human accept, override, evidence request, and escalation actions
- Append-only audit trail
- At least 15 evaluation cases and visible results
- Token and latency recording
- Public deployment and documented GitHub repository
- Synthetic and public data only
- No irreversible financial action

## Approved cut-line

### Cut 1 (remove first, owner decision required)

- Reviewer return workflow depth beyond basic review visibility
- Similar resolved-case retrieval
- MLflow trace integration when PostgreSQL fallback is functioning
- Advanced token-cost chart, while raw token and cost metrics remain visible
- Detailed expandable tool trace viewer, while summarized tool evidence remains visible
- Full `EXPLAIN ANALYZE` before/after narrative, while required indexes and query notes remain
- Tablet-specific polish beyond a functional responsive layout

### Cut 2 (not scheduled)

- Full mobile optimization
- Advanced evaluation charts
- Additional dispute reasons beyond the seeded journey
- Additional organizations
- Additional policy versions
- Cached investigation replay
- Exportable audit report

## Scope confirmation

Approved:

- P0 never-cut scope
- Ordered Cut 1 and Cut 2 scope
- Synthetic and public data only
- Human decision authority (`The AI investigates and recommends. The analyst decides.`)
- No irreversible financial actions
- Databricks AI Search must not be silently replaced
- WIP limit one
- One story per branch and PR
- Independent verification
- Signed commits

## Gate authority statement

G0 permits E0 completion and then E1 validation.

G0 does **not** prove external platform viability. G1 and G2 remain unproven and must not be marked passed by this record.

| Gate | Status |
|---|---|
| G0 | Passed |
| G1 | Not passed |
| G2 | Not passed |
| G3 | Not passed |
| G4 | Not passed |
| G5 | Not passed |

## Product rule

> The AI investigates and recommends. The analyst decides.
