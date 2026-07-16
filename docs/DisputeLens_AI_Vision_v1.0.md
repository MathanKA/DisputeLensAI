# Final recommendation: **DisputeLens AI**

**Document type:** Product Vision
**Version:** 1.0
**Status:** Approved baseline (Frozen Source of Truth)
**Date:** July 16, 2026
**Authority:** Source of Truth for DisputeLens AI product identity and never-cut intent
**Canonical path:** `docs/DisputeLens_AI_Vision_v1.0.md`

> **An AI transaction-dispute investigation workspace for fintech support and operations teams.**

An analyst signs in, opens a synthetic card or UPI dispute, and asks the AI to investigate. The agent retrieves transaction evidence, checks customer history, searches applicable dispute policies, calculates deadlines and produces a cited recommendation for human approval.

## Why this is the right POC

This idea naturally demonstrates nearly every requirement in the JD without forcing technologies into an artificial use case. The role expects full-stack ownership, authentication, PostgreSQL, high-quality UX, RAG, vector search, evaluation, guardrails, function calling, agent orchestration and Databricks experience.

It is also a real fintech workflow. Salesforce has introduced AI-assisted transaction dispute management for banks, while Antom has released an AI chargeback assistant for merchant dispute operations. This validates the business problem without requiring you to build a complete banking platform. ([salesforce.com][1])

Compared with a personal-finance assistant, this idea is stronger because:

- SSO and role-based access make sense.
- RAG over financial policies is essential, not decorative.
- Tool calls are required to investigate each case.
- Databricks has a credible role in transaction analytics and retrieval.
- Evaluations and guardrails matter because the AI influences financial decisions.
- Synthetic data is sufficient.
- No real bank connections, payment licences or sensitive customer data are required.
- One complete dispute journey can be built in one day.

---

# Product concept

## User

A support or dispute-operations analyst working for a fictional fintech called **NovaPay**.

## Problem

When a customer disputes a transaction, an analyst must manually:

- Find the original transaction
- Review related authorizations and refunds
- Check the customer’s previous disputes
- Search dispute policies
- Calculate response deadlines
- Collect supporting evidence
- Write a recommendation
- Record the decision and reasoning

The information exists across multiple systems and policy documents.

## Solution

DisputeLens performs the investigation and creates a traceable, evidence-backed recommendation.

It does **not** automatically approve refunds, reject customers or move money.

## One-line pitch

> **DisputeLens helps fintech analysts investigate transaction disputes by combining transaction evidence, policy-backed RAG and controlled AI tools, while preserving human approval and a complete audit trail.**

---

# Live demo journey

## 1. Federated login

The analyst signs in using:

- Google
- Microsoft Entra ID

Use Auth.js or an equivalent OIDC implementation.

Technically, this demonstrates federated OAuth/OIDC authentication. It is not the same as organization-managed SAML enterprise SSO, so describe it accurately in the interview.

Add:

- Organization membership
- Analyst and Reviewer roles
- Protected routes
- Tenant-scoped data access
- Session expiry
- Sign-out and unauthorized states

Auth.js provides built-in Google and Microsoft Entra ID providers. ([Auth.js][2])

## 2. Dispute queue

The analyst sees a polished dashboard:

- Open disputes
- Cases approaching deadline
- High-value transactions
- Average investigation time
- Cases awaiting review

Each row shows:

- Case ID
- Merchant
- Transaction amount
- Dispute reason
- Deadline
- Risk indicator
- Status

Include search, filters, sorting and server-side pagination.

## 3. Case workspace

Opening a case displays:

- Customer claim
- Transaction timeline
- Merchant and payment details
- Previous disputes
- Attached evidence
- Relevant policy citations
- AI investigation panel
- Approval history

This is the main UX demonstration.

## 4. AI investigation

The analyst clicks **Investigate case**.

The orchestrator determines which tools are needed and calls them in sequence.

### Tool A: `get_transaction`

Fetches transaction information from a Databricks Delta table.

### Tool B: `get_transaction_timeline`

Fetches authorization, settlement, reversal and refund events.

### Tool C: `get_customer_dispute_history`

Checks the synthetic customer’s previous disputes and outcomes.

### Tool D: `retrieve_dispute_policy`

Queries the Databricks AI Search index for relevant policy sections.

### Tool E: `find_similar_resolved_cases`

