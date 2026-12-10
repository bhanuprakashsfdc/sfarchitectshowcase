# R05: Integrations & Event-Driven Architecture

> Outbound/inbound REST, auth (Named & External Credentials, OAuth, JWT), Platform Events, CDC, Pub/Sub API, MuleSoft patterns, retries and idempotency.

> **How to use this guide:** This is your strongest area on the resume — expect the deepest questions here. Focus on Sections 2, 5, 6 and 8. Corrects outdated points from your older notes (event retention, Process Builder, legacy Named Credentials).

---

# 1. Integration Patterns Map

| Pattern | Direction / Timing | Salesforce tools | Your example |
| --- | --- | --- | --- |
| Request & Reply | SF → external, sync | Apex HTTP callout, External Services, Flow HTTP Callout | Vertex tax quote, Signifyd fraud check |
| Fire & Forget | SF → external, async | Platform Events, Outbound Messages, Queueable callout | Order created event to SAP via MuleSoft |
| Batch Data Sync | Bulk, scheduled | Bulk API 2.0, Batch Apex, ETL/MuleSoft, S3 files | Public-Sector Agency S3 migration & AI-platform sync |
| Remote Call-In | External → SF | REST/SOAP/Composite API, Apex REST | Inbound order updates (Apex-to-Flow pattern) |
| UI Update from Data Changes | SF → UI | Platform Events/CDC + empApi / lightning/empApi, LMS | Live order status in console |
| Data Virtualisation | Read external without storing | Salesforce Connect (OData, custom adapter), External Objects | Inventory Hub lookup |
| Event Relay / Streaming | SF ↔ cloud bus | Pub/Sub API, Event Relay (AWS EventBridge) | CDC to data lake |

## Choosing the approach

| Question | If yes → |
| --- | --- |
| Does the user need the answer now (<5s)? | Synchronous callout (Continuation from UI if slow) |
| Can multiple systems consume the change? | Platform Event / CDC |
| Volume > ~10K records per run? | Bulk API 2.0 / Batch / middleware |
| External system is flaky? | Async + retries + dead-letter store |
| Data must stay in source system? | Salesforce Connect / External Objects |
| Complex orchestration, transformation, many endpoints? | MuleSoft (System–Process–Experience APIs) |
| Simple call with OpenAPI spec, admin-maintained? | External Services + Flow |

# 2. Outbound REST Callouts

```apex
public with sharing class SignifydClient  {
    public class FraudDecision  {
        public String checkpointAction;
        public Decimal score;
    }
    public static FraudDecision checkOrder(OrderSummary os)  {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:Signifyd/v3/orders/events/checkouts');
        // Named Credential – no secrets in code req.setMethod('POST'); req.setHeader('Content-Type', 'application/json'); req.setHeader('Idempotency-Key', os.OrderNumber);
        // safe retries req.setTimeout(10000);
        // ms, max 120,000 req.setBody(JSON.serialize(SignifydMapper.toCheckout(os), true));
        // true = suppress nulls
        HttpResponse res = new Http().send(req);
        if (res.getStatusCode() >= 200 && res.getStatusCode() < 300)  {
            return (FraudDecision) JSON.deserialize(res.getBody(), FraudDecision.class);
        }
        if (res.getStatusCode() == 429 || res.getStatusCode() >= 500)  {
            throw new RetryableCalloutException('Transient ' + res.getStatusCode());
        }
        throw new IntegrationException('Signifyd rejected: ' + res.getStatusCode() + ' ' + res.getBody().left(500));
    }
}
```

| Callout rule | Detail |
| --- | --- |
| No DML before callout | "You have uncommitted work pending" — callout first, or move callout async |
| Triggers | No direct callouts — Queueable/@future(callout=true)/Platform Event |
| Limits | 100 callouts, 120s total timeout per txn; max request/response size 6MB sync, 12MB async |
| Remote Site Settings | Not needed when using Named Credentials |
| JSON parsing | Typed JSON.deserialize(body, Wrapper.class) > deserializeUntyped; JSON.createParser for streaming large bodies |
| Reserved words | Wrapper field named currency, number, date… → use replace on JSON keys or JSONParser |
| Certificates | Mutual TLS: req.setClientCertificateName('cert') or configure on Named Credential |

# 3. Authentication: Named & External Credentials

