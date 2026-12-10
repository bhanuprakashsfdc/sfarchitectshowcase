# Salesforce Integrations — Selection, Patterns and Practice

Integration design is mostly a selection problem. Pick the wrong mechanism and no amount of good code rescues it; pick the right one and most of the complexity disappears. This guide starts with selection, then goes deep on each option.

## The selection guide

## The five questions that decide everything

1. Which direction? Salesforce calling out, or something calling in?
2. Synchronous or asynchronous? Does the caller wait for a result?
3. What volume? One record, a hundred, or millions?
4. One consumer or many? Point-to-point, or does everyone need the signal?
5. How bad is a failure? Recoverable by retry, or financially irreversible? Most bad integrations come from answering question 2 wrong — making something synchronous that should have been event-driven, or the reverse.
## The decision tree

```mermaid
flowchart TD
    A[Integration need] --> B{Direction}
    B -->|Inbound| C{Volume}
    C -->|Millions, batch| D[Bulk API 2.0]
    C -->|Several related records| E[Composite / Composite Graph]
    C -->|Standard CRUD| F[REST API]
    C -->|Custom logic needed| G[Apex REST]
    C -->|Legacy middleware| H[SOAP API]
    B -->|Outbound| I{Caller waits?}
    I -->|Yes, user on screen| J[Continuation]
    I -->|No| K{Who needs to know?}
    K -->|One system| L[Queueable + HTTP callout]
    K -->|Many, or decoupled| M[Platform Event]
    K -->|Any data change| N[Change Data Capture]
    B -->|Virtual / no copy| O[External Objects + OData]
```

Inbound comparison Outbound comparison

**Mechanism Volume Sync Custom**

logic Use when REST API Low– medium Yes No Standard CRUD from any client SOAP API Low– medium Yes No Legacy middleware, strict WSDL contracts Apex REST Low– medium Yes Yes Bespoke endpoint, validation, orchestration Apex SOAP Low Yes Yes Legacy caller needing custom logic Composite Medium Yes No Several dependent records in one transaction Composite Graph Medium Yes No Up to 500 subrequests with dependency ordering Bulk API 2.0 Millions No No Nightly loads, migrations GraphQL API Low– medium Yes No Flexible reads, one endpoint for many consumers Pub/Sub API High No Via triggers External system publishing events in

**Mechanism Trigger-**

safe Retry control Consumers Use when HTTP callout from Queueable Via handoff Full One The default for outbound HTTP callout from Batch Via handoff Full One Bulk outbound at volume Continuation No Limited One User waiting on a screen Platform Event Yes (publish) Replay Many Decoupled fan-out

## When to use what — the quick answers

**Mechanism Trigger-**

safe Retry control Consumers Use when Change Data Capture Automatic Replay Many "Tell me when any record changes" Outbound Messaging Declarative Platform- managed 24h One Legacy; rarely the right choice now External Services Via Flow Limited One Low-code callout from Flow Situation Answer ERP needs to create Orders in Salesforce nightly, 2M records Bulk API 2.0 ERP needs to create one Order with its Line Items atomically Composite Graph Mobile app needs a bespoke endpoint with business rules Apex REST Salesforce must notify an ERP when an Opportunity closes Queueable + callout, or Platform Event if several consumers Three systems all need to know about Account changes Change Data Capture A user clicks a button and waits for a pricing quote Continuation Admin needs to call an external API from a Flow External Services Read ERP data without storing it in Salesforce External Objects (OData) An external system wants to push events into Salesforce Pub/Sub API publishing Platform Events Legacy system only speaks SOAP and needs custom logic Apex SOAP web service

## The three framings that make you sound senior

1. Coupling. A direct callout couples Salesforce to that system's availability and contract. An event decouples: Salesforce publishes and moves on, and adding a second consumer costs nothing. The trade is ordering and traceability.
2. Consistency. Synchronous integration gives you immediate consistency and immediate failure. Async gives you eventual consistency and deferred failure. The business decides which is acceptable — not the developer — and that conversation should happen before any code.
3. Failure cost. Design the retry strategy around what a duplicate costs. A duplicate status sync is harmless; a duplicate payment is not. That single question determines whether you retry aggressively, retry with idempotency keys, or stop and alert on ambiguity.
## Governor and platform limits to size against

The 120-second aggregate callout budget is the one that shapes batch design: it is why a batch making one callout per record needs a tiny scope, and why batching the payload into a single request is almost always better.

## Inbound integrations

## Standard REST API

No code required — the platform exposes every object. Limit Value Callouts per transaction 100 Total callout time per transaction 120 seconds Max timeout per callout 120 seconds Callout request/response size 6 MB sync, 12 MB async Daily API request allocation Edition and licence dependent Composite subrequests 25 (Composite), 500 (Composite Graph) Bulk API 2.0 daily records Very high, but batched per job Platform Event delivery Allocation per 24 hours, varies by edition

## GET  /services/data/v62.0/sobjects/Account/0011234567890AB

## POST /services/data/v62.0/sobjects/Account

## PATCH /services/data/v62.0/sobjects/Account/0011234567890AB

DELETE /services/data/v62.0/sobjects/Account/0011234567890AB GET /services/data/v62.0/query? q=SELECT+Id,Name+FROM+Account+WHERE+Industry='Tech' # Upsert by External Id — idempotent, and the single most useful endpoint PATCH /services/data/v62.0/sobjects/Order__c/External_Id__c/ORD-12345 The External Id upsert is the workhorse of integration: the same call repeated creates once and updates thereafter, which makes the caller's retry logic safe without any coordination.

## Apex REST — when you need logic

```apex
@RestResource(urlMapping='/orders/*')
global with sharing class OrderRestService {
    @HttpGet
    global static OrderDto getOrder() {
        RestRequest req = RestContext.request;
        String externalId =
req.requestURI.substring(req.requestURI.lastIndexOf('/') + 1);
        List<Order> orders = [
            SELECT Id, OrderNumber, Status, TotalAmount, Account.Name
            FROM Order WHERE External_Id__c = :externalId
            WITH USER_MODE LIMIT 1
        ];
        if (orders.isEmpty()) {
            RestContext.response.statusCode = 404;
            return null;
        }
        return new OrderDto(orders[0]);
    }
    @HttpPost
    global static ResponseDto createOrders(List<OrderRequest> orders) {
        // Bulk-safe by design: accept a list, never one record
        ResponseDto response = new ResponseDto();
        try {

response.results = OrderIntakeService.process(orders);
            RestContext.response.statusCode = 201;
        } catch (ValidationException e) {
            RestContext.response.statusCode = 400;
            response.error = e.getMessage();
        } catch (Exception e) {
            RestContext.response.statusCode = 500;
            response.error = 'Internal error. Reference: ' +
Logger.correlationId();
            Logger.error('Order intake failed', e);
        }
        return response;
    }
    global class OrderRequest {
        global String externalId;
        global String accountExternalId;
        global Decimal amount;
        global List<LineRequest> lines;
    }
}
```

