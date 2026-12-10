# R11: Domain Refresher: Order Management, Service Cloud & Nonprofit

> The business objects and platform features behind enterprise Salesforce domains — Salesforce OMS lifecycle and ConnectApi, Service Cloud case/knowledge/omni-channel, NPSP & Nonprofit Cloud.

> **How to use this guide:** Interviewers for OMS/Service roles probe domain depth: "walk me through an order from checkout to refund". Verify exact ConnectApi method signatures against the current release before coding — the concepts here are stable.

---

# 1. Salesforce Order Management (OMS) — Big Picture

OMS sits after checkout (B2C Commerce, B2B Commerce, or external storefront). It turns an Order into an immutable-ish OrderSummary, routes it into FulfillmentOrders, captures payment at Invoice, and handles cancel / return / refund through Change Orders and Credit Memos.

| Stage | Key objects | Typical automation |
| --- | --- | --- |
| 1. Order ingestion | Order, OrderItem, OrderDeliveryGroup, OrderAdjustmentGroup, PaymentAuthorization, PaymentGroup | Order created by storefront/API; status → Activated |
| 2. Order Summary creation | OrderSummary, OrderItemSummary, OrderDeliveryGroupSummary, OrderPaymentSummary | ConnectApi.OrderSummaryCreation.createOrderSummary; OrderSummaryCreatedEvent |
| 3. Fraud / tax / validation | Custom fields, Process Exceptions | Callouts (Signifyd fraud, Vertex tax), hold status |
| 4. Sourcing & routing | FulfillmentOrder, FulfillmentOrderLineItem, Location, LocationGroup | Routing flow; Omnichannel Inventory (OCI) availability & reservations; ConnectApi.FulfillmentOrder.createFulfillmentOrders |
| 5. Fulfilment | FulfillmentOrder status, Shipment, ShipmentItem | FOStatusChangedEvent; store/warehouse updates via integration |
| 6. Invoice & capture | Invoice, InvoiceLine, Payment | createInvoice from FO; ConnectApi.OrderSummary.ensureFundsAsync → payment gateway adapter capture |
| 7. Changes | ChangeOrder (Order with type Change), OrderItemSummaryChange | submitCancel, submitReturn, adjust price (adjustPreview/adjustSubmit) |
| 8. Returns & refunds | ReturnOrder, ReturnOrderLineItem, CreditMemo | ConnectApi.ReturnOrder.returnItems; ensureRefundsAsync |
| 9. Status & exceptions | ProcessException, OrderSumStatusChangedEvent | Process Exception console for failed payments/routing |

> **💡 Remember:** OrderSummary is the source of truth after creation — don't update Order directly; use ConnectApi actions so aggregates (quantities, amounts on OrderItemSummary) stay consistent. Change Orders record every modification: quantities ordered vs cancelled vs returned vs available to fulfil are computed fields on OrderItemSummary. Many steps are exposed as Flow core actions (Create Order Summary, Create Fulfillment Orders, Ensure Funds, Cancel Items, Create Invoice) — that's how you reduce custom code.

```apex
// Create FulfillmentOrders for a delivery group at a location (simplified)
ConnectApi.FulfillmentOrderInputRepresentation input = new ConnectApi.FulfillmentOrderInputRepresentation();
input.orderSummaryId = orderSummaryId;
input.orderDeliveryGroupSummaryId = odgsId;
ConnectApi.FulfillmentGroupInputRepresentation group = new ConnectApi.FulfillmentGroupInputRepresentation();
group.fulfilledFromLocationId = locationId;
group.fulfillmentType = 'Warehouse';
group.orderItemSummaries = lineInputs;
//
List<ConnectApi.OrderItemSummaryInputRepresentation> (id + quantity) input.fulfillmentGroups = new List<ConnectApi.FulfillmentGroupInputRepresentation> {
    group
}
;
ConnectApi.FulfillmentOrderOutputRepresentation out = ConnectApi.FulfillmentOrder.createFulfillmentOrders(input);
// Capture funds for an invoice (async – result via ProcessException or payment records)
ConnectApi.EnsureFundsAsyncInputRepresentation ef = new ConnectApi.EnsureFundsAsyncInputRepresentation();
ef.invoiceId = invoiceId;
ConnectApi.OrderSummary.ensureFundsAsync(orderSummaryId, ef);
```

> **⚠️ Gotcha:** ConnectApi calls are not bulk-friendly (one record per call, count toward limits) and can't always be mixed with DML in the same test transaction — wrap in Queueable for volume, and use Test.setMock / @IsTest(SeeAllData=true) constraints as documented for ConnectApi in tests (many ConnectApi methods need SeeAllData=true or test-specific setup).

> **🎯 In Practice:** Enterprise E-Commerce OMS (NA + EMEA): appointment booking (store installation slots), fraud detection (Signifyd), order sourcing/fulfilment (Inventory Hub, RTAS), invoicing & tax (Vertex), payment capture (EPX, Braintree, Klarna), full lifecycle incl. cancellations & modifications. Real-time SAP sync via CDC/PE + MuleSoft. Be ready to walk through the end-to-end "life of an order", highlighting where standard OMS Flows apply versus custom Apex.

