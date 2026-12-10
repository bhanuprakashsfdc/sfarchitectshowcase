# R09: Flows, Automation Strategy & Apex–Flow Patterns

> Flow types, bulkification and limits, Flow vs Apex decision framework, invocable Apex, fault handling, orchestration, and migration from legacy automation.

> **How to use this guide:** Your OMS work is Flow-heavy (standard OMS runs on Flows) and you migrated 20+ Process Builders — expect "why Flow here, Apex there?" questions.

---

# 1. Flow Types

| Type | Trigger | Use |
| --- | --- | --- |
| Record-Triggered — Before Save (Fast Field Updates) | Create/update of record | Update fields on the same record; ~10x faster than after-save; no DML elements needed |
| Record-Triggered — After Save (Actions & Related Records) | Create/update/delete | Related record DML, actions, emails, subflows, callouts (async path) |
| Scheduled paths (in record-triggered) | Time relative to record field / trigger time | "3 days after Invoice Due Date"; async path for callouts |
| Schedule-Triggered | Daily/weekly/once | Batch-like processing of filtered records |
| Platform Event–Triggered | PE message received | Event subscriber without Apex |
| Screen Flow | User launches (button, action, LWC, Experience site) | Guided UIs, wizards |
| Autolaunched (no trigger) | Apex, REST, other flows, Agentforce actions | Reusable logic, subflows |
| Orchestration (Flow Orchestrator) | Record/event/autolaunch | Multi-user, multi-stage processes with interactive steps |
| Segment/Data Cloud–triggered, Automation Event | Data Cloud or events | Newer automations |

# 2. Flow vs Apex — Decision Framework

| Prefer Flow when… | Prefer Apex when… |
| --- | --- |
| Simple field updates, notifications, approvals | Complex logic, heavy loops, recursion, algorithms |
| Admins/BAs will own and change rules | Very high volume (bulk loads, millions of rows) |
| Standard OMS/Industry flows already provided | Precise transaction control, savepoints, partial success handling |
| Guided UI (Screen Flow) | Complex callout handling, retries, parsing large payloads |
| Moderate volume, few elements | Reusable framework code with unit tests & mocking |
| Quick delivery, low tech debt | Performance-critical paths (CPU limits shared with triggers) |

> **💡 Remember:** Senior answer: "Same save order, same limits — Flow isn't free. Choose by ownership, complexity and volume, and don't mix Flow and trigger logic on the same object for the same event without a documented order (Flow Trigger Explorer + trigger framework)." Salesforce's own guidance: before-save Flow for same-record updates; after-save Flow for simple related-record work; Apex for complex/high-volume.

> **🎯 In Practice:** Enterprise OMS OMS: "standard OMS capabilities, Flows, Apex and event-driven patterns, reducing custom code footprint ~30%". Explain: used standard OMS flows (order summary creation, routing, ensure funds) and extended with invocable Apex only for gaps (custom sourcing rules, tax/fraud callouts, complex payment splits). Less custom code = easier upgrades each release.

# 3. Flow Limits & Bulkification

| Limit / behaviour | Detail |
| --- | --- |
| Governor limits | Shared with Apex in the same transaction (SOQL 100, DML 150, CPU 10s) |
| Executed elements | 2,000 per flow interview (legacy limit removed in newer API versions but loops still cost CPU) |
| Bulkification | Record-triggered flows are auto-bulkified across interviews for Get/Create/Update elements — but NOT inside loops |
| Rule #1 | No Get/Create/Update/Delete inside a Loop — collect into a collection variable, then one DML after loop |
| Transform element | Map collections without loops |
| Entry criteria | Use "Only when record is updated to meet condition" ($Record__Prior) to avoid reprocessing |
| Recursion | After-save flow updating its own record re-triggers save order; guard with conditions |
| Async path | Runs after commit in a separate transaction — use for callouts & non-critical work |
| Pause/Wait elements | Consume "paused interview" limits; scheduled paths preferred |

# 4. Invocable Apex (Apex actions for Flow & Agentforce)