The annotations: @HttpGet , @HttpPost , @HttpPut , @HttpPatch , @HttpDelete  — one method each per class. The class must be global , methods global static . Design rules for an Apex REST endpoint: Accept a list, always. A single-record endpoint forces the caller into a loop and burns their API allocation. Return per-record results with an index or external Id, so the caller knows exactly which rows failed. Map exceptions to proper HTTP status codes — a 200 with an error in the body is hostile to the caller. Never leak stack traces; return a correlation Id the caller can quote in a support ticket. Version the URL ( /api/v1/orders ) because changing a published contract breaks consumers.

## Composite API

Several operations in one HTTP request, with results referencing each other. { "allOrNone": true, "compositeRequest": [ {

"method": "POST", "url": "/services/data/v62.0/sobjects/Account", "referenceId": "NewAccount", "body": { "Name": "Acme Corp", "Industry": "Technology" } }, { "method": "POST", "url": "/services/data/v62.0/sobjects/Contact", "referenceId": "NewContact", "body": { "LastName": "Lovelace", "AccountId": "@{NewAccount.id}" } } ] } @{NewAccount.id}  is the reference mechanism — the child uses an Id that did not exist when the request was built. allOrNone: true  makes the whole thing transactional. Composite Graph is the underused one: each graph succeeds or fails independently, so a bad record in graph 3 does not roll back graphs 1 and 2. That is usually what an integration actually wants. Variant Subrequests Use Composite 25 Dependent operations, mixed methods Composite Graph 500 across up to 500 graphs Large dependent trees, each graph independent Batch ( /composite/batch ) 25 Independent operations, no references sObject Collections 200 records Same operation on many records of one type

Bulk API 2.0 # 1. Create the job POST /services/data/v62.0/jobs/ingest { "object": "Account", "operation": "upsert", "externalIdFieldName": "External_Id__c", "lineEnding": "LF" } # 2. Upload CSV PUT /services/data/v62.0/jobs/ingest/{jobId}/batches # 3. Close it to start processing PATCH /services/data/v62.0/jobs/ingest/{jobId} { "state": "UploadComplete" } # 4. Poll and collect results GET /services/data/v62.0/jobs/ingest/{jobId} GET /services/data/v62.0/jobs/ingest/{jobId}/failedResults GET /services/data/v62.0/jobs/ingest/{jobId}/successfulResults Bulk 2.0 handles batching internally — you do not manage chunks as in Bulk 1.0. Key operational points: Parallel mode is default; serial mode avoids row-lock contention when many records share a parent. Sort by parent Id before upload to reduce lock contention even in parallel mode. Triggers still fire, in chunks of 200 — a trigger not designed for bulk will fail here first. Always retrieve failedResults ; a job can complete with thousands of silent row failures.

## SOAP API

Still present in enterprise middleware. Two flavours: the standard Enterprise/Partner WSDL (strongly/weakly typed), and custom Apex SOAP services.

```apex
global with sharing class OrderSoapService {
    webservice static String submitOrder(String externalId, Decimal amount) {
        // webservice keyword, not @HttpPost
        return OrderIntakeService.submitOne(externalId, amount);
    }
}
```

The webservice  keyword requires global  and only works on static methods of a global class. Prefer REST for anything new — SOAP is a compatibility choice, not a design choice.

## Securing an inbound endpoint

```apex
@HttpPost
global static ResponseDto createOrders(List<OrderRequest> orders) {
    // 1. Validate input shape before touching the database
    if (orders == null || orders.isEmpty()) {
        RestContext.response.statusCode = 400;
        return ResponseDto.error('No orders supplied');
    }
    if (orders.size() > 200) {
        RestContext.response.statusCode = 413;
        return ResponseDto.error('Maximum 200 orders per request');
    }
    // 2. Authorise beyond authentication — being logged in is not being
permitted
    if (!FeatureManagement.checkPermission('Order_Intake_API')) {
        RestContext.response.statusCode = 403;
        return ResponseDto.error('Not authorised');
    }
    // 3. Idempotency — the caller will retry
    return OrderIntakeService.processIdempotent(orders);
}
```

The size cap matters: without it, a caller sends 10,000 records in one request and you hit governor limits with no useful error. Rejecting oversized requests with a 413 is far kinder than a 500.

## Outbound callouts

## Why a trigger cannot call out

A callout would hold an open database transaction while waiting on a remote system. The platform forbids it — CalloutException: You have uncommitted work pending . Every outbound integration from a trigger therefore goes through async.

```mermaid
flowchart LR
    A[Trigger fires] --> B[Filter to records<br/>that actually changed]
    B --> C[System.enqueueJob<br/>ONE job per transaction]
    C --> D[Transaction commits]
    D --> E[Queueable executes<br/>callouts now legal]
    E --> F[Gateway sends HTTP]
    F --> G[Finalizer: log,<br/>retry or dead-letter]
```

```apex
// Trigger handler — filter, then hand off ONCE
protected override void afterUpdate() {
    Set<Id> closedWon = new Set<Id>();
    for (Opportunity o : (List<Opportunity>) Trigger.new) {
        Opportunity old = (Opportunity) Trigger.oldMap.get(o.Id);
        if (o.StageName == 'Closed Won' && old.StageName != 'Closed Won') {
            closedWon.add(o.Id);
        }
    }
    if (!closedWon.isEmpty()) {
        System.enqueueJob(new ErpSyncJob(closedWon, Logger.correlationId()));
    }
}
```

One enqueue per transaction, not per record — a trigger enqueuing per record exhausts the org's daily async allocation.

## The gateway pattern

Every external system gets one class that owns its protocol. Business code never builds an HttpRequest .

```apex
public with sharing virtual class ErpGateway {
    private static final Integer DEFAULT_TIMEOUT = 60000;
    public virtual ErpResponse submitOrders(List<Order> orders) {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:ERP_System/v1/orders');   // Named
Credential
        req.setMethod('POST');
        req.setHeader('Content-Type', 'application/json');
        req.setHeader('Accept', 'application/json');
        req.setHeader('X-Correlation-Id', Logger.correlationId());
        req.setHeader('X-Idempotency-Key', buildIdempotencyKey(orders));
        req.setTimeout(timeoutMillis());
        req.setBody(JSON.serialize(OrderPayloadBuilder.build(orders)));
        HttpResponse res = new Http().send(req);
        return interpret(res);
    }
    private ErpResponse interpret(HttpResponse res) {
        Integer code = res.getStatusCode();
        if (code >= 200 && code < 300) {

return ErpResponse.parse(res.getBody());
        }
        if (code == 429) {
            Integer retryAfter = safeInt(res.getHeader('Retry-After'), 60);
            throw new RateLimitedException('ERP rate limited', retryAfter);
        }
        if (code >= 500) {
            throw new RetryableException('ERP unavailable: ' + code);
        }
        // 4xx other than 429 — the payload is wrong; retrying will never
help
        throw new PermanentException('ERP rejected request: ' + code + ' ' +
res.getBody());
    }
    private Integer timeoutMillis() {
        Integration_Config__mdt cfg =
Integration_Config__mdt.getInstance('ERP_System');
        return (Integer) (cfg?.Timeout_Ms__c ?? DEFAULT_TIMEOUT);
    }
}
```

