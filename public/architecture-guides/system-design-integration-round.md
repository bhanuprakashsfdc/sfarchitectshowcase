# Salesforce System Design & Integration Round — Prep Guide

A 60-minute Salesforce design round is not a distributed-systems whiteboard. It tests whether you can turn a vague business requirement into a platform design that survives real volume, real failures and real security review — and whether you name the trade-offs while doing it.

## What this round actually is

## It is not a distributed-systems interview

A Salesforce design round looks superficially like a generic system design interview but scores differently. You are not being asked to shard a database or design a load balancer. You are being asked: given this business requirement and this platform's constraints, what do you build, and why not the other options? Published guidance on these rounds is consistent on the point that matters: interviewers look for whether you can balance scale, performance and compliance, and note that mentioning retry logic, idempotency and monitoring signals maturity (System Design Handbook). Those three words — retry, idempotency, monitoring — are close to a scoring rubric. Hiring-side write-ups describe the failure mode bluntly: teams run a technically sound loop, then call back six months later because the developer builds solutions that work at 50 records and fall apart at 5,000, and observe that integration questions are where senior and junior developers separate quickly (KORE1). That gap is what this round exists to find.

## How 60 minutes typically breaks down

```mermaid
flowchart LR
    A[0-5 min<br/>Problem<br/>statement] --> B[5-12 min<br/>YOUR
```

clarifying<br/>questions] B --> C[12-30 min<br/>High-level design<br/>boxes and arrows] C --> D[30-48 min<br/>Low-level design<br/>one or two deep dives] D --> E[48-55 min<br/>Failure modes,<br/>scale, trade-offs] E --> F[55-60 min<br/>Your questions] The two most commonly mismanaged blocks are the second and the fourth. Candidates skip clarifying questions and start drawing, so they design the wrong system confidently. And they stay high-level when the interviewer wants to see one thing in real depth.

## What is being scored

Notice what is not there: memorised limit numbers, syntax, certification trivia. You will be asked about governor limits, but as a design constraint, not a recall test.

## The five archetypes

Almost every Salesforce design question is one of these, or a composite:

1. Sync two systems — ERP, billing, a data warehouse. Tests pattern selection, volume handling, idempotency.
2. Handle high-volume inbound — an external system pushing millions of records. Tests Bulk API, async processing, LDV.
3. Expose Salesforce data or process — a partner or mobile app calling in. Tests API design, auth, rate limiting.
4. Design an internal capability at scale — case routing, approvals, pricing. Tests data model, automation architecture, sharing.
5. Fix a broken system — "this org times out daily, redesign it." Tests diagnosis before solution. The fifth is handled worst, because the instinct is to propose a target architecture rather than ask what is actually failing. Signal What it looks like Weight Requirements discipline You ask about volume, latency, failure tolerance and ownership before designing
## Very high

Platform fit You choose the Salesforce-native mechanism, not a generic one Very high Scale reasoning You do the arithmetic and design to the number Very high Failure handling Retry, idempotency, dead letters, reconciliation Very high Trade-off articulation "I'd do X because Y, though it costs Z" High Standard over custom You reach for platform capability before Apex High Security awareness Sharing, FLS, least-privilege integration users Medium Observability Logging, correlation Ids, alerting Medium Drawing clarity Legible, labelled boxes and arrows Low but visible

## The one sentence to open with

Whatever the question, your first move is the same: "Before I design anything — can I ask about volume, latency tolerance, and what happens if this fails? Those three usually determine the shape of the answer." That sentence alone puts you in the top half of candidates, because it signals that the design follows the constraints rather than the other way round.

## The method

One repeatable sequence. Run it on every question and you will never freeze.

```mermaid
flowchart TD
    A[1. CLARIFY<br/>volume, latency, failure,<br/>ownership, direction] -->
```

## B[2. RESTATE<br/>say the requirement back<br/>with the numbers in it]

B --> C[3. HLD<br/>systems, direction of flow,<br/>pattern per flow] C --> D[4. DATA MODEL<br/>objects, keys, relationships] D --> E[5. LLD<br/>one flow in depth:<br/>classes, error handling] E --> F[6. FAILURE<br/>what breaks, retry,<br/>idempotency, reconciliation] F --> G[7. SCALE<br/>do the arithmetic,<br/>name the ceiling] G --> H[8. TRADE-OFFS<br/>what you rejected<br/>and why] Step 1 — Clarify (5–7 minutes, non-negotiable) The questions that change the design. Ask the first four always; the rest as relevant.

## Question Why it changes the design

What volume? Per day, and at peak? Decides sync vs async, REST vs Bulk, Queueable vs Batch What latency is acceptable? Seconds, minutes, overnight? Decides real-time vs event-driven vs batch What happens if a record fails? Retry, skip, alert, block?

## Decides error architecture and whether

idempotency is mandatory Which system is the source of truth? Decides direction, conflict resolution, and who wins on divergence Is it one-way or bidirectional? Bidirectional needs conflict rules — most candidates forget to ask

Write the answers down visibly. On a whiteboard or shared doc, a short constraints block. It anchors the whole discussion and lets you say later "given the 2-hour latency budget we agreed, I'd…".

## Step 2 — Restate with numbers

"So: roughly 2 million order records a night from the ERP, Salesforce is not the source of truth for orders, a failed record must not block the others, and the business tolerates the data being up to four hours stale. Let me design to that." Thirty seconds, and it demonstrates you were listening rather than pattern-matching.

## Step 3 — High-level design

Draw three things and nothing else at this stage:

1. The boxes — Salesforce, the external systems, middleware if any.
2. The arrows — direction of each flow, labelled with what moves.
3. The pattern per arrow — named ("batch data sync", "remote call-in", "fire and forget"). Keep it to five or six boxes. A cluttered HLD reads as unclear thinking. Say the pattern names out loud. Salesforce publishes a canonical set of integration patterns with a selection matrix, and using that vocabulary signals you have read the architecture guidance rather than improvised.
## Step 4 — Data model

Even in an integration question, sketch the objects. Specifically: Question Why it changes the design Does a user wait for the result? Only this justifies Continuation or synchronous callout Does the external system have a bulk endpoint?

