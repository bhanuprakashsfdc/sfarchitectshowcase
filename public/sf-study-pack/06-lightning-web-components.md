# R06: Lightning Web Components — Complete Refresher

> Lifecycle, reactivity, decorators, communication, data access (LDS, wire, GraphQL, Apex), performance, security (LWS), testing with Jest and reusable component design.

> **How to use this guide:** You were the LWC SME across enterprise releases and built the first LWC in enterprise delivery — expect "explain it like a lead" questions: reuse, performance, and architecture.

---

# 1. LWC Fundamentals

| File | Purpose |
| --- | --- |
| myComp.html | Template (root <template>) |
| myComp.js | Class extending LightningElement |
| myComp.js-meta.xml | API version, isExposed, targets, design attributes |
| myComp.css | Scoped styles (Shadow DOM) |
| __tests__/myComp.test.js | Jest tests |
| Extra .js / .html files | Helpers, multiple templates via render() |

| Aura | LWC |
| --- | --- |
| Proprietary component model | Web standards: Custom Elements, Shadow DOM, ES modules |
| Two-way binding by default | One-way data flow; events up |
| Heavier runtime | Faster, smaller, native browser features |
| Can contain LWC | Cannot contain Aura |
| Still needed for | Some legacy features — most gaps closed (utility bar, quick actions, overrides now supported by LWC) |

# 2. Template Directives

```html
<template>
    <template lwc:if={isLoading}><lightning-spinner alternative-text="Loading"></lightning-spinner></template>
    <template lwc:elseif={hasError}><c-error-panel errors={error}></c-error-panel></template>
    <template lwc:else>
        <template for:each={orders} for:item="order">
            <c-order-tile key={order.Id} order={order} onselect={handleSelect}></c-order-tile>
        </template>
        <template iterator:it={lines}>
            <li key={it.value.Id} class={it.value.cssClass}> {it.value.Name}<template lwc:if={it.last}> (last)</template>
        </li>
    </template>
</template>
<input lwc:ref="searchBox" onkeyup={handleKey} />
<c-dynamic-host lwc:spread={childProps}></c-dynamic-host>
<lwc:component lwc:is={dynamicCtor}></lwc:component>
</template>
```

| Directive | Note |
| --- | --- |
| lwc:if / lwc:elseif / lwc:else | Replaces if:true/if:false (deprecated, still works) |
| for:each + key | Key must be unique string/number — never the index for mutable lists |
| iterator:name | Gives first, last, index, value |
| lwc:ref | this.refs.searchBox — replaces querySelector for own template elements |
| lwc:spread | Pass object of properties to child |
| lwc:is + lwc:component | Dynamic component creation (import() the constructor); needs Lightning Web Security & lightning__dynamicComponent capability |
| lwc:dom="manual" | Allow manual DOM insertion (third-party libraries) |
| No expressions in templates | Use getters: get fullName() { return this.first + ' ' + this.last; } |

# 3. Reactivity & Decorators