The retryable/permanent split is the single most valuable idea in outbound integration. Retrying a 400 five times is a common production pathology; classifying at the boundary prevents it, and the retry logic stays simple because the classification already happened.

## Bulk payloads instead of tiny scopes

The 120-second aggregate callout budget per transaction means a batch making one callout per record needs a scope of 1 or 2. Almost always the wrong fix.

```apex
// Wrong — one callout per record, scope must be tiny
public void execute(Database.BatchableContext bc, List<Order> scope) {
    for (Order o : scope) {
        new ErpGateway().submitOne(o);      // 200 callouts, will time out
    }
}
// Right — one callout for the whole scope
public void execute(Database.BatchableContext bc, List<Order> scope) {
    ErpResponse response = new ErpGateway().submitOrders(scope);
    applyResults(scope, response);
}
```

Then map per-record results back:

```apex
private void applyResults(List<Order> scope, ErpResponse response) {
    Map<Id, Order> byId = new Map<Id, Order>(scope);
    List<Order> succeeded = new List<Order>();
    List<Sync_Failure__c> failures = new List<Sync_Failure__c>();
    for (ErpResult r : response.results) {
        Order o = byId.get(r.salesforceId);
        if (o == null) continue;
        if (r.accepted) {
            o.Sync_Status__c = 'Synced';
            o.External_Id__c = r.externalId;
            succeeded.add(o);
        } else {
            failures.add(new Sync_Failure__c(
                Order__c     = o.Id,
                Reason__c    = r.errorMessage?.left(255),
                Retryable__c = r.isTransient
            ));
        }
    }
    if (!succeeded.isEmpty()) Database.update(succeeded, false);
    if (!failures.isEmpty())  Database.insert(failures, false);
}
```

## Timeouts and their consequences