## Decides whether you batch the payload or

shrink the scope Does it rate-limit? Often the real constraint, not your volume Is the data needed in Salesforce, or just visible? External Objects vs replication How many consumers need this signal? One → callout. Several → events

Which objects are involved, standard or custom. The external key on each — this is the idempotency foundation and you should name it unprompted. Relationships: master-detail vs lookup, and why. Any staging object if the design needs one.

## Step 5 — Low-level design

The interviewer will usually pick the flow they want deep. If they do not, offer: "Shall I take the inbound flow down to class level, or would the outbound one be more useful?" At this level you name: the entry point, the classes and their responsibilities, the async mechanism, the error handling, the logging. Actual code only if asked — but be ready to write a method signature or a handler skeleton.

## Step 6 — Failure modes

Raise this yourself. Do not wait to be asked. Walk the flow and ask what breaks: Step 7 — Do the arithmetic out loud This is the single highest-value habit in the round.

## Failure Your answer

External system down Circuit breaker, queue and retry with backoff One record invalid Partial success, error object, do not block the batch Callout times out Ambiguous — idempotency key or reconciliation, never blind retry Duplicate delivery External-Id upsert makes it a no-op Governor limit hit Volume branching, async offload, proactive limit checks Silent failure Finalizer + Platform Event logging that survives rollback Data diverges over time Scheduled reconciliation job

"2 million records at 200 per batched callout is 10,000 requests. At their 100-per- minute ceiling that is 100 minutes — it fits a nightly window, but with almost no headroom. So I'd want either a bulk endpoint on their side or an agreed higher limit before committing to this." That paragraph does more for you than any diagram.

## Step 8 — Name what you rejected

Close each major decision with the alternative and why not: "I chose Platform Events over a direct callout because three systems need this signal and adding a fourth should cost nothing. The trade is eventual consistency and harder end-to-end tracing, which is why I'd thread a correlation Id through every hop." If you get stuck Two recovery moves, both legitimate:

1. Go back to constraints. "Let me re-check one thing — is the ERP able to accept a bulk payload, or one record per call? That changes which of two designs I'd pick."
2. Narrate the fork. "There are two reasonable approaches here. A is simpler but couples us to their availability; B decouples but adds eventual consistency. Given what you said about latency tolerance, I'd take B — but let me know if the business would actually prefer A." Silence is the only genuinely bad option. Thinking out loud is what is being assessed.
## HLD toolkit: the integration patterns

Salesforce publishes a canonical set of integration patterns with a selection matrix. Learn the names — using them is the fastest way to sound like someone who has designed this before rather than improvised it. The six patterns Pattern Direction Timing Use when Remote Process Invocation — Request and Reply SF → external Synchronous Salesforce needs the answer now; small volume

The official guidance notes that Request and Reply suits small-volume, real-time activity because of timeout and payload ceilings, and warns against using it for batch work with the payload in the message. That caveat is worth quoting — it shows you have read the source.

## The selection decision tree

```mermaid
flowchart TD
    A[An integration need] --> B{Direction?}
    B -->|Salesforce calls out| C{Does a user<br/>wait for it?}
    C -->|Yes| D[Request and Reply<br/>Continuation if slow]
    C -->|No| E{How many<br/>consumers?}
    E -->|One| F[Fire and Forget<br/>Queueable + callout]
    E -->|Several| G[Platform Events<br/>or CDC]
    B -->|Something calls in| H{Volume?}
    H -->|Millions, scheduled| I[Bulk API 2.0<br/>Batch Data Sync]
    H -->|Dependent records| J[Composite Graph]
    H -->|Custom logic needed| K[Apex REST<br/>Remote Call-In]
    H -->|Standard CRUD| L[REST API]
    B -->|Read without storing| M[External Objects<br/>Data Virtualisation]
```

## The quick-answer table

Memorise this. It answers most of the pattern questions directly. Pattern Direction Timing Use when Remote Process Invocation — Fire and Forget SF → external Asynchronous Salesforce triggers work and does not wait Batch Data Synchronisation Either Scheduled Bulk movement, latency tolerated Remote Call-In External → SF Sync or async An external system creates or updates in Salesforce UI Update Based on Data Changes SF → UI Near real-time A screen must refresh when data changes elsewhere Data Virtualisation SF ↔ external On demand Data must stay in the remote system, never copied

## Middleware: when to say yes

Expect "would you use MuleSoft here?" Do not answer reflexively either way. Middleware earns its place when: several systems integrate with each other (not just with Salesforce) and point-to-point would become N×N; transformation is complex; you need orchestration across systems; protocol mediation is required; or the organisation already has an API-led practice with System/Process/Experience layers. It does not when: there is one integration with one system; the team has no middleware capability; or it is being added because it sounds architectural. Say plainly that middleware moves complexity rather than removing it, and adds a component to operate and pay for.

## Three framings that raise your score

Coupling. A direct callout couples Salesforce to that system's availability and contract. An event decouples — Salesforce publishes and moves on, and a fourth consumer costs nothing. The trade is ordering and traceability.

## Situation Answer

ERP pushes 2M orders nightly Bulk API 2.0, upsert on External Id ERP pushes one order + line items atomically Composite Graph Mobile app needs a bespoke endpoint with rules Apex REST, versioned URL SF must notify one ERP when an Opportunity closes Queueable + callout via Named Credential Three systems need Account changes Change Data Capture A business event several teams react to Platform Event User clicks and waits for a pricing quote Continuation Admin calls an API from Flow External Services or Flow HTTP callout Read ERP data, never store it External Objects (OData) External system pushes events into SF Pub/Sub API publishing a Platform Event Legacy middleware speaks only SOAP SOAP API, or Apex webservice  for custom logic

Consistency. Synchronous gives immediate consistency and immediate failure. Async gives eventual consistency and deferred failure. The business decides which is acceptable, not the developer — and that conversation should happen before any code. Failure cost. Design the retry strategy around what a duplicate costs. A duplicate status sync is harmless; a duplicate payment is not. That one question determines whether you retry aggressively, retry with idempotency keys, or stop and alert on ambiguity.

