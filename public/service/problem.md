# Service Cloud — Omnichannel, SLA & Field Service Architecture Workbook

> Principal/Technical Architect blueprint for Enterprise Service Cloud: Unified Omni-Channel routing (`PendingServiceRouting`), Messaging for In-App and Web (MIAW), Entitlements & Milestones, Service Cloud Voice, and Field Service scheduling optimization with mobile offline sync.

---

## Architectural Premise

Modern contact centers and field organizations fail when channels, routing engines, and SLA clocks operate as disconnected silos:

1. **Unified Routing Spine:** Cases, MIAW asynchronous messaging sessions (`MessagingSession`), and Service Cloud Voice calls (`VoiceCall`) must converge on **Omni-Channel** (`PendingServiceRouting` + `Omni-Channel Flow`) rather than legacy Assignment Rules or brittle queue polling.
2. **Asynchronous Messaging Paradigm (MIAW):** Unlike legacy Live Agent Chat (which drops state on browser disconnect), **Messaging for In-App and Web** persists long-lived conversations (`Conversation`, `MessagingSession`, `MessagingEndUser`), enabling Agentforce AI deflection and seamless human handoff.
3. **Geospatial & Offline Field Execution:** **Salesforce Field Service (SFS)** separates long-term capacity planning from real-time **Enhanced Scheduling and Optimization (ESO)** while keeping mobile technicians productive offline via **Briefcase Builder** and Lightning Web Components (LWCs).

> 💡 **Principal Architect Rule:** Replace hard-coded Case Assignment Rules with **Omni-Channel Flows** coupled to **Skills-Based Routing**. Only Omni-Channel Flows support dynamic VIP lookup, SLA priority boosting, Agentforce escalation context, and unified capacity across Voice, Messaging, and Case queues.

> ⚠️ **Migration Warning:** Legacy **Salesforce Chat (Live Agent)** is scheduled for retirement in favor of **MIAW**. Do not build new web chat deployments on Live Agent—architect directly on MIAW with Enhanced Omni-Channel and `ConversationContextVariable` handoffs.

---

## Workbook Chapters

| Chapter | File | Focus Areas |
| --- | --- | --- |
| **01** | [01-omnichannel-routing-and-miaw.md](./01-omnichannel-routing-and-miaw.md) | Enhanced Omni-Channel (`PendingServiceRouting`, `AgentWork`), Queue vs Skills-Based vs External Routing, MIAW architecture & JWT customer verification |
| **02** | [02-entitlements-slas-and-service-voice.md](./02-entitlements-slas-and-service-voice.md) | `EntitlementProcess`, `CaseMilestone` business-hours clocks, Auto-Complete Apex triggers, Service Cloud Voice (`BYOT` vs Amazon Connect) & real-time transcription |
| **03** | [03-field-service-scheduling-and-offline.md](./03-field-service-scheduling-and-offline.md) | SFS object model (`WorkOrder`, `ServiceAppointment`, `ServiceTerritory`, `OperatingHours`), ESO Scheduling Policies, Work Rules, Service Objectives, Mobile Offline Briefcase |

---

## Target Contact Center & Field Benchmark

| Metric | Enterprise Target |
| --- | --- |
| **Concurrent Contact Center Agents** | 4,000 agents across Voice, MIAW, and Email-to-Case |
| **Inbound Case & Messaging Volume** | 1.5M monthly interactions (35% Agentforce AI containment) |
| **Voice Screen-Pop & Transcript Latency** | `< 800ms` p95 from telephony connect |
| **Field Technicians** | 6,000 mobile technicians operating in zero-connectivity basements/plants |
