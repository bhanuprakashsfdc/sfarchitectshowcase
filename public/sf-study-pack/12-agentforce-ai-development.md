# R12: Agentforce, Einstein AI & AI-Assisted Development

> How Agentforce agents work (topics, instructions, actions, reasoning), Prompt Builder, Einstein Trust Layer, Data Cloud grounding, building Apex/Flow actions, testing agents, and AI in the dev workflow.

> **How to use this guide:** High-priority enterprise architect topic. Hiring managers in 2026 ask about it in almost every senior Salesforce interview. Feature names evolve quickly — confirm latest naming in release notes before an interview.

---

# 1. Agentforce Architecture

| Component | What it is |
| --- | --- |
| Agent | An AI assistant configured for a role: Service Agent, Sales (SDR/Coach), Employee agent, custom agents |
| Topics | Jobs the agent can do (e.g. "Order Status", "Cancel Order"). Each has a classification description, scope, and instructions |
| Instructions | Natural-language rules/guardrails for the topic ("Always verify email before sharing order details") |
| Actions | What the agent can execute: Flows, Apex invocable methods, Prompt Templates, standard actions (query records, summarise), MuleSoft/API actions |
| Reasoning engine (Atlas) | Plans: classifies user utterance → topic → chooses actions → asks for missing inputs → loops until goal met |
| Einstein Trust Layer | Secure gateway: data masking, zero data retention with LLM providers, toxicity detection, audit trail, prompt defence |
| Data grounding | CRM records (via actions), Knowledge, Data Cloud (vector search / RAG on unstructured data, unified profiles) |
| Channels | Lightning (Agentforce panel), Experience Cloud, Messaging (web/in-app/WhatsApp), Slack, Agent API for custom channels |
| Testing & observability | Agentforce Testing Center (batch test utterances), Plan Tracer in Agent Builder, Agentforce analytics/audit |

How a request flows: user message → Trust Layer (mask PII) → reasoning engine picks topic → evaluates instructions → selects action(s) with inputs (may ask clarifying question) → action runs as the running user with their permissions → results fed back → LLM composes response → Trust Layer (toxicity, demask) → user.

> **💡 Remember:** Agents are only as good as topic descriptions and action descriptions. Write them like API docs: when to use, required inputs, what it returns. Keep topics narrow (avoid 30 actions in one topic) — reduces wrong action selection. Deterministic steps (payments, cancellations) should be in Flow/Apex actions with validation — don't let the LLM "decide" business rules.

# 2. Building Actions with Apex

```apex
public with sharing class OrderStatusAgentAction  {
    public class Input  {
        @InvocableVariable(label='Order Number' description='The customer order number, e.g. GY-100234. Ask the customer if not provided.' required=true) public String orderNumber;
        @InvocableVariable(label='Customer Email' description='Email on the order, used to verify identity.' required=true) public String email;
    }
    public class Output  {
        @InvocableVariable(description='Current order status in plain language') public String status;
        @InvocableVariable(description='Expected delivery or installation date, if known') public Date expectedDate;
        @InvocableVariable(description='True if the customer could be verified') public Boolean verified;
    }
    @InvocableMethod(label='Get Order Status' description='Returns status and expected date for a verified customer order. Use when the customer asks where their order is.') public static List<Output> getStatus(List<Input> inputs)  {
        List<Output> outs = new List<Output>();
        for (Input i : inputs)  {
            // agent calls usually send 1, but stay bulk-safe Output o = new Output();
            List<OrderSummary> os = [SELECT Status, Expected_Date__c, BillingEmailAddress FROM OrderSummary WHERE OrderNumber = :i.orderNumber WITH USER_MODE LIMIT 1];
            o.verified = !os.isEmpty() && os[0].BillingEmailAddress?.equalsIgnoreCase(i.email) == true;
            if (o.verified)  {
                o.status = OrderStatusTranslator.friendly(os[0].Status);
                o.expectedDate = os[0].Expected_Date__c;
            }
            outs.add(o);
        }
        return outs;
    }
}
```

| Best practice | Why |
| --- | --- |
| Rich description on method and variables | Reasoning engine uses them to pick action & fill inputs |
| Validate and verify identity inside the action | Never rely on prompt instructions alone for security |
| Return small, structured outputs | Less token use, fewer hallucinations |
| Enforce USER_MODE / sharing | Agent runs as a user (e.g. Agentforce Service Agent user) — grant least privilege |
| Idempotent, safe actions; confirm before destructive steps | "Cancel order" should require explicit confirmation topic instruction + server checks |
| Log action calls | Audit & improve agent |

# 3. Prompt Builder & Prompt Templates

| Template type | Use |
| --- | --- |
| Sales Email | Draft emails grounded in record data |
| Field Generation | Fill a field (e.g. case summary) from an LLM |
| Record Summary | Summaries in record page / agent |
| Flex | Any inputs (up to several objects), used from Flow/Apex/agents |
| Knowledge Answers / Retriever-based | RAG over Data Cloud search index |

Grounding merge fields: {!$Input:Case.Subject}, related lists, Flow or Apex grounding (@InvocableMethod with CapabilityType for prompt templates) to fetch complex data.

Invoke from Apex via ConnectApi Einstein LLM / prompt template generation APIs; from Flow as an action.