## Limits to size against

The 120-second aggregate callout budget is the one that shapes batch design, and quoting it in context is a strong signal.

## LLD toolkit: what "low level" means here

When the interviewer says "take me deeper", these are the seven things they want. Cover them in roughly this order. Limit Value Callouts per transaction 100 Total callout time per transaction 120 s Max timeout per callout 120 s Callout payload 6 MB sync, 12 MB async Composite subrequests 25; Composite Graph 500 Daily API requests Edition and licence dependent Platform Event delivery Allocation per 24h, edition dependent Concurrent long-running requests Org-level cap — why Continuation exists

1. The data model, with keys
## Order__c

External_Id__c      Text(50), External Id, Unique   ← idempotency foundation Account__c          Lookup(Account) Status__c           Picklist Sync_Status__c      Picklist: Pending / Synced / Failed / Unknown Last_Sync_At__c     DateTime Order_Line__c External_Id__c      Text(50), External Id, Unique Order__c            Master-Detail(Order__c)   ← rollups needed, shares parent's sharing Integration_Log__c Correlation_Id__c   Text(50), External Id System_Name__c, Severity__c, Message__c, Stack_Trace__c, Record_Ids__c (Long Text), Limits_Snapshot__c, Retry_Count__c Dead_Letter__c Correlation_Id__c, Payload__c (Long Text), Failure_Reason__c, Attempts__c, Status__c: Awaiting Review / Reprocessed / Abandoned The External Id on every integrated object is the detail to state unprompted. It is what makes upsert idempotent and it is indexed, so it is also the right filter for integration queries. Master-detail vs lookup — say why: master-detail gives roll-up summaries and inherited sharing but the child cannot be reparented freely and has no independent sharing. If both matter, it is a lookup plus a trigger-maintained rollup, with a reconciliation job.

2. The class layering
```mermaid
flowchart TD
    E1[Trigger] --> S[Service layer<br/>business transaction]
    E2[Apex REST endpoint] --> S
    E3[Invocable from Flow] --> S
    E4[Scheduled job] --> S
    S --> SEL[Selector<br/>all SOQL]
    S --> ASY[Queueable / Batch<br/>async execution]
    ASY --> GW[Gateway<br/>one per external system]
    GW --> CFG[Custom Metadata<br/>endpoint, timeout, retries]
    ASY --> FIN[Finalizer<br/>retry, dead letter, log]
```

The principle to state: business logic must not know how it was invoked. A rule that only works via a trigger breaks the first time Bulk API writes.

3. The gateway contract The single most valuable thing to describe:
```apex
// Exception taxonomy — classify at the boundary, once
public virtual class IntegrationException extends Exception {}
public class RetryableException extends IntegrationException {}   // 5xx
public class RateLimitedException extends RetryableException {}   // 429
public class PermanentException extends IntegrationException {}   // 4xx
public class AmbiguousOutcomeException extends IntegrationException {} //
```

timeout Retrying a 400 five hundred times overnight is a real production pathology, and classifying at the boundary is what prevents it.

4. Async choice and sizing
```apex
// Branch on volume — the answer to "what if you don't know the volume?"
Integer volume = [SELECT COUNT() FROM Order_Line__c WHERE Order__c IN
:parentIds];
if (volume > 50000)      Database.executeBatch(new OrderLineBatch(parentIds),
200);
else if (volume > 5000)  System.enqueueJob(new
```

OrderLineQueueable(parentIds)); else                     OrderLineService.processNow(parentIds); HTTP Class Action 2xx — Success 400, 422 Permanent Dead letter + alert; never retry 401, 403 Permanent Credential/scope problem; alert immediately 409 Depends Conflict often means it already succeeded 429 RateLimited Retry after the header's delay 5xx Retryable Exponential backoff Timeout Ambiguous Idempotency key, or reconcile — not blind retry

Put scope and timeout in Custom Metadata, not literals — exactly the values you will want to change in production without a deployment.

5. Idempotency Three mechanisms, and you should name all three:
```apex
// 1. Idempotency key on the request — CONSTANT across retries of one logical
```

operation req.setHeader('X-Idempotency-Key', orderId + '-' + operation + '-' + attemptGroupId);

```apex
// 2. Deterministic external key on the Salesforce side
Database.upsert(records, Order__c.External_Id__c, false);
// 3. State check before acting
if (order.Sync_Status__c == 'Synced') return;
```

A key regenerated per attempt defeats the whole purpose — a subtle bug worth calling out. Per-record work Batch scope Simple field update 200 Heavy calculation 50–100 One callout per record 1–10 Triggers firing on the update 50–100

6. Error handling that survives rollback
```apex
public void execute(FinalizerContext ctx) {
    if (ctx.getResult() == ParentJobResult.SUCCESS) { Logger.flush(); return;
}
    Exception e = ctx.getException();
    if (e instanceof PermanentException || attempt >= maxRetries) {
        DeadLetterService.record(recordIds, e, attempt);
        NotificationService.alertOps('Sync failed permanently',
e.getMessage());
    } else {
        Integer delay = (Integer) Math.min(Math.pow(2, attempt), 10);  //
2,4,8,10,10
        System.enqueueJob(nextAttempt(), delay);
    }
    Logger.flush();
}
```

Why a Finalizer and not try/catch: LimitException  is uncatchable, and any log DML inside execute  rolls back with the transaction. A Finalizer runs in a new transaction after the job completes, whatever the outcome. Platform Events published with immediate behaviour also survive rollback. Saying this unprompted is a strong differentiator.

7. Observability
```apex
// Generate once at the entry point, thread through every hop
String correlationId = Logger.correlationId();
System.enqueueJob(new IntegrationJob(system, op, ids, 1, correlationId));
```

req.setHeader('X-Correlation-Id', correlationId);       // send it to THEM too new Order_Synced__e(Correlation_Id__c = correlationId, ...); Level What you have Can you answer "what happened to order X at 3am?" 0 System.debug No — expired 1 AsyncApexJob  monitoring Only that a job failed 2 Custom log object Yes, if the transaction committed 3 Logs via Platform Events Yes, even on rollback 4 Correlation Ids end to end Yes, across every hop