Since Winter '23, the model split into two parts: External Credential (how to authenticate) and Named Credential (where — the URL). Principals map users/permission sets to credentials.

| Component | Holds | Notes |
| --- | --- | --- |
| Named Credential | URL, callout options (generate auth header, allow merge fields) | Referenced as callout:Name |
| External Credential | Auth protocol: OAuth 2.0 (client credentials, JWT bearer, browser flow), AWS Signature V4, Basic, Custom | One EC can serve many NCs |
| Principal | Named Principal (one shared identity) or Per-User Principal | Access granted through Permission Set → External Credential Principal Access |
| Auth. Provider | For OAuth browser flow (e.g. Google, generic OpenID Connect) | Used by EC |
| Custom headers / formulas | {!$Credential.ExternalCredName.Password} | Keep API keys out of code |

> **⚠️ Gotcha:** Common prod bug: callout works for admins but fails for integration/automated users → the running user's permission set lacks External Credential Principal Access. For platform event triggers, check the Automated Process user or the PlatformEventSubscriberConfig user. Legacy Named Credentials still work but are deprecated for new builds — say you use the new model.

> **🎯 In Practice:** Amazon S3 at Public-Sector Agency: External Credential with AWS Signature Version 4 protocol + Named Credential for the bucket URL — no manual signing code in Apex.

## OAuth 2.0 flows you should be able to draw

| Flow | Who uses it | Key points |
| --- | --- | --- |
| Client Credentials | Server-to-server (MuleSoft → SF, SF → API) | Client Id + secret → token; configure "Run As" user on Connected App/External Client App |
| JWT Bearer | Server-to-server without secret sharing, CI/CD (sfdx) | Signed JWT with private key; certificate uploaded to app; pre-authorised users |
| Web Server (Authorization Code) + PKCE | Web apps acting for a user | Redirect, code exchange, refresh token |
| User-Agent / Implicit | Legacy SPAs | Avoid; use Auth Code + PKCE |
| Device | CLI/IoT | User enters code on another device |
| Refresh Token | Long sessions | Policy on Connected App |
| SAML Bearer / Token Exchange | SSO-heavy enterprises | Exchange existing IdP token |

> **🆕 Recent Release:** External Client Apps are the newer, more secure successor to Connected Apps for OAuth integrations (packaging-friendly, closed by default). Creation of new Connected Apps is being restricted in recent releases — mention ECAs for new designs.

# 4. Inbound: Apex REST & Standard APIs

```apex
@RestResource(urlMapping='/orders/v1/status/*') global with sharing class OrderStatusResource  {
    global class StatusUpdate  {
        public String orderNumber;
        public String status;
        public String trackingNo;
        public String eventId;
    }
    @HttpPatch global static void updateStatus()  {
        RestResponse res = RestContext.response;
        res.addHeader('Content-Type', 'application/json');
        try  {
            List<StatusUpdate> updates = (List<StatusUpdate>) JSON.deserialize(RestContext.request.requestBody.toString(), List<StatusUpdate>.class);
            if (updates.size() > 200)  {
                res.statusCode = 413;
                res.responseBody = Blob.valueOf('{"error":"max 200"}');
                return;
            }
            // Apex-to-Flow: Apex validates & maps, Flow owns business rules admins can change
            Map<String, Object> inputs = new Map<String, Object>{ 'updates' => OrderStatusMapper.toFlowInput(updates) };
            Flow.Interview flow = Flow.Interview.createInterview('Inbound_Order_Status_Update', inputs);
            flow.start();
            res.statusCode = 200;
            res.responseBody = Blob.valueOf(JSON.serialize(flow.getVariableValue('results')));
        } catch (JSONException je)  {
            res.statusCode = 400;
            res.responseBody = Blob.valueOf('{"error":"Malformed payload"}');
        } catch (Exception e)  {
            Logger.get().error('Inbound status update failed', e);
            Logger.get().flush();
            res.statusCode = 500;
            res.responseBody = Blob.valueOf('{"error":"Internal error","ref":"' + Request.getCurrent().getRequestId() + '"}');
        }
    }
}
```

> **🎯 In Practice:** This is your "hybrid REST integration framework (Flow and Apex) with inbound integrations following an Apex-to-Flow pattern". Why hybrid? Apex handles auth context, payload validation, bulk-safe mapping, error codes and logging; the Flow holds business rules (status mapping, notifications) that admins/BAs change without deployments. Trade-off: Flow debugging and bulk behaviour must be tested — keep flows lean and bulk-safe.

