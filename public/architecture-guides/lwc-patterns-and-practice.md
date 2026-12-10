# Lightning Web Components — Patterns and Practice

## Sep 26, 2026  ·  @icy

LWC is standard web components with a Salesforce-shaped data layer bolted on. Most real problems are not JavaScript problems — they are reactivity, caching and communication problems.

## Component fundamentals

## The decorators

The reactivity rule that catches everyone: all fields are reactive on reassignment.

```apex
@track  is only needed when you mutate an object or array in place.
// Reactive without @track — the reference changes
```

this.items = [...this.items, newItem]; this.settings = { ...this.settings, theme: 'dark' };

```apex
// NOT reactive without @track — mutating in place
```

this.items.push(newItem);            // template does not re-render this.settings.theme = 'dark';        // template does not re-render

```apex
// With @track, both of the above become reactive
@track settings = { theme: 'light' };
```

The idiomatic answer is to prefer immutable updates over @track  — clearer, avoids surprising deep-watch costs, and matches the rest of the JavaScript ecosystem. Decorator Purpose Reactive?

```apex
@api Public property or method — the component's
```

interface Yes

```apex
@track Deep reactivity on object/array internals Yes
@wire Reactive data provisioning Yes
```

(none) Private field Yes, on reassignment

Public API design

```javascript
import { LightningElement, api } from 'lwc';
export default class RecordBadge extends LightningElement {
    @api recordId;
    @api label = 'Untitled';        // default value
    @api variant = 'neutral';
    // Public method — callable by the parent via querySelector
    @api
    refresh() {
        this.loadData();
    }
    // Getter/setter pair when you need to react to a value being set
    _status;
    @api
    get status() {
        return this._status;
    }
    set status(value) {
        this._status = value;
        this.recalculateBadge();     // side effect on assignment
    }
}
```

The getter/setter pattern is the standard answer to "how do you run logic when a parent changes a public property". Setters fire before connectedCallback , so anything the setter depends on must already be initialised. Naming rules: @api  properties are camelCase in JS and kebab-case in markup ( recordId becomes record-id ). Reserved names like id , class , slot , and anything starting with data  or on , cannot be used.

## Lifecycle hooks

```mermaid
flowchart TD
    A[constructor] --> B[public props set]
    B --> C[connectedCallback]
    C --> D[render]
    D --> E[renderedCallback]
    E --> F{prop or state<br/>changes?}
    F -->|Yes| D
    F -->|Removed| G[disconnectedCallback]
    D -.->|error in child| H[errorCallback]
```

The classic bug:

```apex
// Infinite render loop — setting reactive state triggers another render
```

renderedCallback() { this.count = this.count + 1; }

```apex
// Correct — guard with a one-shot flag
```

renderedCallback() { if (this.hasInitialised) return; this.hasInitialised = true; this.initThirdPartyChart(); } errorCallback  catches errors from descendant components only — not from the component's own handlers or async callbacks. Those still need try/catch.

**Hook Fires Use for Never do**

constructor() Instance created Initialise private state Touch the DOM, read @api  props connectedCallback() Inserted into DOM Subscribe, fetch, set up Assume children exist renderedCallback() After every render DOM measurement, third-party init Set reactive state unguarded disconnectedCallback() Removed from DOM Unsubscribe, clear timers — errorCallback(err, stack) A descendant threw Boundary logging, fallback UI Swallow silently

## Template directives

```html
<template>
    <template lwc:if={isLoading}>
        <lightning-spinner alternative-text="Loading"></lightning-spinner>
    </template>
    <template lwc:elseif={hasError}>
        <p class="slds-text-color_error">{errorMessage}</p>
    </template>
    <template lwc:else>
        <template for:each={contacts} for:item="contact" for:index="idx">
            <div key={contact.Id} class="slds-box">
                {idx} — {contact.Name}
            </div>
        </template>
        <template iterator:it={contacts}>
            <li key={it.value.Id}>
                {it.value.Name}
            </li>
        </template>
    </template>
</template>
```

Older components use if:true  / if:false , which still work; lwc:if  / lwc:elseif  / lwc:else  are current and more efficient because they do not re-evaluate every branch. The key  must be a stable unique identifier from your data, never the array index. An index key causes wrong-row updates when the list is reordered or filtered — a subtle bug that only appears after a sort. iterator:it  gives you value , index , first  and last , which is how you style the first or last row without extra data.

## Composition and slots

```html
<!-- childCard.html -->
<template>
    <article class="slds-card">
        <header><slot name="title">Default title</slot></header>
        <div class="slds-card__body"><slot></slot></div>
        <footer><slot name="actions"></slot></footer>
    </article>
</template>

<!-- parent.html -->
<c-child-card>
    <h2 slot="title">Account Summary</h2>
    <p>Body content lands in the unnamed slot.</p>
    <lightning-button slot="actions" label="Save"></lightning-button>
</c-child-card>
```

Slotted content belongs to the parent's scope: the parent's CSS and event handlers apply to it, not the child's. This surprises people debugging why a child's styles never reach slotted markup.

## Getters instead of expressions

Templates cannot contain expressions — no {count > 0} , no method calls with arguments. Everything computed goes in a getter. get hasContacts() { return this.contacts && this.contacts.length > 0; } get cardClass() { return this.isSelected ? 'slds-box slds-theme_shade' : 'slds-box'; } get formattedTotal() { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(this.total ?? 0); } Getters run on every render, so keep them cheap. A getter doing heavy computation over a 200-row array is a real performance problem, and the fix is to compute once on data change and store the result. Communication patterns The decision table

**Relationship Mechanism**

Parent → child Public @api  property or method Child → parent CustomEvent

## Parent to child

```html
<!-- parent.html -->
<c-contact-card
    record-id={selectedId}
    variant="compact"
    onselect={handleSelect}>
</c-contact-card>
// parent.js — calling a child's public method
```