Sending the correlation Id to the remote system is the detail that makes cross-company debugging possible: you quote one Id and their support finds the same request.

## The LLD checklist to run mentally

## Worked scenario 1: ERP order sync at volume

"Our ERP is the system of record for orders. Sales needs to see order and fulfilment status in Salesforce. Design it." The most common opener. Deliberately vague — the vagueness is the first test. The clarifying exchange (do not skip this) Level What you have Can you answer "what happened to order X at 3am?" 5 Alerting, dead letters, reconciliation Yes — and it was already fixed External Id on every integrated object Entry point filters to changed records only One async job per transaction, not per record Gateway owns the protocol; business code never builds an HttpRequest Exceptions classified retryable / permanent / ambiguous Bounded retry with exponential backoff Dead letter with a reprocessing action Logging that survives rollback Correlation Id threaded and sent outbound Config in Custom Metadata, including a bypass switch Reconciliation job for what retry never noticed USER_MODE  on anything user-facing; system mode documented where deliberate You ask Assume they answer How many orders per day, and at peak? ~2 million records nightly, 5× at quarter end How fresh does it need to be in Salesforce? Within a few hours is fine for most; status changes within minutes would be better

Restate: "So: ERP owns orders, ~2M records nightly with 5× quarter-end spikes, hours of staleness acceptable for the bulk but minutes preferred for status changes, one-way now with a possible write-back later, and per-record failures must be isolated and visible. Two different latency requirements suggests two different flows — let me design both." That last observation is the inflection point of the whole answer. Most candidates design one flow. The good answer is two.

## High-level design

```mermaid
flowchart LR
    subgraph ERP[ERP - system of record]
        E1[Nightly extract]
        E2[Status change events]
    end
    subgraph MW[Middleware - optional]
        M1[Transform + route]
    end
    subgraph SF[Salesforce]
        B[Bulk API 2.0<br/>upsert on External Id]
        R[Apex REST<br/>Remote Call-In]
        O[(Order__c<br/>Order_Line__c)]
        Q[Staging + async<br/>processing]
        L[(Integration_Log__c<br/>Dead_Letter__c)]
    end
    E1 -->|CSV, 2M rows| M1 --> B --> O
    E2 -->|per-event REST| R --> Q --> O
```

B -.failures.-> L Q -.failures.-> L Two flows, two patterns: You ask Assume they answer Is it one-way, or does Salesforce ever write back?

## One-way for now; sales may cancel an order

later What happens if one record fails? Must not block the rest; someone needs to know Does the ERP have a bulk endpoint, or can it push? It can produce a nightly file and it can call APIs Do you need order history in Salesforce, or just current status?

## Current status, plus 12 months of history

Say why you did not pick the alternatives: "I rejected REST API per record for the nightly load — 2 million individual calls would exhaust the daily API allocation and take far too long. I rejected doing everything through the nightly batch because status changes would then be up to 24 hours stale, which the business said they did not want. And I rejected External Objects because sales needs orders in reports and list views, which virtualised data handles badly." Data model Order__c ERP_Order_Id__c     Text(50), External Id, Unique    ← the upsert key Account__c          Lookup(Account)                  ← NOT master-detail: orders outlive account changes and need independent sharing Status__c           Picklist Total_Amount__c     Currency Last_Sync_At__c     DateTime Sync_Status__c      Picklist: Synced / Failed / Unknown Order_Line__c ERP_Line_Id__c      Text(50), External Id, Unique Order__c            Master-Detail(Order__c)          ← rollups + lifecycle bound to parent Quantity__c, Unit_Price__c The Account lookup rather than master-detail is a decision worth defending out loud, and the reasoning (independent sharing, reparenting, lifecycle) is exactly the kind of thing that separates a considered model from a drawn one. Flow Pattern Mechanism Why Nightly bulk Batch Data Synchronisation Bulk API 2.0, upsert on External Id 2M records, latency tolerated, no per-record API cost Status changes Remote Call-In Apex REST accepting a list Minutes-fresh, low volume, needs validation

Matching orders to Accounts: the ERP sends its own customer id, so Account.ERP_Customer_Id__c  must also be an External Id. Orders whose customer does not yet exist go to an error queue rather than creating orphan Accounts — name that explicitly, because unmatched-parent handling is a classic gap.

## Low-level: the nightly flow

1. ERP drops a CSV (or middleware pulls it)
2. Create Bulk API 2.0 job: operation=upsert, externalIdFieldName=ERP_Order_Id__c
3. Upload CSV, sorted by Account to reduce row-lock contention
4. PATCH state=UploadComplete
5. Poll job status
6. GET failedResults  ← the step most people forget
7. Load failures into Integration_Error__c for review Things to say while describing this: Upsert on External Id makes the whole load idempotent — a rerun after a partial failure is safe, which is what lets you retry a failed night without deduplication logic. Sort by Account before upload to reduce UNABLE_TO_LOCK_ROW  from many orders sharing a parent. Triggers still fire, in chunks of 200 — so any Order automation must be bulk-safe, and this is where an org with a badly written trigger discovers it. Always retrieve failedResults . A Bulk job can complete with thousands of silent row failures. Consider serial mode if lock contention persists, accepting the throughput cost.
## Low-level: the status-change flow

```apex
@RestResource(urlMapping='/v1/order-status/*')
global with sharing class OrderStatusRestService {
    @HttpPost
    global static ResponseDto updateStatus(List<StatusUpdate> updates) {
        if (updates == null || updates.isEmpty()) {
            RestContext.response.statusCode = 400;
            return ResponseDto.error('No updates supplied');
        }
        if (updates.size() > 200) {
            RestContext.response.statusCode = 413;
            return ResponseDto.error('Maximum 200 updates per request');
        }

List<Order__c> toUpsert = new List<Order__c>();
        for (StatusUpdate u : updates) {
            toUpsert.add(new Order__c(
                ERP_Order_Id__c = u.erpOrderId,       // external Id drives
the upsert
                Status__c       = u.status,
                Last_Sync_At__c = System.now()
            ));
        }
        // Partial success — one bad row must not reject the other 199
        List<Database.UpsertResult> results =
            Database.upsert(toUpsert, Order__c.ERP_Order_Id__c, false);
        return ResponseDto.fromResults(updates, results);   // per-record
outcome back
    }
    global class StatusUpdate {
        global String erpOrderId;
        global String status;
    }
}
```