Default callout timeout is 10 seconds; maximum is 120. The trap: a timeout does not mean the request failed — it means you do not know. The remote system may have processed it. try {

```apex
    HttpResponse res = new Http().send(req);
} catch (CalloutException e) {
    if (e.getMessage().contains('Read timed out')) {
        // Ambiguous outcome. NEVER blind-retry a non-idempotent operation
here.
        // Either the request carried an idempotency key, or you must
reconcile.
        ReconciliationService.queueForVerification(orderIds);
        return;
    }
    throw e;
}
```

This is the question that separates senior candidates: "your payment callout times out — do you retry?" The correct answer is that you cannot know whether it succeeded, so either the request carried an idempotency key the remote system honours, or you must query the remote system to check before doing anything.

## Calling out from Flow

Two routes: External Services (declarative, from an OpenAPI spec) or an invocable Apex action wrapping the gateway.

```apex
public with sharing class SendToErpAction {
    @InvocableMethod(
        label='Send Orders To ERP'
        description='Queues an asynchronous sync of the given orders to the
ERP')
    public static void execute(List<Request> requests) {
        Set<Id> orderIds = new Set<Id>();
        for (Request r : requests) orderIds.addAll(r.orderIds);
        if (!orderIds.isEmpty()) {
            System.enqueueJob(new ErpSyncJob(orderIds,
Logger.correlationId()));
        }
    }
    public class Request {
        @InvocableVariable(required=true) public List<Id> orderIds;
    }
}
```

The invocable receives all rows in one call when Flow bulkifies, which is why it enqueues one job rather than one per request.

## Testing callouts

```apex
@IsTest
private class ErpRouterMock implements HttpCalloutMock {
    public HttpResponse respond(HttpRequest req) {
        HttpResponse res = new HttpResponse();
        res.setHeader('Content-Type', 'application/json');
        if (req.getEndpoint().contains('/orders')) {
            res.setStatusCode(200);
            res.setBody('{"results":
[{"salesforceId":"801...","accepted":true}]}');
        } else if (req.getEndpoint().contains('/auth')) {
            res.setStatusCode(200);
            res.setBody('{"access_token":"test-token"}');
        } else {
            res.setStatusCode(404);
        }
        return res;
    }
}
```

The failure paths most suites skip, and each deserves a test: a 500 (retryable), a 400 (permanent), a 429 with Retry-After , a timeout ( throw new CalloutException(...) from the mock), and a malformed body that is HTML rather than JSON.

## Authentication and credentials

## The components and what each owns

```mermaid
flowchart TD
    subgraph OUT[Salesforce calling OUT]
        NC[Named Credential<br/>endpoint + reference] --> EC[External
```

## Credential<br/>protocol + principal]

EC --> PS[Permission Set<br/>grants principal access] end subgraph IN[Something calling IN] CA[Connected App /<br/>External Client App] --> FL[OAuth flow] FL --> TK[Access token] end AP[Auth Provider] -.-> EC AP -.-> SSO[SSO / social login]

## Named Credentials and External Credentials

The modern split separates where from how to authenticate, so several endpoints can share one authenticated principal and credentials rotate in one place.

```apex
// No URL, no token, no header — all of it resolved by the platform
```

req.setEndpoint('callout:ERP_System/v1/orders');

```apex
// Named principal with a specific parameter
```

req.setEndpoint('callout:ERP_System/v1/orders?region=' + region); Setup shape: The permission set step is the one people forget: without it, the callout fails with an unhelpful authentication error even though the Named Credential looks correct.

## Component Direction Owns

Named Credential Outbound The endpoint URL and which credential to use External Credential Outbound Authentication protocol and principal Permission Set Outbound Which users may use that principal Remote Site Setting Outbound Legacy allow-list for raw URLs Connected App Inbound OAuth client registration, scopes, policies External Client App Inbound Newer split of app definition from OAuth settings Auth Provider Both Delegated authentication to an external identity provider Setting Example External Credential name ERP_Auth Authentication Protocol OAuth 2.0 / JWT Bearer Principal type Named Principal (one identity for everyone) or Per User Named Credential ERP_System  → URL https://erp.example.com , uses ERP_Auth Permission Set Grants the running user access to the ERP_Auth principal

Named Principal vs Per User: Named Principal means every user's callout uses the same service identity — right for system integrations. Per User means each user authenticates individually — right when the external system enforces its own per-user permissions, but it requires each user to complete an OAuth flow.

## Remote Site Settings

The legacy allow-list. Still required when you build a raw URL rather than using callout: . Prefer Named Credentials for everything — they handle auth, keep secrets out of code and metadata, and survive environment promotion because the URL is configuration, not a literal.

## OAuth 2.0 flows

For an unattended nightly integration, the answer is JWT Bearer or Client Credentials. Username-Password flow stores a password in configuration, breaks on every password change and MFA enrolment, and is being retired.

## JWT Bearer in detail

The flow asked about most often for unattended integrations:

1. Generate a certificate and upload the public key to the Connected App.
2. Pre-authorise the integration user's profile or permission set on the app.
3. The client signs a JWT asserting "I am this app, acting as this user". Flow User interaction Use Web Server (auth code) Yes A server-side app acting for a user Auth Code + PKCE Yes Mobile and SPA — the current recommendation JWT Bearer No Unattended server-to-server, pre- authorised
## Client Credentials No Pure system-to-system, no user context

Refresh Token No (after first) Extending a session Device Yes, on another device TVs, CLI tools Username-Password No Deprecated — do not use

4. Salesforce validates the signature and returns an access token — no password, no refresh token, no interactive login.
```apex
// Salesforce calling ANOTHER system with JWT — the platform handles this
// when the External Credential is configured for JWT Bearer
```

req.setEndpoint('callout:Partner_API/v1/data');

```apex
// No manual JWT construction needed
```

The operational gotcha worth raising unprompted: certificate expiry. A JWT integration works flawlessly for two years and then fails at 2am on the expiry date. Calendar the rotation and alert on it.

## Connected Apps and External Client Apps

External Client Apps are the newer model, separating the app's definition from its OAuth settings so the two can be managed and packaged independently. For interviews: know the terminology change exists, and that the concepts map across. Scope discipline matters. full  grants everything; a data-sync integration needs api  and refresh_token , nothing more. Over-scoped tokens are a standard security-review finding.

## Auth Providers

For delegated authentication — social login, corporate SSO, or a custom identity provider. Built-in types cover Google, Microsoft, Facebook, LinkedIn, Salesforce, OpenID Connect and SAML; a custom Apex Auth.AuthProviderPluginClass  handles anything non- standard.

## Setting Purpose

OAuth Scopes What the token may do ( api , refresh_token , full ) Callback URL Where the auth code returns IP Relaxation Whether IP restrictions apply to this app Refresh Token Policy Expiry and revocation behaviour Permitted Users Admin-approved only, or all self-authorised Digital Signature The public key for JWT flows

```apex
global class CustomIdpProvider extends Auth.AuthProviderPluginClass {
    global String getCustomMetadataType() { return 'Custom_Idp_Config__mdt';
}
    global PageReference initiate(Map<String,String> config, String
stateToPropagate) { ... }
    global Auth.UserData getUserInfo(Map<String,String> config,
Auth.AuthProviderTokenResponse response) { ... }
}
```

Auth Providers also back Per User External Credentials, which is how each user authenticates individually to an external system. A decision summary Event-driven integration The comparison Need Choose Salesforce calls a system unattended Named Credential + External Credential, JWT or Client Credentials Salesforce calls a system as the logged-in user Named Credential with Per User principal + Auth Provider A server calls Salesforce unattended Connected App + JWT Bearer A mobile app calls Salesforce as a user Connected App + Auth Code with PKCE Users log into Salesforce via corporate IdP SAML or OpenID Connect SSO A raw URL callout with no auth Remote Site Setting — but reconsider the design Platform Events Change Data Capture Outbound Messaging Defined by You, as a custom event object The platform, per object Workflow rule Payload Fields you design Changed fields + header Full record, fixed

## Platform Events

Define the contract as metadata, publish from anywhere, subscribe from anywhere.

```apex
// Publish from Apex
List<Order_Status_Changed__e> events = new List<Order_Status_Changed__e>();
for (Order o : changedOrders) {
    events.add(new Order_Status_Changed__e(
        Order_Id__c       = o.Id,
        Order_Number__c   = o.OrderNumber,
        New_Status__c     = o.Status,
        Previous_Status__c = oldMap.get(o.Id).Status,
        Correlation_Id__c = Logger.correlationId()
    ));
}
List<Database.SaveResult> results = EventBus.publish(events);
for (Integer i = 0; i < results.size(); i++) {
    if (!results[i].isSuccess()) {
        Logger.error('Event publish failed for ' + events[i].Order_Id__c,
                     results[i].getErrors()[0].getMessage());
    }
}
```

Publish behaviour matters: Platform Events Change Data Capture Outbound Messaging Published by Apex, Flow, API, external systems Automatically on DML Automatically on rule Protocol Pub/Sub API, CometD Pub/Sub API, CometD SOAP Retry Replay by Id Replay by Id Platform, 24 hours Consumers Many Many One endpoint Verdict The modern default Great for "any change" sync Legacy Setting Behaviour Publish Immediately Sent even if the transaction rolls back — right for logging and audit

This choice is a genuine design decision. An audit event should survive a rollback; an "Order Shipped" event must not fire for an order that was never saved.

```apex
// Subscribe with an Apex trigger — runs async, in its own transaction
trigger OrderStatusChangedTrigger on Order_Status_Changed__e (after insert) {
    Set<Id> orderIds = new Set<Id>();
    for (Order_Status_Changed__e e : Trigger.new) {
        Logger.adopt(e.Correlation_Id__c);      // keep the trace intact
        orderIds.add(e.Order_Id__c);
    }
    try {
        NotificationService.notifyCustomers(orderIds);
    } catch (Exception ex) {
        // Resume from this event next time rather than losing the batch
        EventBus.TriggerContext.currentContext().setResumeCheckpoint(
            Trigger.new[0].ReplayId
        );
        Logger.error('Order status subscriber failed', ex);
    }
}
```

setResumeCheckpoint  is the mechanism most people do not know: it tells the platform to resume from a specific replay Id rather than re-processing the whole batch or losing it. Things to know about the event trigger: Runs as the Automated Process user by default, which changes what sharing and field access apply. Runs asynchronously, in a separate transaction from the publisher. Batches up to 2,000 events per trigger execution. Retries on failure, with a retry limit; after that the events are lost. ReplayId  and EventUuid  are your idempotency handles.

## Change Data Capture

No publishing code at all — enable it per object and the platform emits an event on every create, update, delete and undelete.

## Setting Behaviour

Publish After Commit Sent only on successful commit — right for business events

```apex
trigger AccountChangeTrigger on AccountChangeEvent (after insert) {
    List<Account_Sync_Queue__c> toSync = new List<Account_Sync_Queue__c>();
    for (AccountChangeEvent evt : Trigger.new) {
        EventBus.ChangeEventHeader header = evt.ChangeEventHeader;
        // Only react to the fields you care about
        Set<String> changed = new Set<String>(header.changedFields ?? new
List<String>());
        if (header.changeType == 'UPDATE' &&
!changed.contains('BillingCity')) continue;
        for (String recordId : header.recordIds) {
            toSync.add(new Account_Sync_Queue__c(
                Account_Id__c  = recordId,
                Change_Type__c = header.changeType,
                Commit_Time__c = Datetime.newInstance(header.commitTimestamp)
            ));
        }
    }
    if (!toSync.isEmpty()) insert toSync;
}
```

The ChangeEventHeader  carries changeType , recordIds  (several records can share one event), changedFields , commitTimestamp , commitUser  and transactionKey  — the last of which lets a consumer group changes that happened in one transaction. CDC versus Platform Events: CDC when the requirement is "replicate data changes" and the consumer wants the record. Platform Events when the requirement is "tell me a business thing happened" and you control the payload. Sending a CDC stream to a system that only cares about one field is wasteful; defining a purpose-built event is cleaner. CDC limits worth knowing: not every object supports it; large text and some field types are excluded from payloads; and the daily delivery allocation is real — enabling CDC on a high-churn object can consume it quickly.

## Pub/Sub API

The gRPC-based interface external systems use to publish into and subscribe to the event bus. It replaced the older CometD streaming for new work: binary Avro payloads, flow control, and a single API for publish and subscribe.

The practical significance for an interview: an external system can publish a Platform Event into Salesforce, which means an inbound integration can be event-driven and decoupled rather than a bespoke Apex REST endpoint. That is often a better architecture and rarely the first thing candidates suggest.

## Outbound Messaging

Declarative, SOAP, configured on a workflow rule. Sends a fixed record payload to one endpoint with platform-managed retry for 24 hours. Why it is legacy: SOAP-only, no payload control, no custom retry or error handling, one endpoint, and tied to Workflow Rules which are themselves being retired. Still occasionally justified when a team needs zero code and the receiving system already speaks SOAP — but it is a hard case to make on a modern build, and saying so demonstrates judgement.

## Replay and recovery

subscribe('/event/Order_Status_Changed__e', -1, callback);   // new events only subscribe('/event/Order_Status_Changed__e', -2, callback);   // everything retained subscribe('/event/Order_Status_Changed__e', 1234, callback); // from a specific replay Id Store the last processed ReplayId  durably. After an outage the consumer resumes from it rather than losing or double-processing events. Retention is finite — typically 72 hours for high-volume events — so a consumer down longer than the window needs a reconciliation path, not just replay.

## The honest trade-off

Event-driven integration buys decoupling, fan-out and resilience to consumer downtime. It costs eventual consistency, weaker ordering guarantees, harder end-to-end tracing, and a steeper debugging curve. Correlation Ids stop being optional the moment you go event-driven — without them, reconstructing what happened to one order across four subscribers is genuinely impractical.

## Declarative integration options

External Services Import an OpenAPI specification and the platform generates invocable actions usable in Flow — a callout with no Apex. The setup: register a Named Credential, supply the OpenAPI schema, and Salesforce generates an Apex-free action per operation, available in the Flow toolbox. # A minimal schema that imports cleanly openapi: 3.0.0 info: { title: Shipping API, version: '1.0' } paths: /rates: post: operationId: getShippingRates requestBody: content: application/json: schema: type: object properties: weight: { type: number } destination: { type: string } responses: '200': content: application/json: schema: type: object properties: rate: { type: number } carrier: { type: string } Where it works: straightforward request/response APIs called from Flow, admin-owned integrations, rapid prototyping. Where it does not: custom retry or backoff, request/response transformation beyond the schema, deeply nested or polymorphic payloads, anything needing error classification, and callouts from a non-Flow context. The schema also has to be well-formed — many real-world OpenAPI documents fail import and need hand-editing, which is a practical detail worth mentioning. The rule of thumb: External Services for a simple call an admin owns; Apex gateway for anything with reliability requirements.

External Objects and Salesforce Connect Expose external data as objects without copying it. The records live in the remote system; Salesforce queries them on demand.

```apex
// Custom adapter — you implement query and, optionally, write
global class ErpDataSourceProvider extends DataSource.Provider {
    override global List<DataSource.AuthenticationCapability>
getAuthenticationCapabilities() { ... }
    override global DataSource.Connection
getConnection(DataSource.ConnectionParams params) {
        return new ErpDataSourceConnection(params);
    }
}
global class ErpDataSourceConnection extends DataSource.Connection {
    override global List<DataSource.Table> sync() { ... }        // describe
the schema
    override global DataSource.TableResult query(DataSource.QueryContext ctx)
{ ... }
    override global List<DataSource.UpsertResult>
upsertRows(DataSource.UpsertContext ctx) { ... }
}
```

What you gain: no data duplication, no sync job, no storage cost, always current. What you give up, and this is the part to say unprompted: External objects have no triggers, no workflow, no roll-up summaries. Reporting is limited; many report types do not work. Every query is a live callout, so list views and page loads depend on the remote system's latency and availability. Relationships to standard objects use indirect or external lookups with their own constraints. Record counts and sorting behave differently from real objects. External Objects suit read-mostly reference data — a product catalogue, an order history archive — and suit transactional data badly. Adapter Use OData 2.0 / 4.0 The remote system exposes OData Cross-org Another Salesforce org Custom Apex adapter Anything else — you implement the connector

## Flow HTTP callout

Flow can now make a direct HTTP callout configured in the builder, without an OpenAPI schema. It sits between External Services and Apex: quicker to set up than a schema import, still without retry control or error classification. Use it for genuinely simple admin-owned calls. The moment reliability matters — retries, idempotency, classification of transient versus permanent failure — the answer is an Apex gateway invoked from Flow.

## Choosing among the declarative options

The framing that lands in an interview: declarative integration trades control for speed of delivery. That trade is right for low-stakes, admin-owned integrations and wrong for anything the business depends on. Knowing where the line sits is the skill.

## An integration framework

The same reasoning as a trigger framework: without one, every integration is hand-rolled, nobody can disable a failing one without a deployment, and error handling is copied and mutated across a dozen classes.

## What a framework must provide

## Need Choose

Admin calls a simple REST API from Flow Flow HTTP callout or External Services The API has a good OpenAPI spec and several operations External Services Read external reference data in list views and reports External Objects (OData) Data must be queried live, never copied External Objects Reliability, retry, idempotency matter Apex gateway — not declarative High volume Apex + async — declarative options do not scale to bulk Requirement Why One place per external system Protocol knowledge does not leak into business code

## The layering

```mermaid
flowchart TD
    A[Trigger / Flow / LWC / Scheduler] --> B[Integration Service<br/>what to
```

send, when] B --> C[Async Job<br/>Queueable or Batch] C --> D[Gateway<br/>one per external system] D --> E[Payload Builder / DTO<br/>shape translation] D --> F[Config<br/>Custom Metadata] C --> G[Finalizer<br/>retry, dead letter, log] The configuration object

