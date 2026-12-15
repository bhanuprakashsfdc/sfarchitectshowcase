# Agentforce — Principal & Technical Architect Workbook

> End-to-end Salesforce Agentforce architecture reference covering the Atlas Reasoning Engine, topic and action boundaries, Prompt Builder grounding, hybrid RAG vector search, Data Cloud unification, Einstein Trust Layer security, observability, and multi-agent orchestration.

---

## Architectural Premise

Enterprise Agentforce deployments shift deterministic UI/Flow automation into **probabilistic reasoning loops** governed by strict metadata boundaries, grounded context, and trust controls:

1. **Bounded Autonomy via Atlas:** The Atlas Reasoning Engine iteratively evaluates user intent, selects a **Topic** (scope + instructions), and invokes **Actions** (Flow, Apex, Prompt Template, MuleSoft/External Services) inside a multi-step plan-execute-observe loop.
2. **Grounding Before Generation:** Hallucinations are mitigated not by larger prompts alone, but by deterministic **Context Variables**, **Data Cloud Data Graphs**, and **Hybrid Vector + Keyword RAG** injected through Prompt Builder templates.
3. **Zero-Retention Trust Perimeter:** All LLM calls traverse the **Einstein Trust Layer** for PII masking, dynamic grounding, toxicity scoring, zero data retention with external model providers, and immutable audit logging.

> 💡 **Principal Architect Rule:** Treat every Agentforce Action like a public API endpoint—enforce `WITH USER_MODE`, idempotency keys, strict input schemas, and explicit confirmation gates before mutating financial, clinical, or order records.

> ⚠️ **Anti-Pattern Warning:** Creating 30+ overlapping Topics with vague descriptions causes intent-routing thrashing in Atlas. Keep Topics mutually exclusive (typically 5–12 per agent) with crisp classification descriptions and deterministic scope instructions.

---

## Workbook Structure

This workbook (`public/agentforce/parts/`) contains **9 modular technical chapters** plus [README.md](./README.md) spanning fundamentals through enterprise production operations:

| Part | Directory | Core Architectural Focus |
| --- | --- | --- |
| **01** | `parts/01-agentforce-fundamentals/` | Agent lifecycle, Einstein Bots vs Agentforce, licensing, component topology, enterprise use cases |
| **02** | `parts/02-atlas-reasoning/` | Plan-act-observe loop, intent disambiguation, multi-turn state, retry & failure recovery |
| **03** | `parts/03-topics/` | Topic boundaries, natural-language instructions, entry/exit criteria, anti-patterns at scale |
| **04** | `parts/04-actions/` | Invocable Apex, Autolaunched Flows, External Services, MuleSoft actions, idempotency & transaction limits |
| **05** | `parts/05-prompt-builder/` | Record Summary, Sales Email, Field Generation, and Flex templates; versioning & CI/CD |
| **06** | `parts/06-context-grounding/` | Session/runtime context variables, CRM/Knowledge/Data Cloud grounding, hallucination mitigation |
| **07** | `parts/07-rag-vector-search/` | Chunking strategies, embeddings, Data Cloud Search Indexes, hybrid BM25 + vector ranking |
| **08** | `parts/08-data-cloud/` | Unified Individual, Identity Resolution, Data Graphs, Calculated Insights, Zero-Copy grounding |
| **09** | `parts/09-trust-security/` | Einstein Trust Layer, PII masking, prompt-injection defense, GDPR/HIPAA/SOC2 governance |

---

## Reference Execution & Security Baseline

```json
{
  "agentArchitecture": {
    "reasoningEngine": "Atlas",
    "maxActionsPerTurn": 5,
    "groundingSources": ["CRM_SOQL_UserMode", "DataCloud_DataGraph", "VectorSearch_RAG"],
    "trustLayer": {
      "piiMasking": true,
      "zeroDataRetention": true,
      "toxicityThreshold": "strict",
      "auditTrail": "DataCloud_AuditLog"
    },
    "actionGuardrails": {
      "enforceUserMode": true,
      "requireConfirmationForDML": ["Refund__c", "Case_Escalation", "Contract_Amendment"],
      "idempotencyHeader": "X-Agent-Turn-Id"
    }
  }
}
```

## Target Outcomes

- **Architect & CTA Readiness:** Deep-dive Q&A, Mermaid architecture flows, and 50 CTO-level design defense prompts in [README.md](./README.md).
- **Production Safety:** Repeatable guardrails for multi-agent delegation, token/latency budgets, and regulated industry deployments.