The design points to narrate: Accepts a list, always. A single-record endpoint forces the ERP into a loop and burns both sides' capacity. Caps the payload at 200 and returns 413 rather than failing with a governor limit and a useless 500. Partial success with per-record results, so the ERP knows exactly which rows to resend. Upsert on External Id, so a resend is a no-op rather than a duplicate.

## Failure modes — raise these yourself

## Failure Design response

Nightly file missing or truncated Row-count validation before the load; alert rather than partial-load silently Order references an unknown Account Error queue, not an orphan Account; a daily report to data stewards

That last row is the one to volunteer. Retry handles transient failure; reconciliation handles the failures nobody noticed.

## Scale arithmetic — say it out loud

"2 million records nightly at Bulk API 2.0 throughput is comfortably within a maintenance window — the constraint is not the API, it is the triggers. At 200 records per chunk that is 10,000 trigger executions, so any Order automation has to be genuinely bulk-safe or the load will fail partway. Quarter end at 5× means 10 million, which is where I would want to confirm the window is long enough and consider staging the load across the night. Storage is worth checking too: 2 million orders a night is not 2 million new orders, but 12 months of history at this volume is a real data- volume conversation, and above a few million rows I would be looking at archiving closed orders to a Big Object." The follow-ups you will get "What if they want it real-time instead of nightly?" Then the nightly batch becomes a reconciliation safety net rather than the primary path, and the status endpoint carries everything. The constraint moves to their push rate and your API allocation — do the arithmetic before agreeing. "What if Salesforce needs to write back — an order cancellation?" Now it is bidirectional, which introduces conflict resolution. Ask who wins if both sides change the same order in the same window. Usually the ERP does, being the system of record, which means Salesforce writes are requests rather than facts: Salesforce publishes a Failure Design response 3% of rows fail validation failedResults  into an error object; the other 97% land Bulk job hits lock contention Sort by Account; fall back to serial mode ERP calls the status endpoint twice Upsert makes it idempotent ERP is down and cannot push status Nightly batch catches up — the two flows are each other's safety net Salesforce rejects everything (bad deploy) ERP's own retry plus your alerting; dead letter after N attempts Data quietly diverges Scheduled reconciliation comparing counts and checksums per day

cancellation request, the ERP accepts or rejects, and the ERP's answer flows back through the normal sync. Modelling a write-back as a request rather than a direct update is the sophisticated answer. "Would you use middleware?" For two flows with one system, probably not — it adds a component to operate for little gain. It becomes right when the ERP also integrates with billing and the warehouse, and point-to-point starts multiplying.

## Worked scenario 2: real-time fan-out to multiple systems

"When an Opportunity is Closed Won, finance needs to raise an invoice, provisioning needs to create the account, and the data warehouse needs the record. Design it." This is the event-driven question. The trap is designing three callouts.

## Clarifying

The fourth and fifth answers decide the architecture. "More consumers will be added" plus "must not lose events" is the definition of an event-driven problem.

## You ask Assume

How many closed-won per day? ~500, spiking to 5,000 at quarter end How fast must each system react? Finance within minutes; provisioning within an hour; warehouse daily Do they all need it, or does one block another?

## Independent — none blocks another

Will more consumers be added? Almost certainly — marketing wants it next quarter What if provisioning is down? It must catch up, not lose the event Can any of them reject? Finance can reject if the Account has no billing details

## High-level design

```mermaid
flowchart LR
    T[Opportunity trigger<br/>filter: transitioned<br/>to Closed Won] -->
```

P[EventBus.publish<br/>Opportunity_Won__e<br/>Publish After Commit] P --> BUS[(Platform Event bus)] BUS --> S1[Finance subscriber] BUS --> S2[Provisioning subscriber] BUS --> S3[Warehouse<br/>external, Pub/Sub API] S1 --> G1[Finance gateway<br/>Queueable + callout] S2 --> G2[Provisioning gateway<br/>Queueable + callout] G1 -.failure.-> DL[(Dead_Letter__c)] G2 -.failure.-> DL Why Platform Events rather than three callouts: "Three direct callouts from one trigger couples the Opportunity save to three systems' availability, and adding marketing next quarter means editing that code again. With an event, the publisher does not know or care who is listening — a fourth consumer is a new subscriber and zero changes to existing code. The trade is eventual consistency and harder end-to-end tracing, which is why I would thread a correlation Id through every subscriber." Why Platform Events rather than CDC: CDC fires on any Opportunity change and consumers must filter. This is a specific business event with a payload I control. CDC would be right if the requirement were "replicate all Opportunity changes to the warehouse".

## Publish side

```apex
public with sharing class OpportunityWonPublisher {
    public static void publishWon(List<Opportunity> newList, Map<Id,
Opportunity> oldMap) {
        List<Opportunity_Won__e> events = new List<Opportunity_Won__e>();
        String correlationId = Logger.correlationId();
        for (Opportunity o : newList) {
            Opportunity old = oldMap?.get(o.Id);
            // TRANSITION, not state — or a later edit republishes
            Boolean justWon = o.StageName == 'Closed Won'
                              && (old == null || old.StageName != 'Closed
Won');
            if (!justWon) continue;

events.add(new Opportunity_Won__e(
                Opportunity_Id__c = o.Id,
                Account_Id__c     = o.AccountId,
                Amount__c         = o.Amount,
                Close_Date__c     = o.CloseDate,
                Correlation_Id__c = correlationId
            ));
        }
        if (events.isEmpty()) return;
        List<Database.SaveResult> results = EventBus.publish(events);
        for (Integer i = 0; i < results.size(); i++) {
            if (!results[i].isSuccess()) {
                Logger.error('Publish failed for ' +
events[i].Opportunity_Id__c,
                             results[i].getErrors()[0].getMessage());
            }
        }
    }
}
```