```apex
// Integration_Config__mdt
// Fields: DeveloperName, Named_Credential__c, Timeout_Ms__c, Max_Retries__c,
//         Batch_Size__c, Active__c, Bypass_Permission__c,
Circuit_Breaker_Threshold__c
public class IntegrationConfig {
    private static Map<String, Integration_Config__mdt> cache;
    public static Integration_Config__mdt get(String systemName) {
        if (cache == null) {
            cache = new Map<String, Integration_Config__mdt>();
            for (Integration_Config__mdt c : [
                SELECT DeveloperName, Named_Credential__c, Timeout_Ms__c,
                       Max_Retries__c, Batch_Size__c, Active__c,
                       Bypass_Permission__c, Circuit_Breaker_Threshold__c
                FROM Integration_Config__mdt
Requirement Why
Config-driven endpoints and
timeouts
Change them without a deployment
Uniform error classification Retryable vs permanent, decided once
Built-in retry with backoff Not reimplemented per integration
Correlation Ids Trace one operation across jobs and systems
Bypass switch Disable a failing integration at 2am
Consistent logging One place to look when something breaks
Mockable in tests No real callouts in the suite

]) {
                cache.put(c.DeveloperName, c);
            }
        }
        Integration_Config__mdt cfg = cache.get(systemName);
        if (cfg == null) {
            throw new IntegrationException('No configuration for ' +
systemName);
        }
        return cfg;
    }
    public static Boolean isEnabled(String systemName) {
        Integration_Config__mdt cfg = cache?.get(systemName) ??
get(systemName);
        if (!cfg.Active__c) return false;
        if (String.isNotBlank(cfg.Bypass_Permission__c)
            && FeatureManagement.checkPermission(cfg.Bypass_Permission__c)) {
            return false;
        }
        return true;
    }
}
```

