# Architecture Decision Records

**Product:** DisputeLens AI
**Repository:** MathanKA/DisputeLensAI
**Status:** Skeleton (E0)

This index tracks architecture decisions without duplicating `docs/DisputeLens_AI_Architecture_v1.0.md`.

## ADR index

| ADR | Title | Status | Verification |
|---|---|---|---|
| ADR-001 | PostgreSQL as operational system of record | Approved in Architecture | Architecture Section 11; G1/G2 connectivity |
| ADR-002 | Databricks for analytical SQL and Delta | Approved in Architecture | Architecture Section 12; G1 |
| ADR-003 | OpenAI Responses API behind LlmPort | Approved in Architecture | Architecture Section 13; G1 |
| ADR-004 | Bounded tool-calling orchestrator | Approved in Architecture | Architecture Sections 14–15; G3 |
| ADR-005 | Databricks AI Search for policy RAG | Approved in Architecture | Architecture Section 16; G1 — must not be silently replaced |
| ADR-006 | Auth.js with Google and Microsoft Entra ID | Approved in Architecture | Architecture Section 10; G1 |
| ADR-007 | Schema-validated draft recommendations only | Approved in Architecture | Architecture Sections 18–19; G3 |
| ADR-008 | Human decision authority for consequential actions | Approved in Architecture | Architecture Section 20; G4 |
| ADR-009 | Synthetic and public data only | Approved in Architecture | Architecture Section 3; release evidence |

## Decision summary

Architecture v1.0 is Approved at G0. Product implementation must follow the approved stack and ports. Model identifiers remain environment-configured and are validated at G1. No silent provider substitution is permitted.

## Future ADR process

1. Propose the decision with context, options, and consequences.
2. Record the ADR under `docs/` or an `docs/adr/` directory when introduced.
3. Update this index, Architecture references, and traceability.
4. If product behaviour changes, revise the PRD version.
5. Do not implement architecture changes without an approved ADR when behaviour or provider boundaries change.