Three points to narrate:

1. Filter on the transition, not the state. StageName == 'Closed Won'  alone republishes on every subsequent edit.
2. Publish After Commit, not Immediately — an "Opportunity Won" event must not fire for a save that rolled back. Immediate behaviour is right for audit logs, where you want the record even when the transaction failed.
3. Check the publish results. EventBus.publish  can fail per event and most code ignores the return.
## Subscribe side

```apex
trigger OpportunityWonFinanceTrigger on Opportunity_Won__e (after insert) {
    Set<Id> oppIds = new Set<Id>();
    for (Opportunity_Won__e e : Trigger.new) {
        Logger.adopt(e.Correlation_Id__c);            // keep the trace
intact
        oppIds.add(e.Opportunity_Id__c);
    }
    try {
        // One job for the whole batch, not one per event
        System.enqueueJob(new InvoiceCreationJob(oppIds,
Logger.correlationId()));
    } catch (Exception ex) {
        EventBus.TriggerContext.currentContext()
                .setResumeCheckpoint(Trigger.new[0].ReplayId);
        Logger.error('Finance subscriber failed', ex);
    }
}
```

Details worth stating: Event triggers run asynchronously, in their own transaction, as the Automated Process user by default — which changes what sharing and field access apply. A real gotcha. Batched up to 2,000 events per execution, so the subscriber must be bulk-safe. setResumeCheckpoint  resumes from a specific replay Id rather than losing or reprocessing the batch. Very few candidates know it exists. One job per batch, never one per event — a quarter-end spike would otherwise eat the async allocation.

## Failure and recovery

## Failure Response

Finance system down Queueable retries with backoff; dead letter after N Subscriber throws Platform retries the batch; setResumeCheckpoint  for targeted resume Consumer offline past retention Replay by Id on reconnect; beyond retention, reconciliation

That last row matters: distinguish a technical failure from a business rejection. Retrying a rejection forever is a common design error.

## Replay and retention

subscribe('/event/Opportunity_Won__e', -1, cb);    // new events only subscribe('/event/Opportunity_Won__e', -2, cb);    // everything retained subscribe('/event/Opportunity_Won__e', 1234, cb);  // from a specific replay Id The external warehouse consumer stores its last processed ReplayId  durably and resumes after an outage. Retention is finite — high-volume events are typically retained around 72 hours — so a consumer down longer than that needs reconciliation, not replay. Naming the retention limit unprompted is a strong signal.

## Scale arithmetic

"500 events a day is trivial. Quarter end at 5,000 is still small for the bus, but three subscribers each enqueueing per event would be 15,000 async executions — fine against the daily allocation, but worth checking. The real constraint is downstream: if finance handles 10 invoices a minute, 5,000 in a burst takes 8 hours. So I would want their throughput, and if it is low, pace the consumer rather than firing everything at once." The follow-ups "What if order matters — invoice before provisioning?" Then events are the wrong primitive for that pair, because delivery order across subscribers is not guaranteed. Either chain them (provisioning subscribes to an Invoice_Created__e  that finance publishes) or orchestrate with a Queueable chain. Say plainly that strict ordering trades away the decoupling — that honesty scores better than claiming events give you ordering. Failure Response Event published but Opportunity rolled back Impossible — Publish After Commit Duplicate delivery Idempotent consumer: deterministic external key on the Invoice Finance rejects (no billing details) Not a failure — a business outcome. Write it back and notify the owner

"How do you trace one opportunity across all three systems?" Correlation Id generated at publish, carried on the event, adopted by every subscriber, sent in the header of every outbound callout. One query on the log object reconstructs the journey. This answer separates people who have operated event-driven systems from people who have read about them. "What if the warehouse wants history too, not just new events?" Events are for going forward. Backfill is a separate one-off — a Batch job or Bulk API extract. Conflating the two, and trying to replay a year of events, is a design error worth naming.

## Eight more scenarios

Each with the clarifying questions, the design shape, and the trap.

3. "Design a case routing engine for 50,000 cases a day" Ask: how many routing rules, and who maintains them? How fast must routing happen? What happens when no rule matches? Do rules change often? Any SLA or escalation? Design: Omni-Channel for the actual routing and agent capacity — reach for the standard product first, which is exactly the "leverage standard capabilities before customisation" signal. Custom Metadata for rule configuration so business users change rules without deployment. Apex only for matching logic the declarative tools cannot express. A catch-all queue for unmatched cases, with a daily report rather than silent loss. Scale: 50,000/day is ~35/minute average but bursts matter — a marketing email lands 5,000 cases in ten minutes. Routing must be async so a burst does not block case creation. The trap: designing a custom routing engine in Apex when Omni-Channel exists. If you build custom, justify it explicitly — otherwise you have failed the "standard before custom" test the JD phrasing cares about.
4. "An external system needs to query Salesforce for 5 million records daily" Ask: do they need all 5M or just changes? What do they do with it? Do they need it in real time? Can they accept a push instead of pulling? Design: Almost always the answer is "they do not need 5 million." Push changes rather than letting them pull everything: CDC to a Pub/Sub consumer, or a nightly Bulk API extract filtered on SystemModstamp > lastRun . If they genuinely need a full snapshot, Bulk API 2.0 query jobs with PK chunking.

The trap: accepting the requirement as stated. Challenging a requirement that would burn the API allocation is the correct senior behaviour, and interviewers plant this deliberately.