## The base gateway

```apex
public abstract class BaseGateway {
    protected String systemName;
    protected Integration_Config__mdt config;
    public BaseGateway(String systemName) {
        this.systemName = systemName;
        this.config = IntegrationConfig.get(systemName);
    }
    protected virtual HttpResponse send(String path, String method, String
body) {
        if (!IntegrationConfig.isEnabled(systemName)) {
            throw new IntegrationDisabledException(systemName + ' is
disabled');
        }
        if (CircuitBreaker.isOpen(systemName)) {
            throw new CircuitOpenException(systemName + ' circuit is open');
        }

HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:' + config.Named_Credential__c + path);
        req.setMethod(method);
        req.setTimeout((Integer) config.Timeout_Ms__c);
        req.setHeader('Content-Type', 'application/json');
        req.setHeader('X-Correlation-Id', Logger.correlationId());
        if (body != null) req.setBody(body);
        Long started = System.currentTimeMillis();
        try {
            HttpResponse res = new Http().send(req);
            Logger.integration(systemName, path, res.getStatusCode(),
                               System.currentTimeMillis() - started);
            return classify(res);
        } catch (CalloutException e) {
            Logger.error('Callout failed to ' + systemName + path, e);
            throw new RetryableException('Transport failure: ' +
e.getMessage(), e);
        }
    }
    // One classification rule for every integration in the org
    protected virtual HttpResponse classify(HttpResponse res) {
        Integer code = res.getStatusCode();
        if (code >= 200 && code < 300) return res;
        if (code == 429) throw new RateLimitedException('Rate limited by ' +
systemName);
        if (code >= 500) throw new RetryableException(systemName + ' returned
' + code);
        throw new PermanentException(systemName + ' rejected: ' + code + ' '
+ res.getBody());
    }
}
```

A concrete gateway becomes small, which is the point:

```apex
public with sharing class ErpGateway extends BaseGateway {
    public ErpGateway() { super('ERP_System'); }
    public ErpResponse submitOrders(List<Order> orders) {
        HttpResponse res = send('/v1/orders', 'POST',

JSON.serialize(OrderPayloadBuilder.build(orders)));
        return ErpResponse.parse(res.getBody());
    }
    public ErpResponse cancelOrder(Id orderId, String reason) {
        return ErpResponse.parse(
            send('/v1/orders/' + orderId + '/cancel', 'POST',
                 JSON.serialize(new Map<String, Object>{ 'reason' => reason
})).getBody()
        );
    }
}
```

## The generic async runner

```apex
public class IntegrationJob implements Queueable, Database.AllowsCallouts,
Finalizer {
    private String systemName;
    private String operation;
    private Set<Id> recordIds;
    private Integer attempt;
    private String correlationId;
    public IntegrationJob(String systemName, String operation, Set<Id>
recordIds) {
        this(systemName, operation, recordIds, 1, Logger.correlationId());
    }
    private IntegrationJob(String systemName, String operation, Set<Id>
recordIds,
                           Integer attempt, String correlationId) {
        this.systemName = systemName;
        this.operation = operation;
        this.recordIds = recordIds;
        this.attempt = attempt;
        this.correlationId = correlationId;
    }

public void execute(QueueableContext ctx) {
        Logger.adopt(correlationId);
        System.attachFinalizer(this);
        IntegrationDispatcher.run(systemName, operation, recordIds);
    }
    public void execute(FinalizerContext ctx) {
        if (ctx.getResult() == ParentJobResult.SUCCESS) {
            Logger.info(systemName + '/' + operation + ' succeeded on attempt
' + attempt);
            Logger.flush();
            return;
        }
        Exception e = ctx.getException();
        Integer maxRetries = (Integer)
IntegrationConfig.get(systemName).Max_Retries__c;
        if (e instanceof PermanentException || attempt >= maxRetries) {
            DeadLetterService.record(systemName, operation, recordIds, e,
attempt);
            NotificationService.alertOps(systemName + ' permanently failed',
e.getMessage());
        } else {
            Integer delay = (Integer) Math.min(Math.pow(2, attempt), 10);
            System.enqueueJob(
                new IntegrationJob(systemName, operation, recordIds, attempt
+ 1, correlationId),
                delay
            );
        }
        Logger.flush();
    }
}
```

## What this buys, traced through real incidents

## Incident With the framework Without it

ERP down at 2am Tick Active__c  off in CMDT Emergency deployment Timeout needs raising to 90s Edit CMDT Deployment and regression test

## When not to build this

An org with one integration does not need it — one gateway class with good error handling is enough. The framework earns its keep at roughly three or more integrations, or at the first production incident where you needed to disable something and could not. Saying that unprompted is the difference between architecture and cargo-culting.

## Error handling, retry and observability

## Classify before you retry

```apex
public virtual class IntegrationException extends Exception {}
public class RetryableException extends IntegrationException {}   // 5xx,
timeouts
public class RateLimitedException extends RetryableException {}   // 429,
honour Retry-After
public class PermanentException extends IntegrationException {}   // 4xx —
```

payload is wrong

```apex
public class CircuitOpenException extends IntegrationException {} // we
```