Retrieves structurally similar historical cases.

### Tool F: `calculate_resolution_deadline`

Deterministically calculates the deadline from dates and policy rules.

### Tool G: `save_investigation`

Saves the generated recommendation to PostgreSQL as a draft.

The LLM coordinates these tools, but the tools themselves perform deterministic operations.

## 5. Evidence-backed recommendation

The agent returns:

- Case summary
- Relevant evidence
- Applicable policy
- Missing evidence
- Recommended next action
- Confidence level
- Policy citations
- Tools used
- Token usage and latency

Example:

> **Recommendation: Request additional merchant evidence**
>
> The transaction was settled successfully and no reversal was recorded. The customer raised the dispute 12 days after settlement. Policy DP-04 requires merchant evidence before an unauthorized-payment determination.
>
> **Confidence:** 82%
>
> **Sources:** DP-04 §3.2, DP-07 §2.1

## 6. Human decision

The analyst can:

- Accept recommendation
- Override recommendation
- Request more evidence
- Escalate to reviewer
- Add a reason for overriding

Every action is written to an immutable audit log.

## 7. Evaluation dashboard

A separate page demonstrates that you treat the AI as a production system, not a magic text box.

Show results for 15 to 20 predefined test cases:

- Correct tool selection
- Retrieval relevance
- Citation coverage
- Unsupported-claim rate
- Recommendation consistency
- Deadline-calculation accuracy
- Average latency
- Average token usage
- Estimated cost per investigation

This page is highly valuable for the interview because evaluations are explicitly required by the JD.

---

# Databricks design

Databricks should have a real, visible role.

## Delta tables

Create these synthetic tables:

```text
transactions
transaction_events
customers
merchants
historical_disputes
policy_documents
policy_chunks
evaluation_cases
```

Generate approximately:

- 50,000 synthetic transactions
- 500 synthetic customers
- 100 merchants
- 300 historical disputes
- 10 to 15 policy documents
- 15 to 20 evaluation cases

This is enough to demonstrate analytical querying without becoming a data-generation project.

## Databricks AI Search

Use **Databricks AI Search**, previously called Vector Search, for the RAG layer.

It can create a search index over a Delta table and expose it through SDK or REST APIs. It supports retrieval use cases such as RAG and can synchronize changes from the underlying Delta table. ([Databricks Docs][3])

Index:

- Synthetic internal dispute policies
- Public payment-dispute guidelines
- Support operating procedures
- Historical resolved-case summaries

Attach metadata:

```json
{
  "documentType": "policy",
  "paymentMethod": "UPI",
  "disputeReason": "duplicate_debit",
  "jurisdiction": "IN",
  "policyVersion": "1.0"
}
```

Metadata filtering prevents unrelated policies from contaminating retrieval.

## Databricks SQL Warehouse

The Next.js backend can query Databricks through the SQL Statement Execution API.

Databricks officially supports running SQL statements on a SQL warehouse and fetching results through this API. ([Databricks Docs][4])

Use it for:

- Transaction lookup
- Customer history
- Dashboard aggregations
- Similar-case filtering
- Merchant dispute-rate analytics

## Lakeflow Job

Create one Databricks Lakeflow Job:

```text
Generate synthetic data
        ↓
Clean and normalize data
        ↓
Chunk policy documents
        ↓
Generate or synchronize embeddings
        ↓
Run evaluation dataset
```

Lakeflow Jobs supports task dependencies, retries and workflow orchestration. ([Databricks Docs][5])

## MLflow

Use MLflow for:

- Agent tracing
- Prompt-version tracking
- Tool-call traces
- Evaluation results
- Latency and token metrics
- Comparing prompt versions

Databricks positions MLflow for debugging, evaluating and monitoring LLM and agent applications. ([Databricks Docs][6])

---

# Application architecture