5. "Salesforce must show live inventory from a warehouse system" Ask: how many SKUs? How often does inventory change? Do users need it in reports and list views, or just on a record page? What is the warehouse system's latency and availability? Design: Two options with a clear trade-off. External Objects (Data Virtualisation) — always fresh, no storage, no sync job; but no triggers, no roll-ups, limited reporting, and every page load depends on their latency. Replication — fast, reportable, works offline; but stale between syncs and needs a sync mechanism. For a record-page display with a live requirement, External Objects. For reporting and list views, replicate. A third option worth naming: a Continuation from an LWC for a single record view — no storage, no External Object setup, and the user waits two seconds. Right when it is one field on one page. The trap: picking one without naming what it costs.
6. "Migrate 20 million records from a legacy CRM into Salesforce" Ask: what is the cutover window? Can it be phased or is it big-bang? What data quality is the source in? Do you need history or just open records? Is there a rollback requirement? Design, as a sequence:
```mermaid
flowchart LR
    A[1. Profile<br/>the source data] --> B[2. Map + define<br/>External Ids]
    B --> C[3. Deactivate<br/>automation]
    C --> D[4. Load in<br/>dependency order]
    D --> E[5. Validate<br/>counts + checksums]
    E --> F[6. Reactivate<br/>automation]
    F --> G[7. Delta load<br/>for the cutover gap]
```

Specifics: Bulk API 2.0 with upsert on External Id so reruns are safe; load parents before children; deactivate triggers, workflow, validation rules and sharing recalculation during the load, then reactivate and run a catch-up job; sort by parent to avoid lock contention; defer sharing recalculation if available; and plan a delta load for records that changed during the migration window. The trap: forgetting that triggers fire during a Bulk load and will either fail or silently corrupt. The second trap is no rollback plan — the answer is that you do not roll back 20M records, you design the load to be rerunnable and validate before cutting over.

7. "Design an approval system spanning Salesforce and an external finance system" Ask: who approves what, and in which system? Can approval happen entirely in Salesforce or must finance approve in their tool? What if the external system is down? How long can an approval sit pending? Design: Salesforce Approval Process for the internal chain. At the point where finance must approve, publish an event or make a Fire-and-Forget callout creating a request in their system, and park the Salesforce record in a "Pending External Approval" state. Their decision comes back via a Remote Call-In that resumes or rejects the Salesforce approval. The subtlety to raise: approval processes lock the record, so automation cannot update it while pending. You need the "Unlock Record" action, or a design where the external decision arrives on a related record rather than the locked one. The trap: designing a synchronous callout inside the approval step. It cannot work — callouts are illegal in that transaction — and the timeout would be unbounded anyway.
8. "This org times out daily. Redesign it." Ask, and do not design yet: what exactly times out — a page, a batch, an integration? When did it start? What changed? How many automations are on the object? What is the data volume? Approach, in order:
1. Instrument. Debug logs on failing transactions; Limits  telemetry sampled into a log object.
2. Inventory. How many triggers, Flows, Process Builders on the object — usually the answer is "more than anyone knew".
3. Characterisation tests capturing current behaviour, including behaviour that looks wrong.
4. Smallest stabilising change — usually consolidating duplicate SOQL or moving one rollup async.
5. Then propose the architecture, object by object. The trap: opening with "I'd implement a trigger framework." This question tests sequencing and risk management, not your framework knowledge. Candidates who jump to the solution fail it.
9. "Design multi-org data sharing — three Salesforce orgs need shared customer data" Ask: why three orgs? Which is authoritative for a customer? Do they need to write, or only read? What latency? Is a merge onto one org on the table? Design: Options in order of increasing weight. Salesforce Connect cross-org adapter for read-only virtual access. Platform Events or CDC with a hub-and-spoke topology for near-real-time replication. Middleware as the hub if transformation differs per org. A shared master-data system if none of the three should own the customer. Raise: hub-and-spoke over point-to-point, because three orgs point-to-point is six flows and a fourth org makes twelve. And ask whether consolidating orgs is genuinely off the table — sometimes the right architectural answer is fewer orgs, and naming it shows you are thinking about the problem rather than the ticket.
10. "A partner portal where 10,000 partners each see only their own data" Ask: how many users per partner? Do partner managers need to see their whole company's records? Which licence type is budgeted? Any guest/public content? Design: Partner Community licences (they have roles, unlike Customer Community). External OWD Private on every object. The partner role hierarchy created under each partner account gives managers visibility of their team's records with no sharing rules at all — that mechanism is the thing most candidates do not know exists. Apex derives the partner's Account from UserInfo  server-side, never from a client-supplied Id. Scale: 10,000 partners × several users each is significant licence cost — flag it, because at that volume the licence model is an architectural decision, not a procurement detail. The trap: proposing Customer Community licences (which have no roles, so manager visibility needs sharing sets and cannot express hierarchy), or accepting an Account Id from the browser.
## Cross-cutting concerns

These apply to every scenario. Raising them unprompted is where marginal points come from — most candidates design the happy path and stop.

## Large data volumes

The three skews, and the fix for each:

Selectivity, since it will come up: a query on an object above ~200,000 records needs an indexed, selective filter or it throws. Indexed by default: Id , Name , OwnerId , CreatedDate , SystemModstamp , RecordTypeId , lookups. Custom fields need External Id, Unique, or a Support-created index. What defeats an index: leading wildcards, !=  and NOT IN , null checks on unindexed fields, and functions applied to the field. An index works on the raw field value. The LDV toolkit to name: custom indexes (request from Support), skinny tables (Support- created, you cannot make them), archiving to Big Objects, and Divisions for very large orgs. Security Skew Threshold Symptom Fix Ownership One user owns >10,000 records Role changes take hours Put the integration user outside the role hierarchy Account data One Account has >10,000 children Lock contention on updates Distribute where the business allows; avoid touching the parent on every child write Lookup Many records point at one lookup value Lock contention Same; or denormalise Concern What to say Integration user Dedicated user, minimal profile, Modify All  only where genuinely needed and documented Authentication JWT Bearer or Client Credentials for unattended; never Username-Password Credentials Named Credential + External Credential; no URLs or secrets in code Certificate expiry Calendar the rotation — JWT integrations fail silently at 2am two years later Inbound endpoints Validate input, cap payload size, authorise beyond authentication Apex controllers WITH USER_MODE ; an @AuraEnabled  method is a

```apex
public API
```

The framing: Apex runs in system context by default. In automation that is usually correct, but it must be a decision you can defend in a security review, not an accident.

## Governor limits as a design constraint