stopped trying Incident With the framework Without it One integration retries a 400 forever Impossible — classification is central Find and fix each gateway "What happened to order X?" One query on correlation Id Read debug logs, if they still exist New integration to a third system Extend BaseGateway , add a CMDT row Copy-paste and mutate 300 lines HTTP Class Action 2xx — Success 400, 422 Permanent Dead letter, alert — never retry 401, 403 Permanent Credential or scope problem; alert immediately 404 Depends Missing resource may be permanent; missing endpoint is config 409 Depends Conflict — often means it already succeeded

The ambiguous row is the important one. A timeout means you do not know whether the remote system processed the request.

## Idempotency — the real solution to retries

If every request is safe to repeat, retry logic stops being dangerous.

```apex
// 1. Idempotency key on the request — the remote system dedupes
```

req.setHeader('X-Idempotency-Key', orderId + '-' + operation + '-' + attemptGroupId);

```apex
// 2. Deterministic external key on the Salesforce side
Database.upsert(records, Order__c.External_Id__c, false);
// 3. State check before acting
if (order.Sync_Status__c == 'Synced') return;   // already done, do nothing
```

Note the key includes an attemptGroupId  that stays constant across retries of the same logical operation — a key that changes per attempt defeats the entire purpose, which is a subtle and common bug.

## Retry with backoff

```apex
public void execute(FinalizerContext ctx) {
    if (ctx.getResult() == ParentJobResult.SUCCESS) { Logger.flush(); return;
}
    Exception e = ctx.getException();
    if (e instanceof PermanentException) {
        DeadLetterService.record(systemName, recordIds, e, attempt);
        NotificationService.alertOps(systemName + ' rejected the payload',
e.getMessage());
        Logger.flush();
        return;
    }
    if (attempt >= maxRetries) {
HTTP Class Action
429 RateLimited Retry after the header's delay
5xx Retryable Exponential backoff
Timeout Ambiguous Do not blind-retry non-idempotent work

DeadLetterService.record(systemName, recordIds, e, attempt);
        NotificationService.alertOps(systemName + ' failed after ' + attempt
+ ' attempts', e.getMessage());
        Logger.flush();
        return;
    }
    // 2, 4, 8, 10, 10 minutes — enqueueJob's delay caps at 10
    Integer delay = (Integer) Math.min(Math.pow(2, attempt), 10);
    System.enqueueJob(nextAttempt(), delay);
    Logger.flush();
}
```

Beyond ten minutes, persist the retry intent to a custom object and let a scheduled sweeper pick it up — that is how you get hour-scale backoff.

## Circuit breaker

Stop hammering a system that is down; it wastes your allocation and worsens their outage.

```apex
public class CircuitBreaker {
    public static Boolean isOpen(String systemName) {
        Integer threshold = (Integer) IntegrationConfig.get(systemName)
                                          .Circuit_Breaker_Threshold__c;
        Integer recentFailures = [
            SELECT COUNT() FROM Integration_Log__c
            WHERE System_Name__c = :systemName
              AND Severity__c = 'ERROR'
              AND CreatedDate = LAST_N_MINUTES:15
        ];
        return recentFailures >= threshold;
    }
}
```

The half-open state matters: after the window passes, let one request through to test recovery rather than reopening the floodgates.

## Dead letter queue

The terminal state, and the thing most implementations lack entirely.

```apex
public class DeadLetterService {
    public static void record(String systemName, String operation,
                              Set<Id> recordIds, Exception e, Integer
attempts) {
        insert new Dead_Letter__c(
            System_Name__c    = systemName,
            Operation__c      = operation,
            Correlation_Id__c = Logger.correlationId(),
            Record_Ids__c     = String.join(new List<Id>(recordIds),
',').left(32000),
            Payload__c        = JSON.serialize(recordIds),
            Failure_Reason__c = e.getMessage()?.left(255),
            Exception_Type__c = e.getTypeName(),
            Attempts__c       = attempts,
            Status__c         = 'Awaiting Review'
        );
    }
    // Admin-triggered reprocessing — no anonymous Apex required
    @InvocableMethod(label='Reprocess Dead Letters')
    public static void reprocess(List<Id> deadLetterIds) {
        for (Dead_Letter__c dl : [
            SELECT System_Name__c, Operation__c, Payload__c
            FROM Dead_Letter__c WHERE Id IN :deadLetterIds
        ]) {
            Set<Id> ids = (Set<Id>) JSON.deserialize(dl.Payload__c,
Set<Id>.class);
            System.enqueueJob(new IntegrationJob(dl.System_Name__c,
dl.Operation__c, ids));
        }
    }
}
```

The reprocessing action is what turns a dead letter from a log entry into an operational tool.

## Correlation Ids

One business operation crossing a trigger, a Queueable, a callout and a subscriber should be traceable as one thread.

```apex
// Generate once at the entry point
String correlationId = Logger.correlationId();
// Pass it into every async hop
System.enqueueJob(new IntegrationJob(systemName, operation, ids, 1,
correlationId));
// Adopt it at the start of every async entry point
public void execute(QueueableContext ctx) {
    Logger.adopt(correlationId);
    ...
}
// Send it to the external system so their logs line up with yours
```

req.setHeader('X-Correlation-Id', correlationId);

```apex
// Carry it on every event so subscribers stay in the same trace
```

new Order_Synced__e(Correlation_Id__c = correlationId, ...); Sending the correlation Id to the remote system is the detail that makes cross-company debugging possible: you quote one Id and their support team finds the same request.

## Reconciliation

Retry handles transient failure. Reconciliation handles the failures retry never noticed — a record that silently never synced, or a timeout whose outcome was never resolved.

```apex
public class ReconciliationScheduler implements Schedulable {
    public void execute(SchedulableContext ctx) {
        // Anything stuck in a non-terminal state for too long
        Database.executeBatch(new ReconcileBatch(), 200);
    }
}
public Database.QueryLocator start(Database.BatchableContext bc) {
    return Database.getQueryLocator([
        SELECT Id, External_Id__c, Sync_Status__c
        FROM Order
        WHERE Sync_Status__c IN ('Pending', 'Unknown')
          AND LastModifiedDate < :System.now().addHours(-2)
    ]);
}
```

For each record, query the remote system for its actual state and correct locally. This is the only honest answer to the timeout problem, and proposing it unprompted signals real production experience.

## The observability ladder