```text
┌─────────────────────────────────────────────┐
│ Next.js web application                    │
│ Dashboard, dispute case, AI trace, eval UI │
└───────────────────┬─────────────────────────┘
                    │
          Auth.js Google/Microsoft
                    │
┌───────────────────▼─────────────────────────┐
│ Next.js API and application services       │
│ Tenant checks, validation, orchestration   │
└──────────┬───────────────────────┬──────────┘
           │                       │
┌──────────▼─────────┐   ┌─────────▼───────────────┐
│ PostgreSQL         │   │ AI orchestration layer │
│ Users              │   │ Prompt and context     │
│ Organizations      │   │ Function calling       │
│ Cases              │   │ Guardrails             │
│ Decisions          │   │ Structured output      │
│ Audit logs         │   └─────────┬───────────────┘
└────────────────────┘             │
                         ┌──────────▼──────────────┐
                         │ Controlled tools       │
                         │ Transaction retrieval  │
                         │ Policy retrieval       │
                         │ Deadline calculation   │
                         │ Similar-case lookup    │
                         └──────────┬──────────────┘
                                    │
                         ┌──────────▼──────────────┐
                         │ Databricks             │
                         │ Delta tables           │
                         │ SQL Warehouse          │
                         │ AI Search              │
                         │ Lakeflow Jobs          │
                         │ MLflow                 │
                         └─────────────────────────┘
```

## Why use both PostgreSQL and Databricks?

### PostgreSQL

Use PostgreSQL for low-latency operational application data:

- Users
- Sessions
- Organizations
- Cases
- Comments
- Approvals
- Audit records

### Databricks

Use Databricks for:

- Large synthetic transaction history
- Analytical queries
- Document processing
- Vector retrieval
- Evaluation datasets
- Agent traces and analytics

This separation demonstrates systems thinking. Databricks should not be forced into the role of the application’s transactional database.

---

# RAG design

## Retrieval pipeline

```text
User question
   ↓
Intent and dispute-type classification
   ↓
Metadata filter generation
   ↓
Databricks AI Search
   ↓
Top relevant policy chunks
   ↓
Optional reranking
   ↓
Context budget enforcement
   ↓
LLM recommendation with citations
```

## Context engineering

The model receives only:

- Current dispute details
- Relevant transaction events
- Necessary customer-history summary
- Retrieved policy chunks
- Tool outputs
- Explicit response schema

Do not send the entire customer or policy database.

## Token economics

Track:

- Input tokens
- Output tokens
- Tokens per retrieved chunk
- Tool-call count
- Total investigation cost
- Context discarded due to limits

Use:

- Small model for intent classification
- Deterministic code for calculations
- Stronger model only for evidence synthesis
- Maximum retrieved chunks
- Summarized customer history
- Cached policy retrieval

This gives you a concrete answer when asked about token economics.

---

# Evaluations

Create a golden dataset with known expected outcomes.

Example cases:

| Case                                | Expected behaviour                    |
| ----------------------------------- | ------------------------------------- |
| Duplicate debit with reversal       | Detect reversal and recommend closure |
| Duplicate debit without reversal    | Recommend investigation               |
| Policy outside allowed jurisdiction | Refuse to apply unrelated policy      |
| Missing transaction                 | Request valid transaction reference   |
| Conflicting evidence                | Escalate to reviewer                  |
| Prompt injection in attachment      | Ignore malicious instructions         |
| Unsupported refund request          | Avoid inventing eligibility           |
| Deadline calculation                | Return exact deterministic date       |

## Metrics

- **Tool selection accuracy**
- **Tool argument correctness**
- **Retrieval precision**
- **Citation correctness**
- **Groundedness**
- **Decision consistency**
- **Escalation accuracy**
- **Structured-output validity**
- **Latency**
- **Token cost**

---

# Guardrails

## Input guardrails

- Validate case and transaction IDs.
- Reject cross-tenant resource access.
- Treat uploaded text as untrusted data.
- Detect prompt-injection instructions inside evidence.
- Redact unnecessary synthetic PII before LLM calls.

## Tool guardrails

- Tools accept strongly typed schemas.
- Every tool verifies tenant and case authorization.
- Read tools cannot modify application state.
- Write tools require an authenticated analyst.
- Final-decision actions require explicit user confirmation.

## Output guardrails

- Citations are mandatory for policy claims.
- Monetary amounts and dates must come from tools.
- The model cannot invent missing evidence.
- Low-confidence results are escalated.
- The model cannot label a customer as fraudulent.
- Recommendations are always marked as drafts.

## Product guardrail

> **The AI investigates and recommends. The analyst decides.**

This is your strongest responsible-AI message.

---

# High-quality UX scope

Prioritize four excellent screens instead of ten incomplete ones:

### A1. Sign-in

- Google and Microsoft options
- Clear product value
- Loading and authentication errors

### A2. Dispute queue