What async does not raise: query rows and DML statements. And the framing that matters more than the numbers: limits are per transaction, shared by everything in it — your service can fail because a Flow consumed 95 queries first. LimitException  is uncatchable, so you design not to reach them and check proactively where you must branch.

## Monitoring and operations

What you monitor, and how you would know something is wrong: AsyncApexJob  for failed jobs, with a scheduled health check alerting above a threshold. A custom log object written via Platform Events so entries survive rollback. Correlation Ids threaded through every hop and sent outbound. Dead letters with an admin-usable reprocessing action.

## Concern What to say

Connected Apps One per trust boundary, least-privilege scopes — not full Sharing External OWD Private as the starting posture PII Shield encryption if required; note that encrypted fields are not filterable Limit Sync Async SOQL queries 100 200 Query rows 50,000 50,000 DML statements 150 150 CPU time 10,000 ms 60,000 ms Heap 6 MB 12 MB Callouts 100 100 Callout time total 120 s 120 s

Sampled Limits  telemetry, alerting at ~60% of any limit — the leading indicator most orgs lack. A reconciliation job catching what retry never noticed. If asked "how would you improve our integration reliability?", the observability ladder is the answer: name where they sit and what the next rung costs.

## Testing and deployment

Bulk tests with 200+ records, because chunking bugs only appear there. Negative-path tests: 500, 400, 429 with Retry-After , timeout, malformed body. System.runAs  with a real community or integration user — an admin-context test proves nothing about sharing. Mock every callout; no real HTTP in the suite. Coverage is a deployment gate, not a quality measure — assertions are the quality measure. Sharing sets and some Experience Cloud config are not deployable; a documented post-deployment checklist plus a validation script is the honest answer.

## Cost

Worth mentioning once, because few candidates do and it signals commercial awareness: API call allocation is finite and edition-dependent; a chatty integration can exhaust it. Platform Event delivery has a daily allocation. Data storage costs money; 12 months of 2M records/night is a real storage conversation. Licence type is an architectural decision at community scale, not a procurement detail. Middleware is a licence plus an operational burden.

## The "standard before custom" check

Before proposing Apex for anything, run through: is there a standard feature (Omni- Channel, Approval Processes, roll-up summaries, Salesforce Connect)? Can a Flow do it, owned by an admin? Can configuration do it? Only then, Apex. This matters disproportionately because it is explicitly what hiring managers say they are testing — balancing declarative tools against custom code for maintainability and long- term scalability. Proposing Apex for something a before-save Flow handles is a mark against you even when the Apex is good.

Closing the round, and the cheat sheet Red flags to avoid Phrases that land "Before I design — what volume, what latency, and what happens if it fails?" "Let me do the arithmetic on that." "I'd choose X over Y because Z, though it costs us W." "That's ambiguous rather than failed — I can't know whether it went through." "Is there a standard capability for this before I write Apex?" "I'd want a correlation Id threaded through every hop." "Retry handles transient failure; reconciliation handles what retry never noticed." "This is a business decision, not a technical one — who should own that call?" Questions to ask them (last 5 minutes) These signal seniority more than anything you say about yourself: What does the current integration landscape look like — how many external systems? Is there an existing framework for integrations, or is each one built bespoke? What is the biggest data-volume object, and roughly how many records?

## Behaviour Why it costs you

## Designing before clarifying You solve the wrong problem, confidently

Never mentioning volume The core signal this round exists to test Only the happy path Failure handling is half the rubric Proposing Apex reflexively Fails the standard-before-custom test Blind retry on a timeout The single most exposing mistake in integration Claiming a design has no downsides Nothing is free; saying so reads as inexperience Accepting an impossible requirement "Real-time at that volume against that API" needs challenging Naming tools instead of reasoning "MuleSoft" is not a design Going silent when stuck Thinking out loud is what is being assessed Overrunning on the HLD You never reach the depth they wanted to see

How do you currently find out when an integration silently fails? Is there an architect above this role, or does this role own the architecture? What's the split between declarative and custom code today, and are you happy with it? The fourth one is the best question on the list. The answer tells you a great deal about the engineering maturity you would be joining, and asking it demonstrates you think about operations rather than only delivery.

## One-page cheat sheet

The method: Clarify → Restate → HLD → Data model → LLD → Failure → Scale → Trade-offs Always ask: volume · latency · failure tolerance · source of truth Pattern picks: Failure classification: 4xx permanent · 5xx retryable · 429 rate-limited · timeout ambiguous Always mention: External Id for idempotency · bounded retry with backoff · dead letter · correlation Id · reconciliation job · config-driven bypass Async picks: <5k Queueable · 5k–50k Queueable or Batch · >50k Batch · scope 200 default, 1–10 with callouts Skews: ownership >10k owned · account data >10k children · lookup concentration Limits that shape design: 120s total callout time · 50k query rows (async does not raise it) · 100 callouts · LimitException  uncatchable Need Answer Millions, scheduled Bulk API 2.0, upsert on External Id Dependent records atomically Composite Graph Custom logic inbound Apex REST, list-based, versioned One consumer outbound Queueable + callout, Named Credential Several consumers Platform Events Any data change replicated CDC User waits on a callout Continuation Read without storing External Objects

## The last thing to remember

The interviewer is deciding whether they would be comfortable handing you a workstream and a customer. Technical correctness is necessary but not sufficient — they are also listening for whether you ask before assuming, whether you name what you do not know, and whether you can disagree with a requirement without being difficult about it. If you get something wrong and they push back, do not immediately fold. Defend it once with your reasoning, then acknowledge the trade-off or change your mind with a reason. That exchange is often the actual test.

## Sources

Integration Patterns and Practices — Salesforce Architects, the canonical pattern set and selection matrix Salesforce System Design Interview: The Complete Guide — round structure and what is scored Salesforce Developer Interview Questions 2026 — KORE1, hiring-side view of where candidates fail Architecting Salesforce Integrations — Interview Questions — scenario-style integration questions Salesforce Integration Interview Questions — common scenario patterns Verify any specific limit figure against current Salesforce documentation before quoting it as exact — they change between releases.