```apex
public with sharing class SourcingAction  {
    public class Request  {
        @InvocableVariable(label='Order Summary Id' required=true) public Id orderSummaryId;
        @InvocableVariable(label='Preferred Location') public String preferredLocation;
    }
    public class Result  {
        @InvocableVariable public Id fulfillmentOrderId;
        @InvocableVariable public Boolean success;
        @InvocableVariable public String message;
    }
    @InvocableMethod(label='Source & Create Fulfillment Orders' category='OMS' callout=true) public static List<Result> run(List<Request> requests)  {
        // ONE call with ALL interviews' requests
        List<Result> results = new List<Result>();
        Map<Id, Request> byOrder = new Map<Id, Request>();
        for (Request r : requests) byOrder.put(r.orderSummaryId, r);
        Map<Id, SourcingService.Outcome> outcomes = SourcingService.source(byOrder.keySet());
        // bulk
        for (Request r : requests)  {
            // results MUST align 1:1 with requests, same order SourcingService.Outcome o = outcomes.get(r.orderSummaryId); Result res = new Result(); res.success = o?.success ?? false; res.fulfillmentOrderId = o?.foId; res.message = o?.message; results.add(res); } return results; } }
```

| Rule | Detail |
| --- | --- |
| One @InvocableMethod per class | Static, public/global, List input & List output |
| Input/Output | Primitives, sObjects, lists, or classes with @InvocableVariable; Apex-defined types also usable as Flow variables |
| Bulk | Flow batches interviews into one call → never assume list size 1 |
| callout=true | Tells Flow the action makes callouts (so it can run in right context) |
| Errors | Throw exception → Flow fault path; or return success=false for graceful handling |
| Agentforce | Same invocable methods become agent actions; label/description quality directly affects agent reasoning |

## Calling Flow from Apex

```apex
Map<String, Object> inputs = new Map<String, Object>{ 'recordId' => caseId, 'reason' => 'Escalated' };
Flow.Interview fl = Flow.Interview.createInterview('Case_Escalation_Subflow', inputs);
// dynamic by API name fl.start();
String outcome = (String) fl.getVariableValue('outcome');
// Static: Flow.Interview.Case_Escalation_Subflow f = new Flow.Interview.Case_Escalation_Subflow(inputs);
```

# 5. Fault Handling in Flow

Add Fault connectors on every DML, action and callout element.

Route faults to a reusable Log Error subflow (creates Error_Log__c or publishes Log__e with $Flow.FaultMessage, flow name, record Id).

Decide: rethrow to user (Screen flow shows message) vs. continue.

Set "Process Automation Settings → Send Flow error emails to" a support distribution list.

For record-triggered flows, use Custom Error element to show field-level errors like addError() (rolls back).

Use Flow Trigger Explorer to review order and Debug with rollback to test.

# 6. Flow Orchestration & Approvals

Orchestrator: Stages → Steps (background autolaunched flows or interactive screen flows assigned to users/queues) → Work Guide component on record page.

Great for multi-department processes (property tax verification → assessor review → supervisor approval).

Flow Approval Processes (newer, orchestration-based approvals) are replacing classic Approval Processes for complex routing; classic approvals still widely used — know Approval.ProcessSubmitRequest in Apex.

Approval.ProcessSubmitRequest req = new Approval.ProcessSubmitRequest(); req.setObjectId(assessment.Id); req.setProcessDefinitionNameOrId('Assessment_Change_Approval'); req.setComments('Value change > 10%'); Approval.ProcessResult result = Approval.process(req);

# 7. Migrating Legacy Automation

| Step | Detail |
| --- | --- |
| Inventory | List Workflow Rules, Process Builders, triggers per object (Setup, or Metadata API / Optimizer report) |
| Tool | Migrate to Flow tool (Setup) converts Workflow Rules and many Process Builders |
| Consolidate | One before-save + one/two after-save flows per object with decision branches (or trigger-ordered flows) instead of 1:1 conversion |
| Test | Regression test save paths, including bulk data loads |
| Deploy | Activate new flows and deactivate old in same release; keep rollback plan |
| Result | Fewer save-order re-runs → better performance (your ~25% page load improvement) |

> **🎯 In Practice:** Enterprise Energy Program: "Migrated 20+ legacy Process Builders and Workflows to Flow, cutting page load time ~25%". Why faster: Process Builders ran as after-save automation that often updated the same record (extra save cycle + re-running triggers); converting same-record updates to before-save flows removed extra DML and trigger re-execution.

# 8. Automation Governance

| Guideline | Why |
| --- | --- |
| One automation tool per object per event (or documented order) | Predictable save order |
| Naming: Object_Timing_Purpose e.g. OrderSummary_AfterSave_Notify | Discoverable |
| Descriptions on every element | Maintainability, and Agentforce reads action descriptions |
| Bypass custom permission checked in entry criteria | Data migrations |
| Version control flows (metadata) and review in PRs | Treat as code |
| Flow tests (Flow Test feature) for record-triggered flows | Regression safety |
| Monitor with Flow interview logs / error logs | Operability |