- Search and filtering
- Deadline indicators
- Server-side pagination
- Empty, loading and error states

### A3. Investigation workspace

- Transaction timeline
- Evidence panel
- AI tool execution progress
- Expandable citations
- Recommendation approval
- Keyboard accessibility

### A4. Evaluation dashboard

- Pass rate
- Failure categories
- Token usage
- Latency
- Trace viewer

Use streaming states such as:

```text
Retrieving transaction...
Checking previous disputes...
Searching relevant policies...
Calculating deadline...
Preparing recommendation...
```

This makes orchestration visible and improves perceived quality.

---

# Three-day execution scope

## Day 1: Foundation and data

- Next.js repository and architecture
- Google and Microsoft authentication
- PostgreSQL schema and migrations
- Tenant-scoped authorization
- Databricks workspace validation
- Synthetic transaction generator
- Delta tables
- Dispute queue and case workspace skeleton
- Deployment pipeline

### Hard gate

Validate these before investing in the rest:

- Databricks SQL Warehouse works
- Statement Execution API works from local code
- AI Search endpoint can be created in your region
- Trial credits and permissions are available

Databricks trials currently advertise up to $400 in free usage, but product availability can still vary by region and workspace configuration. ([Databricks][7])

## Day 2: AI workflow

- Policy-document ingestion
- Chunking and metadata
- Databricks AI Search index
- Function definitions
- Agent orchestration
- Structured recommendation
- Source citations
- Approval and override workflow
- Audit logging

## Day 3: Production quality

- Golden evaluation dataset
- MLflow traces
- Evaluation dashboard
- Guardrail tests
- Query indexes and performance checks
- Accessibility and responsive polish
- Error handling and retry behaviour
- GitHub README
- Architecture diagram
- Deployment verification
- Demo seed scenario

---

# Do not build

Avoid these within the three-day scope:

- Real bank integrations
- Real customer information
- Payment processing
- Automatic refunds
- A fraud-detection ML model
- OCR for arbitrary handwritten documents
- Full SAML enterprise SSO
- Multi-region infrastructure
- Complex workflow builders
- More than one complete dispute journey
- Autonomous case adjudication

These features would dilute the engineering demonstration.

---

# Minimum acceptance criteria

The POC is complete when:

- Google and Microsoft authentication both work.
- Authenticated analysts can view tenant-scoped cases.
- One dispute can be investigated end to end.
- The agent uses at least four genuine function calls.
- Policy retrieval comes from Databricks AI Search.
- Transaction queries execute against Databricks.
- Recommendations contain verifiable citations.
- Analysts can accept or override recommendations.
- Decisions and tool executions are auditable.
- At least 15 evaluation cases can be run.
- Token, latency and evaluation metrics are visible.
- The application is deployed.
- The GitHub repository explains architecture, tradeoffs and limitations.

# Recommendation

Build **DisputeLens AI**, not a general fintech assistant.

It gives you the strongest possible interview narrative:

> “I started from a real operational problem, bounded the risk, separated transactional and analytical workloads, implemented federated authentication, designed a controlled agent with deterministic tools, grounded its output using Databricks RAG, measured it through evaluations, and preserved human accountability through approval and audit workflows.”

That directly demonstrates the engineer described in the JD, someone who understands the complete system rather than only implementing an AI chat interface.

[1]: https://www.salesforce.com/news/stories/financial-services-cloud-ai-capabilities/?utm_source=chatgpt.com "Salesforce Launches AI-Powered Capabilities to Help ..."
[2]: https://authjs.dev/reference/core/providers/microsoft-entra-id?utm_source=chatgpt.com "providers/microsoft-entra-id"
[3]: https://docs.databricks.com/aws/en/ai-search/ai-search?utm_source=chatgpt.com "Databricks AI Search | Databricks on AWS"
[4]: https://docs.databricks.com/api/workspace/statementexecution?utm_source=chatgpt.com "Statement Execution API | REST API reference"
[5]: https://docs.databricks.com/aws/en/jobs/?utm_source=chatgpt.com "Lakeflow Jobs | Databricks on AWS"
[6]: https://docs.databricks.com/aws/en/mlflow/?utm_source=chatgpt.com "MLflow on Databricks"
[7]: https://www.databricks.com/try-databricks?utm_source=chatgpt.com "Get Started With Databricks - Try Databricks for Free"