handleRefresh() { this.template.querySelector('c-contact-card').refresh();

```apex
    // Several children
    this.template.querySelectorAll('c-contact-card')
        .forEach(card => card.refresh());
}
```

this.template.querySelector  reaches only into this component's own shadow tree, never into a child's internals. That is the shadow boundary working as intended.

## Child to parent: custom events

```apex
// child.js
```

handleRowClick(event) { const contactId = event.currentTarget.dataset.id; this.dispatchEvent(new CustomEvent('contactselect', { detail: { contactId, source: 'list' }, bubbles: false,      // default composed: false      // default })); }

**Relationship Mechanism**

Grandchild → grandparent Event that bubbles, or re-dispatch at each level Unrelated components, same page Lightning Message Service LWC ↔  Aura ↔  Visualforce Lightning Message Service Across pages or users Platform Events via empApi Aura-only legacy pubsub  module

```html
<!-- parent.html — 'on' + lowercase event name -->
<c-contact-list oncontactselect={handleContactSelect}></c-contact-list>
// parent.js
```

handleContactSelect(event) { this.selectedId = event.detail.contactId; } Event naming rules that trip people up: all lowercase, no hyphens, no uppercase, and it must not clash with a standard DOM event name. contactselect  works; contactSelect and contact-select  do not. bubbles  and composed : The interview answer: default to the most restrictive. A composed: true  event can be caught by anything on the page, which makes the component's contract unpredictable and is genuinely hard to debug later. Passing data safely: the detail  payload should carry primitives or a defensive copy. On Lightning Experience the payload is not automatically cloned, so a receiver can mutate your object.

```apex
// Safe
```

detail: { ...this.record }

```apex
// Risky — receiver holds a live reference to your state
```

detail: { record: this.record } Lightning Message Service For components with no DOM relationship. The channel is metadata, which makes the contract explicit and deployable. Config Travels Use bubbles: false, composed: false Direct parent only Default and preferred bubbles: true, composed: false Up within the same shadow tree Deep composition inside one component bubbles: true, composed: true Crosses every shadow boundary to document Avoid — breaks encapsulation

```html
<!-- force-app/main/default/messageChannels/OrderSelected.messageChannel-
```

meta.xml -->

```xml
<?xml version="1.0" encoding="UTF-8"?>
<LightningMessageChannel xmlns="http://soap.sforce.com/2006/04/metadata">
    <masterLabel>Order Selected</masterLabel>
    <isExposed>true</isExposed>
    <description>Fired when a user selects an order in any list
component</description>
    <lightningMessageFields>
        <fieldName>orderId</fieldName>
        <description>Id of the selected order</description>
    </lightningMessageFields>
    <lightningMessageFields>
        <fieldName>source</fieldName>
        <description>Which component published</description>
    </lightningMessageFields>
</LightningMessageChannel>
// Publisher
import { LightningElement, wire } from 'lwc';
import { publish, MessageContext } from 'lightning/messageService';
import ORDER_SELECTED from '@salesforce/messageChannel/OrderSelected__c';
export default class OrderList extends LightningElement {
    @wire(MessageContext) messageContext;
    handleSelect(event) {
        publish(this.messageContext, ORDER_SELECTED, {
            orderId: event.detail.orderId,
            source: 'orderList'
        });
    }
}
// Subscriber
import { LightningElement, wire } from 'lwc';
import {
    subscribe, unsubscribe, MessageContext, APPLICATION_SCOPE
} from 'lightning/messageService';
import ORDER_SELECTED from '@salesforce/messageChannel/OrderSelected__c';
export default class OrderDetail extends LightningElement {
    subscription = null;
    orderId;

@wire(MessageContext) messageContext;
    connectedCallback() {
        if (this.subscription) return;
        this.subscription = subscribe(
            this.messageContext,
            ORDER_SELECTED,
            (message) => { this.orderId = message.orderId; },
            { scope: APPLICATION_SCOPE }     // receive across the whole app
        );
    }
    disconnectedCallback() {
        unsubscribe(this.subscription);      // ALWAYS — leaks otherwise
        this.subscription = null;
    }
}
```

The two things that go wrong: forgetting to unsubscribe (the handler keeps firing against a dead component), and omitting APPLICATION_SCOPE  when the subscriber sits in a different region of the page — the default ACTIVE  scope only delivers within the active area.

## The legacy pubsub module

Aura-era components sometimes use a pubsub.js  utility. It is not an official Salesforce module — it is a sample implementation everyone copied. Know it exists, be able to say why LMS replaced it, and do not write new code with it.

## Communicating without any relationship: empApi

For server-originated events — a long job finishing, another user changing a record — subscribe to a Platform Event. pubsub Lightning Message Service Official No, a sample Yes Contract An arbitrary string A metadata Message Channel Scope Same page region only Configurable, app-wide available Cross-technology LWC only LWC, Aura, Visualforce Verdict Legacy — migrate Current

```javascript
import { subscribe, unsubscribe, onError } from 'lightning/empApi';
```

connectedCallback() { subscribe('/event/Order_Synced__e', -1, (response) => { this.handleServerEvent(response.data.payload); }).then(sub => { this.subscription = sub; }); onError(error => { this.showError('Lost connection to live updates'); }); } disconnectedCallback() { unsubscribe(this.subscription); } The replay Id of -1  means "new events only"; -2  means "everything still in the retention window", which is how you recover missed events after a reconnect.

## Data access

## The hierarchy of options

Work down this list; stop at the first one that fits.

1. Lightning Data Service adapters ( getRecord , createRecord ) — no Apex, shared cache, automatic FLS and sharing.
2. GraphQL wire adapter — no Apex, multiple related objects in one trip.
3. Cacheable Apex ( @AuraEnabled(cacheable=true) ) — read-only, cached, needs a class.
4. Imperative Apex — writes, complex logic, anything transactional. Each step down costs you code to write, test, and secure. Most teams reach for Apex first out of habit.
## Wire versus imperative

```javascript
import { LightningElement, api, wire } from 'lwc';
import getContacts from '@salesforce/apex/ContactController.getContacts';
export default class ContactList extends LightningElement {
    @api recordId;
    contacts;
    error;

// WIRE — reactive, cached, declarative
    @wire(getContacts, { accountId: '$recordId' })
    wiredContacts({ data, error }) {
        if (data) {
            this.contacts = data;
            this.error = undefined;
        } else if (error) {
            this.error = this.reduceError(error);
            this.contacts = undefined;
        }
    }
}
```

The $  prefix is what makes a parameter reactive: '$recordId'  re-invokes the wire whenever recordId  changes. Without it, the string 'recordId'  is passed as a literal — a common and confusing bug.

```javascript
// IMPERATIVE — you control when, and you can await it
import getContacts from '@salesforce/apex/ContactController.getContacts';
async handleSearch() {
    this.isLoading = true;
    try {
        this.contacts = await getContacts({ accountId: this.recordId });
        this.error = undefined;
    } catch (err) {
        this.error = this.reduceError(err);
    } finally {
        this.isLoading = false;
    }
}
```

## Wire Imperative

## Invocation Automatic, on parameter change You call it

Caching Yes, if cacheable=true Yes, if cacheable=true Can perform DML No — cacheable  methods are read-only Yes Error handling In the wire handler try/catch Loading state You track it manually Natural with async/await Best for Displaying data tied to a record User-initiated actions

A wired Apex method must be cacheable=true , which means it cannot perform DML. Any save, delete or side effect is imperative by definition.

## Lightning Data Service

The best option when it fits, because it needs no Apex at all and keeps a shared cache across every component on the page.

```javascript
import { LightningElement, api, wire } from 'lwc';
import { getRecord, getFieldValue, updateRecord } from
```

'lightning/uiRecordApi';

```javascript
import NAME_FIELD from '@salesforce/schema/Account.Name';
import REVENUE_FIELD from '@salesforce/schema/Account.AnnualRevenue';
const FIELDS = [NAME_FIELD, REVENUE_FIELD];
export default class AccountSummary extends LightningElement {
    @api recordId;
    @wire(getRecord, { recordId: '$recordId', fields: FIELDS })
    account;
    get name()    { return getFieldValue(this.account.data, NAME_FIELD); }
    get revenue() { return getFieldValue(this.account.data, REVENUE_FIELD); }
    async handleSave() {
        const fields = {
            Id: this.recordId,
            [NAME_FIELD.fieldApiName]: this.draftName
        };
        try {
            await updateRecord({ fields });
            this.showToast('Saved', 'Account updated', 'success');
            // No refresh needed — LDS updates every component using this
record
        } catch (error) {
            this.showError(error);
        }
    }
}
```

Importing fields from @salesforce/schema  gives you referential integrity: if someone tries to delete the field, the deployment fails rather than the page breaking silently at runtime. That is a real argument for LDS over Apex.

fields  versus optionalFields : a field the user cannot access causes the whole getRecord  to error when listed in fields , but is silently omitted when listed in optionalFields . Use optionalFields  when field access varies by profile. The standard adapters worth knowing Picklists with a record type dependency: Adapter Module Use getRecord lightning/uiRecordApi One record with fields getRecords lightning/uiRecordApi Several records in one call createRecord  / updateRecord  / deleteRecord lightning/uiRecordApi DML without Apex getFieldValue  / getFieldDisplayValue lightning/uiRecordApi Safe field extraction getObjectInfo lightning/uiObjectInfoApi Metadata, record types, field describes getPicklistValues lightning/uiObjectInfoApi Dependent picklists getListUi lightning/uiListApi List view data getRelatedListRecords lightning/uiRelatedListApi Related list data graphql lightning/uiGraphQLApi Arbitrary graph NavigationMixin lightning/navigation Navigate to records, pages, URLs ShowToastEvent lightning/platformShowToastEvent Toasts MessageContext lightning/messageService LMS subscribe lightning/empApi Platform Events

```javascript
import { getObjectInfo, getPicklistValues } from 'lightning/uiObjectInfoApi';
import CASE_OBJECT from '@salesforce/schema/Case';
import STATUS_FIELD from '@salesforce/schema/Case.Status';
@wire(getObjectInfo, { objectApiName: CASE_OBJECT })
```

caseInfo;

```apex
@wire(getPicklistValues, {
    recordTypeId: '$caseInfo.data.defaultRecordTypeId',
    fieldApiName: STATUS_FIELD
})
```

statusValues; The chained wire — one adapter's output feeding another's reactive parameter — is a pattern worth recognising.

## Refreshing the cache

The most common LWC bug report: "I saved the record but the list still shows the old data."

```javascript
import { refreshApex } from '@salesforce/apex';
import { notifyRecordUpdateAvailable } from 'lightning/uiRecordApi';
export default class ContactList extends LightningElement {
    wiredResult;      // keep the whole wire result, not just the data
    @wire(getContacts, { accountId: '$recordId' })
    wiredContacts(result) {
        this.wiredResult = result;                 // needed for refreshApex
        if (result.data) this.contacts = result.data;
    }
    async handleDelete(event) {
        await deleteContact({ contactId: event.detail.id });   // imperative
Apex
        await refreshApex(this.wiredResult);                   // re-runs the
wire
    }
    async handleRecordChangedElsewhere(recordId) {
        // Tell LDS this record is stale so every component refreshes
        await notifyRecordUpdateAvailable([{ recordId }]);
    }
}
```

The rules: refreshApex  works only on a wired Apex result, and only if you kept the whole result object. Changes made through updateRecord  refresh LDS automatically — no manual call needed. Changes made through imperative Apex do not invalidate the LDS cache. Call notifyRecordUpdateAvailable  so other components see the change. getRecordNotifyChange  is the older name for the same idea; notifyRecordUpdateAvailable  is current.

## Error shape

Apex and LDS errors arrive in different shapes, which is why every project ends up with a reducer: reduceError(error) { if (Array.isArray(error?.body)) { return error.body.map(e => e.message).join(', ');   // page-level errors } if (typeof error?.body?.message === 'string') { return error.body.message;                          // AuraHandledException } if (error?.body?.output?.errors?.length) { return error.body.output.errors.map(e => e.message).join(', ');  // LDS } if (error?.body?.output?.fieldErrors) { return Object.values(error.body.output.fieldErrors) .flat().map(e => e.message).join(', '); } return error?.message ?? 'Unknown error'; } The fieldErrors  branch is the one people miss, and it is exactly where a validation rule message lands on a failed updateRecord .

## GraphQL and the UI API

## Why it exists in LWC

Without it, showing an Account with its Contacts and open Opportunities means either three chained wires — each waiting for the previous one's Id — or an Apex controller you now have to test, secure and maintain. GraphQL fetches the whole graph in one trip with no Apex.

```javascript
import { LightningElement, api, wire } from 'lwc';
import { gql, graphql } from 'lightning/uiGraphQLApi';
export default class AccountOverview extends LightningElement {
    @api recordId;
    account;
    errors;
    @wire(graphql, { query: '$query', variables: '$variables' })
    handleResult({ data, errors }) {
        if (data) {
            const node = data.uiapi.query.Account.edges[0]?.node;
            this.account = node && {
                name: node.Name.value,
                revenue: node.AnnualRevenue?.displayValue,
                contacts: node.Contacts?.edges.map(e => ({
                    id: e.node.Id,
                    name: e.node.Name.value,
                    email: e.node.Email?.value
                })) ?? []
            };
        }
        this.errors = errors;
    }
    get query() {
        return gql`
            query accountDetail($recordId: ID) {
                uiapi {
                    query {
                        Account(where: { Id: { eq: $recordId } }) {
                            edges {
                                node {
                                    Id
                                    Name { value }
                                    AnnualRevenue { value displayValue }
                                    Contacts(first: 10) {

edges {
                                            node {
                                                Id
                                                Name { value }
                                                Email { value }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        `;
    }
    get variables() {
        return { recordId: this.recordId };
    }
}
```

## The three things that trip people up

1. Scalars are objects. Every field returns { value, displayValue } , never a bare value. node.Name              // { value: 'Acme', displayValue: null } node.Name.value        // 'Acme' node.AnnualRevenue.displayValue   // ' ₹ 10,00,000' — locale-formatted, free
2. edges  / node  everywhere. The Relay connection shape is verbose but carries pageInfo  cursors and totalCount .
3. The query must be a getter or a constant, and variables must be reactive via '$variables' . Putting the query inline in the decorator with interpolated values silently fails to update.
## Pagination that actually scales

get variables() { return { recordId: this.recordId, cursor: this.endCursor }; } handleResult({ data }) { if (!data) return; const conn = data.uiapi.query.Contact; this.rows = [...this.rows, ...conn.edges.map(e => e.node)]; this.endCursor = conn.pageInfo.endCursor; this.hasMore = conn.pageInfo.hasNextPage; } Cursor pagination avoids the re-scan cost of SOQL OFFSET  and its 2,000-row ceiling — the right answer for an infinite-scroll list.

## When GraphQL is the wrong choice

The honest positioning for an interview: GraphQL removes Apex for read-only display of related data. It is not a replacement for the application's query layer, and saying so is more credible than presenting it as universal.

## Navigation

```javascript
import { NavigationMixin } from 'lightning/navigation';
export default class Nav extends NavigationMixin(LightningElement) {
    goToRecord(recordId) {
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
Need Use instead
Write data updateRecord  or imperative Apex
Business logic before returning Apex
Complex aggregates Apex with SOQL
More rows than the UI API allows Apex
Transform or enrich the payload Apex
A single record with known fields getRecord  — simpler

attributes: { recordId, objectApiName: 'Account', actionName:
'view' }
        });
    }
    goToNewRecordWithDefaults() {
        const defaults = encodeDefaultFieldValues({
            AccountId: this.recordId,
            Subject: 'Follow-up'
        });
        this[NavigationMixin.Navigate]({
            type: 'standard__objectPage',
            attributes: { objectApiName: 'Case', actionName: 'new' },
            state: { defaultFieldValues: defaults }
        });
    }
    async copyLink(recordId) {
        const url = await this[NavigationMixin.GenerateUrl]({
            type: 'standard__recordPage',
            attributes: { recordId, actionName: 'view' }
        });
        await navigator.clipboard.writeText(window.location.origin + url);
    }
}
```

GenerateUrl  rather than string-building a URL is the correct pattern — it works across Lightning Experience, Experience Cloud and mobile, where hand-built URLs break.

## Toasts and other platform events

```javascript
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
```

this.dispatchEvent(new ShowToastEvent({ title: 'Saved', message: 'Account {0} was updated. {1}', messageData: ['Acme', { url: '/lightning/r/001.../view', label: 'View it' }], variant: 'success',        // success | error | warning | info mode: 'dismissable'        // dismissable | pester | sticky })); Toasts do not render in Experience Cloud sites the same way they do in Lightning Experience — for portal components, build an inline message region instead. That environmental difference is a good detail to raise unprompted.

## LWC → async Apex → back to LWC

The hardest UX problem in LWC: the user clicks a button, work happens in a separate transaction minutes later, and the component has to find out.

## The three round-trip patterns

```mermaid
flowchart TD
    A[User clicks] --> B[Imperative Apex<br/>enqueues job, returns jobId]
    B --> C{How does LWC<br/>learn it finished?}
    C --> D[Poll AsyncApexJob<br/>simple, costly, laggy]
    C --> E[Platform Event + empApi<br/>push, instant, scales]
    C --> F[Continuation<br/>only if user waits inline]
```

## Pattern 1 — polling

```javascript
public with sharing class BulkProcessController {
    @AuraEnabled
    public static Id startProcessing(List<Id> recordIds) {
        if (recordIds == null || recordIds.isEmpty()) {
            throw new AuraHandledException('Select at least one record');
        }
        return System.enqueueJob(new BulkProcessJob(new Set<Id>(recordIds)));
    }
    @AuraEnabled
    public static JobStatusDto getJobStatus(Id jobId) {
        AsyncApexJob job = [
            SELECT Id, Status, NumberOfErrors, JobItemsProcessed,
                   TotalJobItems, ExtendedStatus
            FROM AsyncApexJob WHERE Id = :jobId
        ];
        return new JobStatusDto(job);
Pattern Latency Cost Use when
Polling 2–5 s lag An API call per tick
per user
Small user counts, simple
needs
Platform Event +
empApi
Near-
instant
One event per job The default for real work
Continuation Inline None extra A callout the user waits on,
under 120 s

}
    public class JobStatusDto {
        @AuraEnabled public String status;
        @AuraEnabled public Integer processed;
        @AuraEnabled public Integer total;
        @AuraEnabled public Boolean isFinished;
        @AuraEnabled public String errorMessage;
        public JobStatusDto(AsyncApexJob job) {
            this.status    = job.Status;
            this.processed = job.JobItemsProcessed;
            this.total     = job.TotalJobItems;
            this.isFinished = new Set<String>{'Completed','Failed','Aborted'}
                                  .contains(job.Status);
            this.errorMessage = job.ExtendedStatus;
        }
    }
}
import startProcessing from
```

'@salesforce/apex/BulkProcessController.startProcessing'; import getJobStatus from '@salesforce/apex/BulkProcessController.getJobStatus';

```javascript
export default class BulkProcessor extends LightningElement {
    jobId;
    status;
    progress = 0;
    pollTimer;
    attempts = 0;
    async handleStart() {
        try {
            this.jobId = await startProcessing({ recordIds: this.selectedIds
});
            this.startPolling();
        } catch (error) {
            this.showError(error);
        }
    }
    startPolling() {
        this.attempts = 0;
        this.pollTimer = setInterval(async () => {
            this.attempts++;

// Always bound the polling — otherwise a stuck job polls forever
            if (this.attempts > 60) {
                this.stopPolling();
                this.showError('Job is taking longer than expected');
                return;
            }
            try {
                const result = await getJobStatus({ jobId: this.jobId });
                this.status = result.status;
                this.progress = result.total
                    ? Math.round((result.processed / result.total) * 100)
                    : 0;
                if (result.isFinished) {
                    this.stopPolling();
                    if (result.status === 'Completed') {
                        await refreshApex(this.wiredResult);
                    } else {
                        this.showError(result.errorMessage);
                    }
                }
            } catch (error) {
                this.stopPolling();
                this.showError(error);
            }
        }, 3000);
    }
    stopPolling() {
        clearInterval(this.pollTimer);
        this.pollTimer = null;
    }
    disconnectedCallback() {
        this.stopPolling();    // essential — a timer outliving the component
leaks
    }
}
```

The two non-negotiables: bound the attempts, and clear the timer in disconnectedCallback . A leaked setInterval  keeps calling Apex after the user navigates away.

## Pattern 2 — Platform Event push

The better answer, and the one to give in an interview.

```javascript
public class BulkProcessJob implements Queueable, Finalizer {
    private Set<Id> recordIds;
    private String requestKey;     // ties the event back to this user's
request
    public BulkProcessJob(Set<Id> recordIds, String requestKey) {
        this.recordIds = recordIds;
        this.requestKey = requestKey;
    }
    public void execute(QueueableContext ctx) {
        System.attachFinalizer(this);
        ProcessingService.run(recordIds);
    }
    public void execute(FinalizerContext ctx) {
        Boolean ok = ctx.getResult() == ParentJobResult.SUCCESS;
        // Published from the Finalizer, so it survives a rollback in
execute()
        EventBus.publish(new Job_Complete__e(
            Request_Key__c = requestKey,
            Job_Id__c      = ctx.getRequestId(),
            Status__c      = ok ? 'Success' : 'Failed',
            Message__c     = ok ? null :
ctx.getException()?.getMessage()?.left(255),
            Record_Count__c = recordIds.size()
        ));
    }
}
import { subscribe, unsubscribe, onError } from 'lightning/empApi';
import { refreshApex } from '@salesforce/apex';
export default class BulkProcessor extends LightningElement {
    subscription;
    requestKey;
    isProcessing = false;
    connectedCallback() {
        subscribe('/event/Job_Complete__e', -1, (response) => {

const payload = response.data.payload;
            // Filter — every subscriber receives every event
            if (payload.Request_Key__c !== this.requestKey) return;
            this.isProcessing = false;
            if (payload.Status__c === 'Success') {
                this.showToast('Done', `${payload.Record_Count__c} records
processed`, 'success');
                refreshApex(this.wiredResult);
            } else {
                this.showError(payload.Message__c);
            }
        }).then(sub => { this.subscription = sub; });
        onError(error => {
            // Streaming dropped — fall back to polling rather than leaving
the user stuck
            this.startPolling();
        });
    }
    disconnectedCallback() {
        unsubscribe(this.subscription);
    }
    async handleStart() {
        this.requestKey = crypto.randomUUID();
        this.isProcessing = true;
        await startProcessing({ recordIds: this.selectedIds, requestKey:
this.requestKey });
    }
}
```

Three details that separate a working implementation from a demo:

1. Filter by a request key. Every subscriber on every user's browser receives every event on that channel. Without a filter, user A sees user B's completion toast.
2. Publish from the Finalizer, not from execute . If execute  throws, its DML and any event published with default behaviour roll back — the Finalizer runs in a fresh transaction.
3. Handle onError . The streaming connection can drop. Falling back to polling keeps the UI honest.
## Pattern 3 — Continuation

Only when the user is genuinely waiting on a callout result inline.

```apex
@AuraEnabled(continuation=true cacheable=true)
public static Object getExternalQuote(String sku) {
    Continuation con = new Continuation(60);
    con.continuationMethod = 'processQuote';
    con.state = sku;
    HttpRequest req = new HttpRequest();
    req.setMethod('GET');
    req.setEndpoint('callout:Pricing_API/quote?sku=' +
EncodingUtil.urlEncode(sku, 'UTF-8'));
    con.addHttpRequest(req);
    return con;
}
@AuraEnabled(cacheable=true)
public static Object processQuote(List<String> labels, Object state) {
    HttpResponse res = Continuation.getResponse(labels[0]);
    if (res.getStatusCode() != 200) {
        throw new AuraHandledException('Pricing service unavailable');
    }
    return QuoteParser.parse(res.getBody());
}
```

From JavaScript it looks like any other imperative call — await getExternalQuote({ sku }) . The async machinery is invisible. Remember the restriction: no DML before returning the Continuation.

## Choosing between them

## Question Answer

Is the user waiting on a screen right now? Yes and it's a callout → Continuation Will the work take minutes? → Queueable/Batch + Platform Event Many concurrent users? → Platform Event, not polling Is streaming unavailable in this context? → Polling with bounded attempts Does another user need to see the result? → Platform Event

## SLDS, base components and styling

## The order of preference

1. Base Lightning components — accessible, themed, and maintained by Salesforce.
2. SLDS utility classes — spacing, grid, typography, colour.
3. SLDS styling hooks — CSS custom properties for controlled customisation.
4. Custom CSS — last resort, and it cannot reach inside a base component anyway.
## The utility classes worth memorising

```html
<!-- Spacing: slds-{p|m}-{direction}_{size} -->
<div class="slds-p-around_medium slds-m-bottom_large">
<div class="slds-p-horizontal_small slds-m-top_x-small">
<!-- sizes: none, xxx-small, xx-small, x-small, small, medium, large, x-
large, xx-large -->
<!-- Grid -->
<div class="slds-grid slds-wrap slds-gutters">
    <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2 slds-large-
size_1-of-3">
</div>
<!-- Alignment -->
<div class="slds-grid slds-grid_align-spread slds-grid_vertical-align-
center">
<!-- Text -->
<p class="slds-text-heading_medium">
<p class="slds-text-body_small slds-text-color_weak">
<p class="slds-text-color_error">
<p class="slds-truncate" title="Full text for the tooltip">
<!-- Visibility -->
<span class="slds-assistive-text">Screen-reader only</span>
<div class="slds-hide">
The responsive grid classes ( slds-medium-size_ , slds-large-size_ ) are how a
component behaves properly on the Salesforce mobile app without media queries.

Base components you should reach for first
<!-- Whole edit form with validation and FLS, no Apex -->
<lightning-record-edit-form
    record-id={recordId}
    object-api-name="Account"
    onsuccess={handleSuccess}
    onerror={handleError}>
    <lightning-messages></lightning-messages>
    <lightning-input-field field-name="Name"></lightning-input-field>
    <lightning-input-field field-name="AnnualRevenue"></lightning-input-
field>
    <lightning-button type="submit" variant="brand" label="Save"></lightning-
button>
</lightning-record-edit-form>
lightning-messages  is what surfaces validation-rule errors inside the form. Omitting it is
why "my validation rule fires but the user sees nothing" happens.
Datatable with inline editing
const COLUMNS = [
    { label: 'Name', fieldName: 'Name', editable: true, sortable: true },
    { label: 'Revenue', fieldName: 'AnnualRevenue', type: 'currency',
      typeAttributes: { currencyCode: 'INR' }, editable: true },
    { label: 'Owner', fieldName: 'ownerName' },
Component Replaces
lightning-record-form An entire CRUD form, zero code
lightning-record-edit-form A form where you control the layout
lightning-record-view-form A read-only display with FLS respected
lightning-datatable A sortable, inline-editable table
lightning-input  / combobox  / dual-listbox Custom form controls
lightning-spinner A loading indicator
lightning-card Section container
lightning-tabset Tabs
lightning-modal A dialog, as a proper modal component

{ type: 'action', typeAttributes: { rowActions: ACTIONS } }
];
async handleSave(event) {
    const records = event.detail.draftValues.map(draft => ({
        fields: { ...draft }
    }));
    try {
        await Promise.all(records.map(rec => updateRecord(rec)));
        this.draftValues = [];               // clears the draft banner
        await refreshApex(this.wiredResult);
        this.showToast('Saved', `${records.length} records updated`,
'success');
    } catch (error) {
        this.showError(error);
    }
}
Clearing draftValues  is what dismisses the "unsaved changes" bar. Forgetting it leaves
the user staring at a banner after a successful save.
Styling hooks
Shadow DOM means your CSS cannot reach inside a base component. Styling hooks are
the supported way in.
/* myComponent.css */
:host {
    --slds-c-card-color-background: var(--lwc-colorBackgroundAlt);
    --slds-c-button-brand-color-background: #0b5cab;
    display: block;
}
/* Your own markup styles normally */
.summary-row {
    display: flex;
    justify-content: space-between;
    padding: var(--lwc-spacingSmall, 0.75rem);
}
::part()  is supported for base components that expose parts. What does not work, and
should never be attempted: ::shadow , /deep/ , or reaching into lightning-*  internals
with descendant selectors. Those either fail or break on the next platform release.

Accessibility
Not optional — a genuine differentiator in a design review.
<!-- Label every interactive element -->
<lightning-button-icon icon-name="utility:delete"
    alternative-text="Delete contact"
    title="Delete contact">
</lightning-button-icon>
<!-- Announce dynamic changes -->
<div aria-live="polite" class="slds-assistive-text">{statusMessage}</div>
<!-- Associate errors with inputs -->
<lightning-input label="Email" type="email" required
    message-when-value-missing="Email is required">
</lightning-input>
Base components handle most of this for you, which is the strongest practical argument
for using them over hand-rolled markup.
Third-party libraries
import { loadScript, loadStyle } from 'lightning/platformResourceLoader';
import CHART_JS from '@salesforce/resourceUrl/chartjs';
renderedCallback() {
    if (this.chartInitialised) return;
    this.chartInitialised = true;
    loadScript(this, CHART_JS + '/chart.min.js')
        .then(() => this.initChart())
        .catch(error => this.showError(error));
}
The chartInitialised  guard is mandatory — renderedCallback  fires on every render,
and loading the script repeatedly is a real bug.
Locker Service (and its successor, Lightning Web Security) restricts what third-party
libraries can do: no eval , restricted DOM access, wrapped globals. A library that works in
a plain browser may not work here, and that is worth testing before committing to it.

Errors, performance, security and testing
Error boundaries
// errorBoundary.js — wraps children so one failure does not blank the page
import { LightningElement } from 'lwc';
export default class ErrorBoundary extends LightningElement {
    hasError = false;
    message;
    errorCallback(error, stack) {
        this.hasError = true;
        this.message = error?.message ?? 'Something went wrong';
        logToServer({ message: this.message, stack });   // fire and forget
    }
    handleRetry() {
        this.hasError = false;
        this.message = undefined;
    }
}
errorCallback  catches errors thrown by descendants during their lifecycle or render
— not errors in your own event handlers, promise rejections, or setTimeout  callbacks.
Those need explicit try/catch, and forgetting that is why "I added an error boundary and it
still crashes" happens.
Performance
The main costs, in rough order:

// Bad — recomputes on every render, for every row
get enrichedRows() {
    return this.rows.map(r => ({
        ...r,
        total: this.calculateTotal(r),
        badge: this.deriveBadge(r)
    }));
}
// Good — compute once when the data actually changes
set rows(value) {
    this._rows = value;
    this._enriched = value.map(r => ({
        ...r, total: this.calculateTotal(r), badge: this.deriveBadge(r)
    }));
}
get enrichedRows() { return this._enriched; }
Debounce user input so you are not calling Apex on every keystroke:
handleSearchChange(event) {
    const term = event.target.value;
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => { this.searchTerm = term; }, 300);
}
disconnectedCallback() {
    clearTimeout(this.debounceTimer);
}
Cost Fix
Expensive getters running every render Compute once on data change, store the result
Large lists rendered at once Paginate, or render a window of rows
@track  on big objects Use immutable reassignment instead
Waterfalling wires GraphQL or one Apex call
Non-cacheable Apex for read data Add cacheable=true
Unbounded polling Platform Events
Re-querying in renderedCallback Move to connectedCallback  with a guard

Security
The most important point, and one candidates routinely miss: an @AuraEnabled  method
is a public API. Any authenticated user can call it directly, with any parameters, regardless
of what your UI allows. The component is not a security boundary.
// Wrong — runs in system mode, returns everything
@AuraEnabled(cacheable=true)
public static List<Account> getAccounts() {
    return [SELECT Id, Name, AnnualRevenue FROM Account];
}
// Right — sharing enforced, FLS enforced, input validated, output bounded
@AuraEnabled(cacheable=true)
public static List<Account> getAccounts(String industry) {
    if (String.isBlank(industry)) {
        throw new AuraHandledException('Industry is required');
    }
    return [
        SELECT Id, Name, AnnualRevenue
        FROM Account
        WHERE Industry = :industry
        WITH USER_MODE
        LIMIT 200
    ];
}
Other rules:
Never build a query by concatenating a parameter — bind it, or use
Database.queryWithBinds .
Never return more data than the UI displays; the browser can read everything you
send.
AuraHandledException  with an explicit message, so raw class names and stack
traces do not reach the client.
Never use innerHTML  or lwc:dom="manual"  with user-supplied content — that is an
XSS vector.
Testing with Jest
import { createElement } from 'lwc';
import ContactList from 'c/contactList';
import getContacts from '@salesforce/apex/ContactController.getContacts';
jest.mock(

'@salesforce/apex/ContactController.getContacts',
    () => ({ default: jest.fn() }),
    { virtual: true }
);
const MOCK_CONTACTS = [
    { Id: '003000000000001', Name: 'Ada Lovelace', Email: 'ada@example.com'
},
    { Id: '003000000000002', Name: 'Alan Turing', Email: 'alan@example.com' }
];
describe('c-contact-list', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });
    it('renders a row per contact', async () => {
        getContacts.mockResolvedValue(MOCK_CONTACTS);
        const element = createElement('c-contact-list', { is: ContactList });
        element.recordId = '001000000000001';
        document.body.appendChild(element);
        await Promise.resolve();           // let the promise chain flush
        const rows = element.shadowRoot.querySelectorAll('[data-id="contact-
row"]');
        expect(rows.length).toBe(2);
        expect(rows[0].textContent).toContain('Ada Lovelace');
    });
    it('dispatches contactselect when a row is clicked', async () => {
        getContacts.mockResolvedValue(MOCK_CONTACTS);
        const element = createElement('c-contact-list', { is: ContactList });
        document.body.appendChild(element);
        await Promise.resolve();
        const handler = jest.fn();
        element.addEventListener('contactselect', handler);
        element.shadowRoot.querySelector('[data-id="contact-row"]').click();
        expect(handler).toHaveBeenCalled();

expect(handler.mock.calls[0]
[0].detail.contactId).toBe('003000000000001');
    });
    it('shows an error message when Apex rejects', async () => {
        getContacts.mockRejectedValue({ body: { message: 'Access denied' }
});
        const element = createElement('c-contact-list', { is: ContactList });
        document.body.appendChild(element);
        await Promise.resolve();
        expect(element.shadowRoot.querySelector('.error').textContent)
            .toContain('Access denied');
    });
});
Testing a wire adapter uses the emitter from @salesforce/sfdx-lwc-jest :
import { registerApexTestWireAdapter } from '@salesforce/sfdx-lwc-jest';
const adapter = registerApexTestWireAdapter(getContacts);
// In the test
adapter.emit(MOCK_CONTACTS);
await Promise.resolve();
// ...assert
adapter.error();     // simulate the error branch
The patterns that matter: await Promise.resolve()  after anything async so the DOM
settles, data-id  attributes as test selectors rather than CSS classes that designers will
change, and a test for the error branch — which is the one most suites skip entirely.
Questions and practice scenarios
Tier 1 — fundamentals
Q. When do you need @track ? Only when mutating an object or array in place.
Reassignment is reactive without it. Prefer immutable updates and skip @track  entirely.
Q. Why does @wire(getContacts, { accountId: 'recordId' })  never update?
Missing the $ . Without it the literal string 'recordId'  is passed as the parameter.
'$recordId'  makes it reactive.
Q. Can a wired Apex method perform DML? No. Wired methods must be
cacheable=true , which forbids DML. Any write is imperative.

Q. What are the event naming rules? All lowercase, no hyphens, no camelCase, and not a
standard DOM event name. Handled in markup as on  plus the name.
Q. Difference between bubbles  and composed ? bubbles  travels up within a shadow
tree; composed  crosses shadow boundaries. Default both to false — the most restrictive
option is the right default.
Q. What can this.template.querySelector  reach? Only this component's own shadow
tree. Never a child component's internals — that is the shadow boundary working
correctly.
Q. Why does the key  in for:each  matter? It identifies rows across re-renders. Using
the array index causes wrong-row updates after a sort or filter.
Tier 2 — applied
Q. A user saves a record but the list still shows stale data. Walk me through the causes.
Three possibilities: the data came from wired Apex and you did not call refreshApex  (and
did not keep the full wire result); the save went through imperative Apex, which does not
invalidate the LDS cache, so you need notifyRecordUpdateAvailable ; or
cacheable=true  served a cached response and nothing signalled it was stale.
Q. Your renderedCallback  causes an infinite loop. Why and how do you fix it? It sets
reactive state, which triggers a render, which calls renderedCallback  again. Guard with a
one-shot boolean, or move the logic to connectedCallback  if it does not need the DOM.
Q. Two sibling components need to talk. Options? Lift the state to their common parent
and pass it down (simplest and preferred); or Lightning Message Service if they have no
shared parent. Not the legacy pubsub  module — it is a copied sample, not a platform
feature.
Q. Your LMS subscriber does not receive messages. Two likely causes? Missing
APPLICATION_SCOPE  when the subscriber is outside the active page region, or
subscribing without checking for an existing subscription so the component subscribed
twice and then unsubscribed itself.
Q. How do you show progress for a Batch job launched from LWC? Return the
AsyncApexJob  Id from the imperative call. Then either poll JobItemsProcessed  /
TotalJobItems  with bounded attempts, or publish a Platform Event from finish  and
subscribe with empApi . Name the event approach as preferred and say why: polling costs
an API call per user per tick and lags by the interval.
Q. A component leaks — CPU stays high after navigating away. Diagnose. An uncleaned
setInterval , setTimeout , LMS subscription or empApi  subscription. Everything set up
in connectedCallback  must be torn down in disconnectedCallback .

Q. Your custom CSS does not affect a lightning-input . Why? Shadow DOM
encapsulation. Use SLDS styling hooks (CSS custom properties) on :host , or ::part()
where exposed. ::shadow  and /deep/  do not work and should not be attempted.
Tier 3 — design
Q. When do you build a custom component instead of using lightning-record-form ?
When you need layout control the form cannot give, conditional fields based on non-field
state, cross-object data in one view, or a non-standard save flow. If it is a straightforward
CRUD form, the base component is fewer lines, accessible by default, and respects FLS
without you writing anything.
Q. A component is used on a record page, in a community, and in the mobile app. What
changes? Toasts behave differently in Experience Cloud; guest users have restricted
object access so getRecord  may fail where it works internally; mobile has narrower
viewports needing the responsive SLDS grid; and NavigationMixin  handles the context
differences that a hand-built URL would not. Design for the most restrictive context.
Q. Your team has 60 components and shared logic is copy-pasted. How do you fix it?
Three mechanisms, used together: an LWC service module (a plain .js  file exporting
functions) for pure logic; a base component others extend for shared UI behaviour; and a
shared Apex service layer so the server-side logic is not duplicated either. The hard part is
not the mechanism — it is agreeing the boundary and enforcing it in review.
Q. Argue for and against putting all data access in GraphQL. For: no Apex to write, test
or secure; automatic CRUD/FLS/sharing; formatted display values; one round trip for a
graph; fewer bespoke endpoints. Against: read-only, narrower aggregate support, UI API
row limits, no business logic or transformation, a newer surface with a smaller community,
and a team skill gap. Defensible position: GraphQL for read-only display, Apex where logic
or writes are involved.
Q. How do you decide between polling and streaming for job status, for an org with
5,000 users? Streaming, decisively — polling at 5,000 concurrent users is thousands of
API calls per minute for data that is usually unchanged. But name the operational cost:
Platform Event delivery allocations, the need to filter by a request key so users do not see
each other's events, and a polling fallback for when the streaming connection drops.
Tier 4 — genuinely ambiguous
A component works but a senior developer says the architecture is wrong. Your
manager wants it shipped Friday. What do you do?
Your org has 200 components, no Jest tests, and a team that says tests slow them
down. Where do you start?

A component performs badly only for one customer, who has 50× more data than
anyone else. Do you optimise for them?
Marketing wants a component that matches their brand exactly, which means
overriding SLDS extensively. What do you tell them?
Practice scenarios
Scenario A — Searchable, paginated contact list with row selection.
Requirements: debounced search, server-side pagination, emit an event on row click,
show a spinner, handle the empty and error states.
The traps: debouncing the input rather than calling Apex per keystroke; using a stable
key ; clearing the timer in disconnectedCallback ; and handling "no results" distinctly
from "error".
Scenario B — A component on a record page that refreshes when the record changes
anywhere.
import { getRecord } from 'lightning/uiRecordApi';
@wire(getRecord, { recordId: '$recordId', fields: FIELDS })
wiredRecord({ data, error }) {
    if (data) this.applyRecord(data);
}
The trap: LDS handles this automatically for changes made via updateRecord , but not for
changes made by imperative Apex elsewhere. That path needs
notifyRecordUpdateAvailable .
Scenario C — Launch a bulk job, show progress, refresh the list on completion.
The full pattern from the async section: imperative Apex returns a job Id, the job publishes
a Platform Event from its Finalizer, empApi  receives it, the component filters by request
key, then calls refreshApex . The traps are filtering by request key, publishing from the
Finalizer rather than execute , and unsubscribing on disconnect.
Scenario D — Two components on different parts of a page staying in sync.
LMS with a metadata Message Channel, APPLICATION_SCOPE , a guard against double
subscription, and unsubscribe  in disconnectedCallback . If they happen to share a
parent, lifting state up is simpler and should be preferred — reaching for LMS when a
shared parent exists is over-engineering.
```