## Standard APIs cheat sheet

| API | Use when |
| --- | --- |
| REST API (sObject, query) | CRUD on individual records, light integrations |
| Composite / Composite Graph / sObject Collections | Multiple operations in one call (up to 25 subrequests / 500 nodes in graph / 200 records collections), all-or-none, reduces API calls |
| Bulk API 2.0 | Large loads (>2,000 records typical), async CSV jobs, parallel |
| SOAP API | Legacy enterprise clients, strongly typed WSDL |
| Pub/Sub API | gRPC subscribe/publish to Platform Events & CDC with flow control |
| Metadata / Tooling API | Deployments, dev tooling |
| GraphQL API | UI-oriented reads with exactly the fields needed (also lightning/uiGraphQLApi in LWC) |
| Connect REST API (ConnectApi) | Commerce/OMS, Chatter, CMS operations |

# 5. Platform Events

| Property | Value |
| --- | --- |
| Type | Custom Name__e, fields limited types (text, number, checkbox, date/time, long text) |
| Volume | High-volume is the only type for new events (standard-volume retired) |
| Retention | 72 hours in the event bus (replayable by ReplayId) |
| Publish behaviour | Publish After Commit (default, rolled back with txn) or Publish Immediately (survives rollback — good for logs) |
| Publishing | Apex EventBus.publish, Flow, Process, REST/SOAP/Bulk API, Pub/Sub API |
| Subscribers | Apex trigger (after insert), Flow (platform event-triggered), LWC lightning/empApi, CometD, Pub/Sub API, Event Relay |
| Apex trigger batch | Up to 2,000 events per execution; runs as Automated Process user (configurable) |
| Delivery | At-least-once → handlers must be idempotent; order generally preserved per publisher but not guaranteed across partitions |
| Not supported | No queries (no SOQL on events), no update/delete, no sharing |

```apex
// Publish with result check
List<Order_Created__e> events = new List<Order_Created__e>();
for (OrderSummary os : summaries)  {
    events.add(new Order_Created__e(Order_Summary_Id__c = os.Id, Order_Number__c = os.OrderNumber, Event_Uuid__c = UUID.randomUUID().toString()));
    // idempotency key }
    List<Database.SaveResult> results = EventBus.publish(events);
    for (Database.SaveResult sr : results) if (!sr.isSuccess()) Logger.get().error('Publish failed: ' + sr.getErrors()[0].getMessage(), null);
    // Callback to know final publish status (async confirmation)
    public class OrderEventCallback implements EventBus.EventPublishSuccessCallback, EventBus.EventPublishFailureCallback  {
        public void onSuccess(EventBus.SuccessResult r)  {
            /* mark outbox rows as published by r.getEventUuids() */
        }
        public void onFailure(EventBus.FailureResult r)  {
            /* re-publish from outbox */
        }
    }
    EventBus.publish(events, new OrderEventCallback());
```

> **⚠️ Gotcha:** Old notes said "24-hour retention" — that was standard-volume events (retired). High-volume events and CDC retain 72 hours. If a subscriber is down longer than retention, events are gone. Pattern: Transactional Outbox — store the event payload in a custom object in the same transaction, mark published via callback, and let a reconciliation job replay unsent/unacknowledged rows. A trigger subscriber that keeps failing gets suspended; resume from Setup → Platform Events → Subscriptions (can resume from tip or where it stopped).

# 6. Change Data Capture (CDC)

CDC publishes change events for create, update, delete, undelete on selected standard/custom objects automatically — no code on publish side.

| Topic | Detail |
| --- | --- |
| Channel | /data/OrderSummaryChangeEvent, /data/ChangeEvents (all), or custom channels with enrichment & filters |
| Header | ChangeEventHeader: entityName, recordIds (can be many), changeType (CREATE, UPDATE, DELETE, UNDELETE, GAP_*, GAP_OVERFLOW), changedFields, commitTimestamp, transactionKey, sequenceNumber |
| Payload | Only changed fields for UPDATE (plus enriched fields if configured) |
| Retention | 72 hours |
| Apex subscriber | trigger X on AccountChangeEvent (after insert) |
| Gap events | Emitted when changes couldn't produce full events (e.g. large bulk ops, internal errors) → subscriber must re-query source record |
| Overflow | >100,000 changes in a txn → GAP_OVERFLOW |
| Entity selection | Default 5 entities; more with add-on license |
| Filtering | Stream filters on custom channels reduce noise (e.g. only Status changes) |