Naming where an org sits and what the next rung costs is a strong answer to "how would you improve our integration reliability?" Questions and implementation scenarios Tier 1 — fundamentals Q. Why can't a trigger make a callout? It would hold an open database transaction while waiting on a remote system. Hand off to Queueable, Batch, @future(callout=true) , or publish a Platform Event. Q. Named Credential versus Remote Site Setting? A Remote Site Setting is just an allow- list for a raw URL. A Named Credential stores the endpoint and handles authentication, so no URLs or secrets live in code and the configuration survives environment promotion. Q. Which OAuth flow for an unattended nightly integration? JWT Bearer or Client Credentials — no user interaction, no password, no refresh token to expire. Username- Password flow is deprecated and should not appear in a new design. Q. REST API versus Apex REST? Standard REST needs no code and covers CRUD and queries. Apex REST is for bespoke endpoints with validation, orchestration, or a payload shape the standard API cannot produce. Level What you have Can you answer "what happened to order X at 3am?" 0 System.debug No — logs expired 1 AsyncApexJob  monitoring Only that a job failed 2 Custom integration log object Yes, if the transaction committed 3 Logs via Platform Events Yes, even on rollback 4 Correlation Ids end to end Yes, across every hop 5 Alerting, dead letters, reconciliation Yes — and it was already fixed

Q. Bulk API 1.0 versus 2.0? 2.0 manages batching internally — you create a job, upload CSV, close it. 1.0 required you to manage batches yourself. Use 2.0 for anything new. Q. Platform Events versus Change Data Capture? Platform Events are a custom contract you design and publish deliberately. CDC is emitted automatically on every DML for an enabled object. Events for business signals, CDC for data replication. Q. What is Composite Graph for? Up to 500 subrequests with dependency ordering, where each graph succeeds or fails independently — so one bad record does not roll back the others.

## Tier 2 — applied

Q. Your batch makes one callout per record and times out. Fix it two ways and say which is better. Drop the scope to 1 or 2, or batch the payload so one callout carries the whole scope. The second is better: it uses one callout instead of 200, finishes far faster, and does not multiply your async executions. Only choose tiny scope if the remote API genuinely has no bulk endpoint. Q. Your payment callout times out. Do you retry? No — not blindly. A timeout means the outcome is unknown; the payment may have gone through. Either the request carried an idempotency key the remote system honours, or you must query the remote system for the actual state before doing anything. This is the question that separates senior candidates. Q. An integration retried a 400 error 500 times overnight. What went wrong architecturally? No error classification. A 4xx means the payload is wrong and retrying can never help. Split exceptions into retryable and permanent at the gateway boundary, and the retry logic downstream becomes trivially correct. Q. How do you disable a failing integration at 2am without a deployment? A config- driven Active__c  flag in Custom Metadata checked by the gateway, plus a Custom Permission bypass for specific users. If the only way to stop it is a deployment, the framework is missing. Q. An external system needs to trigger Salesforce logic without polling. Two options and their trade-offs. A custom Apex REST endpoint — simple and synchronous, but couples them to your exact contract and availability. Or they publish a Platform Event via the Pub/Sub API — decoupled, multiple subscribers possible, resilient to downtime, at the cost of eventual consistency and harder tracing. Q. Your Platform Event subscriber throws. What happens to the events? The platform retries the batch, with a retry limit; after that they are lost. Use setResumeCheckpoint  to resume from a specific replay Id rather than reprocessing or losing the whole batch, and persist the last processed ReplayId  so you can recover after an outage.

Q. Bulk load of 500,000 records is throwing UNABLE_TO_LOCK_ROW . Diagnose. Many child records share parents and parallel batches are contending for the same parent rows. Sort the file by parent Id, consider serial mode, and check whether triggers are updating parents on every child — consolidating those writes is usually the real fix.

## Tier 3 — design

Q. Design a sync of 2 million records nightly to a system that rate-limits at 100 requests per minute. The rate limit is the constraint, not the volume. Batch with a scope sized so each execute  makes one batched callout; pace the run across the window rather than one long burst; honour Retry-After  on 429; circuit-break on sustained failure; dead- letter permanent rejections; and make every stage idempotent so a partial night can be safely rerun. The answer that fails is "Batch Apex, scope 200" with no pacing. Q. When would you choose External Objects over replicating data? Read-mostly reference data where freshness matters and volume makes copying expensive — a product catalogue, an order archive. Then name what you give up unprompted: no triggers, no roll-up summaries, limited reporting, and every page load depending on the remote system's latency. That list is why External Objects suit transactional data badly. Q. Three teams each built their own integration to the same ERP. Consolidate them. Inventory what each does and which endpoints they use. Build one gateway per external system with central classification, config and logging. Migrate one integration at a time behind characterisation tests. Enforce with a review rule that no new HttpRequest  is constructed outside a gateway class. The organisational mechanism is the part that matters — three gateways will reappear without it. Q. Argue for and against moving all integration to Platform Events. For: decoupling, fan- out to consumers added later, replay-based recovery, resilience to consumer downtime, independent scaling. Against: eventual consistency the business may not accept, weaker ordering, delivery allocations and retention windows, harder end-to-end tracing, and a steeper debugging curve for whoever inherits it. The deciding factor is usually organisational — how many teams need to react to the same signal. Q. A partner wants access to Salesforce data. Walk me through the options. Check what they actually need first. Read-only flexible queries → GraphQL API with a scoped Connected App. Standard CRUD → REST API with a permission set limiting object access. Bespoke shape or business rules → Apex REST with a versioned URL. Bulk extracts → Bulk API 2.0. Real-time notification of changes → CDC or Platform Events via Pub/Sub. In every case: least-privilege scopes, a dedicated integration user with a minimal profile, and IP restrictions where feasible.

## Tier 4 — genuinely ambiguous

An integration has been silently dropping 2% of records for eight months. The partner has already invoiced customers based on the incomplete data. What do you do first? Your retry framework is working correctly and is worsening a vendor's outage. They have asked you to stop. How do you resolve it? Leadership wants real-time sync. The external system handles 50 requests a minute; your org generates 5,000 changes an hour at peak. What do you propose, and what do you tell leadership? A vendor's API has no idempotency support and their timeouts are frequent. The operation is financially irreversible. Design around it.

## Implementation scenarios

Scenario A — Opportunity closes, ERP must know, with retry. Trigger filters to genuine transitions → enqueues one Queueable per transaction → Queueable calls the gateway → gateway classifies the response → Finalizer retries retryable failures with backoff, dead-letters permanent ones, and logs both. Traps: enqueuing per record, retrying a 400, and losing the log when the transaction rolls back. Scenario B — ERP pushes 50,000 orders nightly. Bulk API 2.0 with an upsert on External Id, file sorted by parent Id, triggers verified bulk- safe at 200-record chunks, failedResults  retrieved and loaded into an error object for review. Traps: assuming triggers are bulk-safe, and never checking failedResults . Scenario C — A Flow needs a shipping quote from an external API. If it is simple and admin-owned: External Services or a Flow HTTP callout. If reliability matters: an invocable Apex action wrapping the gateway, returning success and error as output variables rather than throwing — so the Flow can branch per record instead of failing the whole interview. Scenario D — Four systems need to know when an Account changes. Change Data Capture on Account, four independent subscribers, each filtering on changedFields  for what it cares about. Traps: not filtering, so every subscriber wakes for every change; and no correlation Id, so tracing one change across four consumers is impossible.