## OMS design considerations

| Concern | Approach |
| --- | --- |
| Multi-region (NA/EMEA) | Region on OrderSummary/SalesChannel, region-specific routing/tax/payment strategies (Strategy pattern + CMDT), currency & locale, sharing by region |
| Idempotent ingestion | OrderReferenceNumber / external Id; duplicate check before summary creation |
| Payment failures | ProcessException records, retry capture job, customer notification flow |
| Partial fulfilment | Multiple FOs per ODGS; invoice per FO; capture partial amounts |
| Cancel after routing | Cancel FO lines first, then OrderSummary items; refund authorisations released |
| Performance at peak | Async OrderSummary creation via event, Queueable for routing, PE-triggered flows with batch size tuning |
| Audit | Field history on key statuses, integration logs with correlation Id |

# 2. Service Cloud Essentials

| Feature | Remember |
| --- | --- |
| Case management | Record types, support processes (status values), assignment rules, auto-response, escalation rules, queues |
| Entitlements & Milestones | SLAs (first response, resolution) with milestone actions & timers |
| Omni-Channel | Routing work (cases, chats, leads, custom objects) by queue-based, skills-based, or Omni-Channel Flow; agent capacity & presence statuses |
| Knowledge (Lightning) | Knowledge__kav article versions, data categories for visibility, multi-language translations, publication workflow, article-case attachment (CaseArticle) |
| Einstein Next Best Action | Recommendations + strategy flows show offers/actions to agents |
| Service Console | Split view, utility bar, macros, quick text, history |
| Messaging (Enhanced) | Messaging for In-App & Web, WhatsApp/SMS; Chat (legacy) retired in favour of Messaging |
| Field Service | Work Orders, Service Appointments, scheduling & optimisation, mobile app (vs ServiceMax managed package) |
| Email-to-Case / Web-to-Case | Case creation channels; threading via Lightning threading tokens |
| Agentforce Service Agent | AI agent handling cases/messaging with topics & actions (see R12) |

> **🎯 In Practice:** Global Life Sciences Enterprise: multi-national, multi-language Work Orders (Sales + Service Cloud), ServiceMax field service tooling, Salesforce Knowledge for multi-language resolution, Einstein Next Best Action for agent guidance. Public-Sector Revenue & Tax Platform: Service Cloud as case-style workflows for parcel verification/modification with high-volume data.

# 3. Nonprofit: NPSP & Nonprofit Cloud

| NPSP (managed package) | Nonprofit Cloud (native, newer) |
| --- | --- |
| Household Account model (Contacts grouped in Household Accounts) | Person Accounts + Party Relationship Groups |
| Opportunity = Donation; Payments object (npe01__OppPayment__c) | Gift Transactions, Gift Commitments, Designations (Fundraising) |
| Recurring Donations (Enhanced RD) with schedules | Gift Commitment Schedules |
| Customisable Rollups (CRLP) | Native rollups / Data Processing Engine |
| TDTM trigger framework (Table-Driven Trigger Management) | Standard platform automation |
| Gift Entry, Batch Gift Entry | Gift Entry |
| Engagement Plans, Levels, Affiliations, Relationships | Program & Case Management, Volunteer, Grantmaking modules |

> **💡 Remember:** TDTM (Trigger_Handler__c records) is a real-world example of a metadata-driven trigger framework — good bridge to your SOLID/trigger framework answers. Custom code in NPSP orgs should register handlers via TDTM, not new triggers on NPSP objects. Payment processors in nonprofit orgs: Stripe and FinDock (UK Direct Debit/mandates, Gift Aid) — both managed packages integrate with recurring donations.

> **🎯 In Practice:** Enterprise Non-Profit Organization: end-to-end NPSP from scratch — accounts/contacts (households), donations, campaigns, recurring donations, payment mandates (FinDock), Stripe; animal welfare: care plans and UK-regulated drug management with tight FLS; 10+ complex LWCs; Conga document generation with automated config migration.

# 4. Conga, Document Generation & E-signature

| Topic | Detail |
| --- | --- |
| Conga Composer | Templates (Word/Excel/PDF) + queries (Conga Queries/SOQL) merged via button URL parameters or Conga Batch/Trigger |
| Config migration pain | Templates, queries, solutions stored as records (data), not metadata — need data migration between sandboxes |
| Automated migration | Scripted export/import (Data Loader/CLI + external Id mapping) of Conga records per environment → 50% less migration & test time |
| Adobe Sign | Agreement objects, templates, workflows; callbacks update status |
| Alternatives | Salesforce Document Generation (OmniStudio/Industries), DocuSign |

# 5. Industry Talking Points

Regulated Life Sciences: regulated, audit trails, multi-country compliance, validated releases (documentation heavy).

Public Sector: high data volume, strict security, vendor collaboration, procurement timelines.

Automotive & Retail E-Commerce (Enterprise OMS): peak seasonal volume, store appointments, multi-gateway payments, fraud & tax compliance by region.

Non-Profit (NPSP): donor experience, UK Gift Aid/Direct Debit, limited budgets → prefer OOB features.