| Decorator | What it does | Gotcha |
| --- | --- | --- |
| @api | Public property/method; parent sets it | Treat as read-only inside child; mutating objects passed from parent throws in dev mode (they're frozen/proxied) |
| @track | Deep observation of object/array mutations | Since Spring '20 all fields are reactive for reassignment; @track only needed to observe mutation of plain object/array internals |
| @wire | Reactive data provisioning from adapters/Apex | Reactive params use $propName; runs when params change and not undefined |

```javascript
import  {
    LightningElement, api, track, wire
}
from 'lwc';
export default class OrderLines extends LightningElement  {
    @api recordId;
    // from record page
    @api get currency()  {
        return this._currency;
    }
    set currency(v)  {
        this._currency = v || 'USD';
        this.recalc();
    }
    // setter to react to parent changes
    lines = [];
    // reactive on reassignment
    @track filters = { status: 'Open', region: 'NA' };
    // deep mutation observed
    addLine(line)  {
        this.lines = [...this.lines, line];
        // reassign → rerender (push() alone won't) }
        @api refresh()  {
            /* public method parent can call via this.refs.child.refresh() */
        }
    }
```

# 4. Lifecycle Hooks

| Hook | Order | Use for | Avoid |
| --- | --- | --- | --- |
| constructor() | 1 | Init state; must call super() first | Accessing attributes, child elements, this.template content |
| connectedCallback() | 2 (when inserted) | Subscribe to LMS/empApi, load data, set defaults | Heavy DOM work; can run more than once if moved in DOM |
| render() | 3 | Return alternate template | Side effects |
| renderedCallback() | 4 (every render) | Third-party lib init with a guard flag, focus | Setting reactive properties without guard → infinite loop |
| disconnectedCallback() | On removal | Unsubscribe, clear timers/listeners | — |
| errorCallback(error, stack) | When descendant throws | Error boundary component | Catching own errors |

Order parent/child: parent constructor → parent connected → child constructor → child connected → child rendered → parent rendered.

# 5. Component Communication

| Scenario | Mechanism |
| --- | --- |
| Parent → child | @api properties & methods |
| Child → parent | CustomEvent (this.dispatchEvent(new CustomEvent('select', { detail }))) |
| Across DOM tree / unrelated components on same page | Lightning Message Service (LMS) with message channel |
| Across tabs/users, server changes | Platform Events / CDC via lightning/empApi |
| LWC inside Aura / Visualforce | LMS works across LWC, Aura, VF |
| Refresh data after DML | notifyRecordUpdateAvailable(recordIds), refreshApex(wiredResult), RefreshEvent (lightning/refresh) |

```javascript
// Child – bubbles & composed only when crossing shadow boundaries is truly needed handleClick() { this.dispatchEvent(new CustomEvent('lineselect', { detail: { lineId: this.line.Id, qty: this.qty },
// pass primitives/copies, not live references bubbles: false, composed: false })); }
// Parent template: <c-order-line onlineselect={handleLineSelect}></c-order-line>
// LMS
import  {
    publish, subscribe, unsubscribe, MessageContext, APPLICATION_SCOPE
}
from 'lightning/messageService';
import ORDER_SELECTED from '@salesforce/messageChannel/OrderSelected__c';
@wire(MessageContext) messageContext;
connectedCallback()  {
    this.sub = subscribe(this.messageContext, ORDER_SELECTED, (msg) => this.load(msg.orderId), { scope: APPLICATION_SCOPE });
}
disconnectedCallback()  {
    unsubscribe(this.sub);
    this.sub = null;
}
```

> **💡 Remember:** Event names: lowercase, no hyphens recommended, no on prefix. Handler attribute = on + name. bubbles:true, composed:true leaks events outside your component — use only for truly global events, and document them.

# 6. Working with Data

## Choose the lightest option

| Need | Best option |
| --- | --- |
| Display/edit a record with layout | lightning-record-form / record-view-form / record-edit-form (no Apex, FLS & sharing enforced) |
| Read specific fields | @wire(getRecord, { recordId: '$recordId', fields }) from lightning/uiRecordApi |
| Create/update/delete one record | createRecord, updateRecord, deleteRecord (uiRecordApi) |
| Related lists, picklists, object info | getRelatedListRecords, getPicklistValues, getObjectInfo |
| Complex reads across objects with filters/paging | lightning/uiGraphQLApi (GraphQL wire adapter) |
| Business logic, aggregates, bulk DML, callouts | Apex (@AuraEnabled) |

```javascript
import  {
    wire
}
from 'lwc';
import  {
    getRecord, getFieldValue
}
from 'lightning/uiRecordApi';
import STATUS from '@salesforce/schema/OrderSummary.Status';
import getLines from '@salesforce/apex/OrderLineController.getLines';
import cancelLines from '@salesforce/apex/OrderLineController.cancelLines';
import  {
    refreshApex
}
from '@salesforce/apex';
import  {
    notifyRecordUpdateAvailable
}
from 'lightning/uiRecordApi';
@wire(getRecord, { recordId: '$recordId', fields: [STATUS] }) orderSummary;
get status()  {
    return getFieldValue(this.orderSummary.data, STATUS);
}
wiredLines;
@wire(getLines, { orderSummaryId: '$recordId' }) handleLines(result)  {
    this.wiredLines = result;
    // keep the whole result for refreshApex if (result.data) this.lines = result.data.map(l => ({ ...l, selected: false }));
    // copy – wire data is read-only else if (result.error) this.error = result.error; }
    async handleCancel()  {
        try  {
            this.isLoading = true;
            await cancelLines({ lineIds: this.selectedIds, reason: this.reason });
            // imperative for DML await refreshApex(this.wiredLines); await notifyRecordUpdateAvailable([{ recordId: this.recordId }]); } catch (e) { this.error = e.body?.message ?? 'Unexpected error'; } finally { this.isLoading = false; } }
```

| @wire Apex | Imperative Apex |
| --- | --- |
| Method must be @AuraEnabled(cacheable=true) — no DML | Any @AuraEnabled method; DML allowed |
| Reactive, cached by LDS on client | Call when you want (click, submit) |
| Refresh with refreshApex(wiredResult) | Re-call method; refreshApex only works for wired |
| Good for reads on load | Good for actions, conditional loads, callouts |

> **⚠️ Gotcha:** Wired data is immutable — result.data[0].Name = 'x' throws. Spread/clone first. cacheable=true methods can't do DML, and callouts in them are cached — avoid for real-time data. Apex errors arrive as error.body.message (AuraHandledException) or error.body.pageErrors / fieldErrors for DML — use a reduceErrors utility.

# 7. Apex for LWC — Server Side Best Practice

```apex
public with sharing class OrderLineController  {
    @AuraEnabled(cacheable=true) public static List<OrderLineWrapper> getLines(Id orderSummaryId)  {
        try  {
            return OrderLineService.getLines(orderSummaryId);
            // Selector uses WITH USER_MODE } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
            // message reaches the UI } }
            @AuraEnabled public static void cancelLines(List<Id> lineIds, String reason)  {
                if (lineIds == null || lineIds.isEmpty() || lineIds.size() > 200) throw new AuraHandledException('Select 1–200 lines');
                OrderService.cancelLines(new Set<Id>(lineIds), reason);
            }
        }
```

> **💡 Remember:** Controllers are thin: validate input → call service → shape response. Enable "Use scoped CSRF-safe Apex"/ensure users get access via permission set to Apex class. Return wrappers/DTOs rather than raw sObjects when the UI needs computed fields.

# 8. Navigation, Toasts, Modals, Actions

```javascript
import  {
    NavigationMixin
}
from 'lightning/navigation';
import  {
    ShowToastEvent
}
from 'lightning/platformShowToastEvent';
import LightningModal from 'lightning/modal';
import  {
    CloseActionScreenEvent
}
from 'lightning/actions';
export default class OrderActions extends NavigationMixin(LightningElement)  {
    openRecord(id)  {
        this[NavigationMixin.Navigate]({ type: 'standard__recordPage', attributes: { recordId: id, actionName: 'view' } });
    }
    toast(title, message, variant = 'success')  {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
    async confirm()  {
        const result = await ConfirmModal.open({ size: 'small', label: 'Cancel order?' });
    }
    close()  {
        this.dispatchEvent(new CloseActionScreenEvent());
    }
    // screen quick action }
```

| Target (js-meta.xml) | Use |
| --- | --- |
| lightning__RecordPage / AppPage / HomePage | Lightning App Builder |
| lightning__RecordAction (actionType ScreenAction/Action) | Quick actions (headless with @api invoke()) |
| lightning__FlowScreen | Flow screen components (@api + FlowAttributeChangeEvent, FlowNavigationNextEvent) |
| lightning__UtilityBar | Utility bar |
| lightningCommunity__Page / Default | Experience Cloud |
| lightning__UrlAddressable | Navigate via URL (c__param state) |
| lightning__Inbox, lightning__Dashboard, lightningSnapin__* | Outlook/Gmail, dashboards, embedded service |
| lightning__AgentforceInput / Output (newer) | Custom UI for Agentforce actions |

# 9. Performance Patterns

Use LDS (uiRecordApi, record forms, GraphQL) before Apex — shared client cache, fewer server trips.

cacheable=true for reads; pass minimal reactive params to avoid re-wiring.

Lazy load: render heavy children with lwc:if only when tab/section opens; dynamic import().

Paginate or infinite scroll (lightning-datatable enable-infinite-loading + onloadmore); keyset paging in Apex.

Debounce search input (300ms) before calling Apex.

Keep renderedCallback cheap; guard flags.

Avoid large reactive objects with @track; reassign instead.

Use for:each keys properly to avoid full re-renders.

Load third-party libraries once with loadScript from static resource.

Use lightning-datatable for up to a few thousand rows; virtualise or summarise above that.

```javascript
handleSearch(event)  {
    window.clearTimeout(this.delay);
    const term = event.target.value;
    this.delay = setTimeout(() => { this.searchTerm = term; }, 300);
    // searchTerm is a reactive wire param }
```

# 10. Security: Lightning Web Security (LWS) & Locker

| Topic | Detail |
| --- | --- |
| Lightning Web Security | Replaces Lightning Locker; JS sandbox per namespace using virtualisation; allows cross-namespace component usage, more standard APIs, dynamic components |
| Content Security Policy | Trusted URLs (CSP Trusted Sites) required for external scripts, images, fetch |
| XSS | Never use innerHTML with untrusted data; lwc:dom="manual" + sanitise |
| Data access | LDS enforces CRUD/FLS/sharing; in Apex use with sharing + USER_MODE |
| Third-party libs | Static resources + loadScript/loadStyle; check LWS compatibility |
| Guest users (Experience Cloud) | Secure guest user record access; never expose without sharing methods to guest profile |

# 11. Styling

CSS is scoped to the component (Shadow DOM) — parent styles don't reach children.

Use SLDS classes and styling hooks (--slds-c-button-brand-color-background) to theme base components.

:host styles the component root; :host(.dark) for variants.

Share CSS via a CSS-only module: @import 'c/sharedStyles';

SLDS 2 / Cosmos theme is rolling out — prefer global styling hooks over hard-coded colours.

# 12. Testing with Jest

```javascript
import  {
    createElement
}
from 'lwc';
import OrderLines from 'c/orderLines';
import getLines from '@salesforce/apex/OrderLineController.getLines';
jest.mock('@salesforce/apex/OrderLineController.getLines', () => { const { createApexTestWireAdapter } = require('@salesforce/sfdx-lwc-jest'); return { default: createApexTestWireAdapter(jest.fn()) }; }, { virtual: true });
describe('c-order-lines', () => { afterEach(() => { while (document.body.firstChild) document.body.removeChild(document.body.firstChild); jest.clearAllMocks(); });  it('renders a row per line', async () => { const el = createElement('c-order-lines', { is: OrderLines }); el.recordId = '1Os000000000001'; document.body.appendChild(el); getLines.emit([{ Id: 'a1', Name: 'Tyre 225/45' }, { Id: 'a2', Name: 'Fitting' }]); await Promise.resolve();
// flush render expect(el.shadowRoot.querySelectorAll('c-order-tile').length).toBe(2); }); });
```

> **💡 Remember:** Run npm run test:unit -- --coverage. Mock LDS adapters with @salesforce/sfdx-lwc-jest test adapters. Test events: el.addEventListener('lineselect', handler) then click and assert handler called with detail.

# 13. Designing Reusable Components (SME talk track)

> **🎯 In Practice:** "Built 10+ reusable LWCs adopted across 4+ modules" and "LWC utility components adopted by 5+ teams". Examples to describe: a generic related-list datatable (object API name, fields, filters via @api + design attributes), lookup/search component with debounce and SOSL, file uploader with validation, error panel + reduceErrors util, toast/modal service module, multi-language label loader (Global Life Sciences Enterprise multi-language work orders). Principles: small API surface (@api inputs, events out), no hard-coded object names, slots for customisation, CSS styling hooks, Jest tests, documentation in README + design attributes, semantic versioning inside an unlocked package or shared repo.

<!-- Slots make containers flexible --> <template> <article class="slds-card"> <header class="slds-card__header"><slot name="title">Default title</slot></header> <div class="slds-card__body"><slot></slot></div> <footer lwc:if={showFooter}><slot name="footer"></slot></footer> </article> </template>

# 14. Lightning Out, Visualforce & Aura Interop

| Need | How |
| --- | --- |
| LWC inside Visualforce | Lightning Out ($Lightning.use + createComponent) via an Aura dependency app |
| LWC in external site | Lightning Out 2.0 (newer, web-component based) or Experience Cloud |
| Aura parent listening to LWC event | <c:lwcChild onmyevent="{!c.handle}"/> and event.getParam('detail') |
| Call LWC method from Aura | component.find('child').publicMethod() |
| Migrate Aura → LWC | Start with leaf components, wrap in Aura if container not yet supported, replace $A utilities with modules |

# 15. Quick Error Cheat Sheet

| Symptom | Likely cause |
| --- | --- |
| Component not updating after array.push | Mutation without reassignment (no @track) |
| Infinite render loop | Setting reactive property in renderedCallback without guard |
| "Cannot assign to read only property" | Mutating wired data or @api object from parent |
| Wire never fires | Reactive param undefined, or missing $ prefix |
| Apex method not found / no access | Missing @AuraEnabled, class access in permission set, namespace |
| Event not received by parent | Wrong handler name (onMyEvent vs onmyevent), event dispatched from nested element without bubbles |
| Stale data after save | Missing refreshApex / notifyRecordUpdateAvailable |
| Styles not applied to child | Shadow DOM — use styling hooks or child CSS |