| Platform Events | Change Data Capture |
| --- | --- |
| You define schema & when to publish | Automatic on record change |
| Business events ("OrderReadyForRelease") | Data replication ("OrderSummary.Status changed") |
| Can carry computed/aggregated data | Carries record field changes |
| Publish from Apex/Flow/API | No publishing code |
| Good for commands and decoupled workflows | Good for keeping external replicas in sync (SAP, data lake) |

> **🎯 In Practice:** Enterprise OMS: "Change Data Capture and Platform Events to enable real-time communication with SAP via MuleSoft". Architectural walkthrough: CDC on OrderSummary/FulfillmentOrder for data sync (MuleSoft subscribes via Pub/Sub API, maps to SAP IDoc/BAPI); Platform Events for business commands that need custom payloads (e.g. invoice ready for capture). MuleSoft stores replay Id checkpoints; inbound acknowledgements update status via REST. Latency averaged under 2 seconds.

# 7. Pub/Sub API & Event Relay

Pub/Sub API: gRPC + HTTP/2, Avro-encoded binary payloads, pull-based flow control (client requests N events), publish & subscribe in one API, managed subscriptions to store replay position server-side.

Replaces CometD Streaming API for new external subscribers; MuleSoft's Salesforce Pub/Sub connector uses it.

Event Relay: configure Salesforce to push PE/CDC to Amazon EventBridge without middleware.

Replay options: LATEST, EARLIEST, CUSTOM (specific ReplayId).

# 8. Retries, Idempotency & Error Handling

## Classify errors first

| Type | Examples | Action |
| --- | --- | --- |
| Transient | Timeout, 429, 502/503/504, UNABLE_TO_LOCK_ROW | Retry with exponential backoff + jitter, cap attempts |
| Permanent | 400 validation, 401/403 auth misconfig, 404 | Don't retry; log, alert, route to support queue |
| Business | Payment declined, fraud reject | Update record status; trigger business flow |
| Unknown outcome | Timeout after request sent | Retry only if the API is idempotent (Idempotency-Key) |

## Retry mechanisms in Salesforce

| Mechanism | How |
| --- | --- |
| Queueable + Finalizer | Re-enqueue with attempt+1 and delay minutes (0–10) |
| Platform event trigger | throw new EventBus.RetryableException() — up to 9 retries with increasing delay |
| Integration log object + Schedulable | Retry pending rows every N minutes; status: Pending → Retrying → Success / Dead Letter |
| Outbound Messaging | Built-in retries for up to 24 hours |
| MuleSoft | Until Successful scope, reliable acquisition, DLQ in Anypoint MQ |
| Flow | Fault paths + scheduled path retry on log record |

## Idempotency techniques

Inbound: upsert on External Id (e.g. SAP document number) — replays don't create duplicates.

Store processed event UUID / message Id in a unique field; skip if exists.

Outbound: send Idempotency-Key header (Stripe, Braintree, Klarna support this).

Compare LastModifiedDate/version numbers to ignore out-of-order older updates.

Use status transitions as guards (only move Pending → Sent once).

## Integration log design

| Field | Purpose |
| --- | --- |
| Direction, System, Operation | Filter/report by integration |
| Correlation Id | Trace request across SF → MuleSoft → SAP |
| Record Id / External Id | Link to business record |
| Request / Response (truncated, masked) | Debugging; mask PII & card data |
| HTTP Status, Error Category | Transient vs permanent |
| Attempt, Next Retry At | Retry scheduling |
| Status | Pending, Success, Failed, Dead Letter |
| Duration ms | Latency SLA tracking (your "<2s average") |

# 9. MuleSoft & API-led Connectivity

| Layer | Purpose | Example |
| --- | --- | --- |
| System API | Unlock a system of record, hide its complexity | sap-orders-sapi, salesforce-oms-sapi |
| Process API | Orchestrate & transform across systems | order-fulfilment-papi (SF order → SAP delivery → inventory) |
| Experience API | Shape data for a channel | mobile-order-status-eapi |