Model selection: Salesforce-default models or BYO LLM (Einstein Studio – Azure OpenAI, Bedrock, Vertex).

# 4. Einstein Trust Layer

| Control | What it does |
| --- | --- |
| Secure data retrieval & dynamic grounding | Only data user can access via permissions |
| Data masking | PII masked before sending to LLM, de-masked on response |
| Zero data retention | LLM providers don't store or train on prompts |
| Prompt defence | System policies against prompt injection & jailbreaking |
| Toxicity scoring | Flags harmful output |
| Audit trail & feedback | Stored in Data Cloud for monitoring |

# 5. Data Cloud in One Page

Ingest data streams (CRM, S3, Snowflake zero-copy, web/mobile SDK) → Data Lake Objects → map to Data Model Objects (standard model).

Identity resolution → Unified Individual profiles.

Calculated insights, segments, activations.

Vector database / search index for unstructured data (PDF manuals, transcripts) → RAG for agents.

Data actions / Data Cloud-triggered flows to act on changes.

Your S3 experience maps directly to Data Cloud S3 connectors.

# 6. Einstein (Predictive) Features to Recognise

| Feature | One line |
| --- | --- |
| Einstein Next Best Action | Strategy (Flow) recommends actions/offers to agents or customers (used in enterprise Service Cloud deployments) |
| Einstein Case Classification / Routing | Predict case fields & route |
| Einstein Article Recommendations | Suggest Knowledge articles |
| Einstein Reply Recommendations / Service Replies | Suggested responses |
| Einstein Discovery / Model Builder | Predictive models, BYO models |
| Einstein Search / Search Answers | Natural-language search on Knowledge |

# 7. Agent Testing & Rollout

Define success metrics: deflection rate, containment, CSAT, handle time, escalation accuracy.

Build test sets of utterances per topic (happy path, edge cases, adversarial/prompt injection, off-topic) in Testing Center; assert expected topic, action and response content.

Use Plan Tracer in Agent Builder to debug topic/action selection.

Pilot on internal users / limited channel; human escalation via Omni-Channel.

Monitor conversations & feedback; iterate topic descriptions and instructions (versioned).

Govern: data access review, permission set for agent user, legal/brand review of responses.

> **🎯 In Practice:** Enterprise OMS: "Led adoption of generative and agentic AI, defining secure usage guidelines and a prompt library, and ran Agentforce proof-of-concepts". Reference POC blueprint: e.g. Order Status & Appointment Rescheduling agent — topics (Order Status, Reschedule Installation, Escalate), Apex actions (verify customer, get status, get slots via RTAS integration), Flow action (reschedule), instructions (verify identity first, never reveal payment details), tested with 50+ utterances in Testing Center, escalation to Omni-Channel queue.

# 8. AI-Assisted Development (Claude Code, ChatGPT, Agentforce for Developers)

| Use case | How AI helps | Guardrail |
| --- | --- | --- |
| Integration scripting | Generate wrapper classes from JSON/OpenAPI, mapper code, mock responses | Review for security (no secrets), limits, null handling |
| Debugging | Explain debug logs, stack traces, CPU hotspots | Don't paste customer PII/production data |
| Test classes | Generate data factories, negative & bulk tests | Ensure real asserts, not coverage padding |
| Documentation | Technical design docs, README, release notes from PR diffs | Human review for accuracy |
| Refactoring | Suggest SOLID refactors, extract selectors/services | Run full test suite; small PRs |
| Code review | First-pass PMD-like review, edge cases | Final decision by reviewer |
| Metadata/Flow understanding | Summarise complex flows and dependencies | Verify against org |

Agentforce for Developers (VS Code): Apex/LWC code generation and test generation inside the Salesforce extensions, grounded in org context.

Claude Code / agentic tools: terminal agents that read the repo, run sf CLI commands, run tests, iterate — define project instructions (coding standards, naming, forbidden patterns) in a project memory file.

Salesforce DX MCP Server: exposes org/metadata operations to AI assistants via Model Context Protocol — mention if asked about agentic dev tooling (still evolving).

> **🎯 In Practice:** "AI-assisted development across 11+ documented use cases… cutting average task time by ~71% (43+ engineering hours saved)". Key governance & measurement dimensions: how measured (baseline estimate vs actual per task in a tracker), which use cases (integration mappers, mock classes, log debugging, design docs), secure usage guidelines (no client data/credentials in prompts, approved tools only, human review, disclosure in PR), and prompt library (role + context + constraints + output format templates for Apex tests, LWC components, API wrappers).

# 9. Prompt Library Template (for your team)

ROLE: You are a senior Salesforce developer following our standards (trigger framework, Selector/Service layers, WITH USER_MODE for user-facing queries, no SOQL/DML in loops, Named Credentials for callouts). CONTEXT: <paste class skeleton / JSON sample / error log with PII removed> TASK: Generate an Apex wrapper + mapper for the payload, and a test class with HttpCalloutMock covering 200, 400, 500 and timeout scenarios. CONSTRAINTS: API version 64.0; bulk-safe; meaningful Assert messages; no hard-coded Ids; max 150 lines per class. OUTPUT: Code blocks only, then a 5-line list of assumptions.
