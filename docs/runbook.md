# Runbook

**Product:** DisputeLens AI
**Status:** Skeleton (E0)

Commands and procedures below are placeholders until the corresponding implementation stories complete. Do not fabricate unimplemented commands as operational facts.

## Local environment

- Node.js 24
- pnpm (exact version pinned in `package.json`)
- Governance tooling only at E0: `pnpm install`, `pnpm run plan:validate`, `pnpm run agent:validate`

Product application bootstrap is deferred to E1.

## External credentials

Credentials must remain server-side. Do not commit secrets. `.env.example` is introduced during US-1.1.

## Databricks setup

Pending US-1.1 / E4. Databricks SQL, Unity Catalog, AI Search, and embeddings are validated at G1.

## PostgreSQL setup

Pending US-1.1 / E2. Operational database is PostgreSQL on Neon.

## OAuth setup

Pending US-1.1 / US-3.1. Auth.js with Google and Microsoft Entra ID.

## OpenAI setup

Pending US-1.1 / E5. OpenAI Responses API behind `LlmPort`. Model identifiers are environment-configured.

## Vercel setup

Pending US-1.2 / E8. Public deployment target is Vercel.

## Demo seeding

Pending US-2.1 and E4 synthetic data work. Synthetic and public data only.

## Evaluation execution

Pending US-7.1. At least 15 evaluation cases are never-cut scope.

## Health checks

Pending US-1.2 `/api/health`. Not available at E0.

## Failure recovery

- Governance validators: repair once within retry budget, then hard stop.
- Autonomous runs: require exactly one valid active run manifest; zero active manifests is valid when autonomy is not authorized.
- Product failure recovery procedures will be documented when implemented.

## Rollback

- E0 governance: revert merge commit on `staging`.
- Product rollback: documented during E8; not available at E0.