When to use MuleSoft vs direct Apex: many consumers, heavy transformation, protocol mediation (IDoc, SFTP, SOAP), guaranteed delivery, API governance — MuleSoft. One simple API used only by SF — direct Apex/External Services.

Salesforce side of a MuleSoft integration: Connected App/External Client App (client credentials or JWT), integration user with minimum permission set, PE/CDC channels, Apex REST endpoints for callbacks.

MuleSoft for Flow: Integration and MuleSoft Direct bring Anypoint APIs into Flow as actions.

# 10. Declarative & Low-Code Integration Options

| Tool | Best for | Limits |
| --- | --- | --- |
| External Services | Register OpenAPI 2/3 spec → invocable actions for Flow/Apex | Spec size/complexity limits; limited error handling customisation |
| Flow HTTP Callout action | Quick GET/POST from Flow using Named Credential | Simple payloads; admin maintained |
| Outbound Messages | SOAP XML to endpoint on record change with retries | Legacy (tied to Workflow); prefer PE/CDC |
| Salesforce Connect | External Objects over OData 2/4, cross-org, custom adapter | Callout per query; limited reporting; rate limits |
| Data Cloud / Zero-copy | Federate data from Snowflake/Databricks/BigQuery | License; mostly read/analytics & AI grounding |

# 11. Security Checklist for Integrations

No credentials in code, Custom Settings or Custom Labels — use External/Named Credentials.

Dedicated integration user (Salesforce Integration license) with least-privilege permission set.

Restrict Connected App/ECA: IP ranges, admin-approved users, token lifetimes.

Validate and size-check inbound payloads; return generic errors, log details internally.

Use with sharing / USER_MODE where records must follow the caller's access.

Mask PII/PCI in logs (never store full card numbers — tokens only from payment gateways).

Mutual TLS for sensitive partners; certificate rotation plan.

Monitor API usage (/limits, Event Monitoring) and alert on spikes.

# 12. Payment Integrations (EPX, Braintree, Klarna, Stripe, FinDock)

| Concept | What to say |
| --- | --- |
| Tokenisation | Card data captured by gateway-hosted fields/SDK; Salesforce stores only token & last4 → keeps org out of PCI scope |
| Authorize vs Capture | Authorise at checkout, capture at fulfilment/invoice (OMS ensureFundsAsync) |
| Refunds | Tied to Credit Memo in OMS (ensureRefundsAsync) |
| Payment Gateway Adapter | Apex class implementing CommercePayments.PaymentGatewayAdapter; processRequest() handles Authorize, Capture, Refund, Sale; uses Named Credential; returns GatewayResponse |
| Webhooks | Gateway → Salesforce Site/Apex REST or middleware; verify signature (HMAC) |
| Idempotency | Idempotency keys per capture/refund to avoid double charging on retries |
| Recurring (NPSP) | Stripe/FinDock managed packages: mandates, recurring donations, payment schedules, Direct Debit (UK BACS) |

```apex
global class EpxGatewayAdapter implements CommercePayments.PaymentGatewayAdapter  {
    global CommercePayments.GatewayResponse processRequest(CommercePayments.PaymentGatewayContext ctx)  {
        CommercePayments.RequestType type = ctx.getPaymentRequestType();
        if (type == CommercePayments.RequestType.Capture)  {
            CommercePayments.CaptureRequest req = (CommercePayments.CaptureRequest) ctx.getPaymentRequest();
            HttpResponse res = EpxClient.capture(req.paymentAuthorizationId, req.amount);
            // via Named Credential CommercePayments.CaptureResponse resp = new CommercePayments.CaptureResponse(); resp.setAmount(req.amount); resp.setGatewayResultCode(res.getStatusCode() == 200 ? 'success' : 'decline'); resp.setSalesforceResultCodeInfo(new CommercePayments.SalesforceResultCodeInfo( res.getStatusCode() == 200 ? CommercePayments.SalesforceResultCode.Success : CommercePayments.SalesforceResultCode.Decline)); return resp; } return new CommercePayments.GatewayErrorResponse('400', 'Unsupported request type'); } }
```

> **⚠️ Gotcha:** Adapter class names/method details vary by release — describe the pattern confidently, and say you'd verify signatures against the current CommercePayments docs.
