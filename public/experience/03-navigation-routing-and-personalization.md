# Experience Cloud: Navigation, Routing, SEO & Personalization

## Navigation, routing and personalization

## Navigation in code

Never hand-build a URL. NavigationMixin  resolves correctly across Lightning Experience, communities and mobile; a string-built path breaks in at least one of them.

```javascript
import { NavigationMixin } from 'lightning/navigation';
export default class PortalNav extends NavigationMixin(LightningElement) {
    goToRecord(recordId) {
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: { recordId, objectApiName: 'Case', actionName: 'view'
}
        });
    }
    // Community-specific: navigate to a named page created in Experience
Builder
    goToNamedPage() {
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: { name: 'Order_History__c' }
        });
    }
    goToHome() {
Setting Consideration
Login IP ranges Feasible for partners with fixed offices; not for
consumers
MFA Increasingly expected for partner portals
Device activation Email or SMS verification for new devices

this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: { name: 'Home' }
        });
    }
    goToExternal() {
        this[NavigationMixin.Navigate]({
            type: 'standard__webPage',
            attributes: { url: 'https://example.com/help' }
        });
    }
    async copyShareLink(recordId) {
        const url = await this[NavigationMixin.GenerateUrl]({
            type: 'standard__recordPage',
            attributes: { recordId, actionName: 'view' }
        });
        await navigator.clipboard.writeText(window.location.origin + url);
    }
}
```

comm__namedPage  is the community-only page type and is how you reach custom pages built in Experience Builder.

## Reading URL parameters

```javascript
import { CurrentPageReference } from 'lightning/navigation';
@wire(CurrentPageReference)
```

setPageRef(pageRef) { if (!pageRef) return; this.filterStatus = pageRef.state?.status; this.recordId = pageRef.attributes?.recordId; } Treat every URL parameter as untrusted input. A recordId  from the query string must still pass through server-side authorisation — it is user-supplied, not proof of access.

## URL structure and SEO

For a public site, search visibility is often the point.

The blunt fact worth stating: Aura templates render client-side, so crawlers see very little. If organic search matters, that is a decisive argument for LWR, and it is the kind of constraint that should surface in the template decision rather than after launch. For record pages, the URL is driven by the object's SEO-friendly field configuration — mapping a slug field rather than exposing raw record Ids is both better for search and better for not leaking Id patterns.

## Audiences and personalization

Audiences control which users see which components or page variations, based on: The critical caveat, and it is the same one as isGuest : audiences are a presentation mechanism, not a security mechanism. Hiding a component from an audience does not stop anyone calling the Apex behind it. Every access decision still has to be enforced server-side.

**Lever What it does**

## Custom domain help.example.com  rather than a Salesforce URL

## Page-level SEO settings Title, meta description, canonical URL per page

Sitemap Generated automatically; verify which pages are included robots.txt Controls crawling Public access A page must be guest-accessible to be indexed at all LWR server-side rendering The main reason LWR beats Aura for SEO

**Criterion Example**

## Profile Partner users see the deal registration panel

Record field Users whose Account is a Gold partner User field Users in a specific country Permission Users with a custom permission Domain Visitors from a particular site domain Location Geography-based variation

Used well, audiences reduce the number of pages you maintain — one page with three variations beats three near-identical pages that drift apart.

## Multi-language

```javascript
import WELCOME from '@salesforce/label/c.Portal_Welcome_Message';
import ERROR_GENERIC from '@salesforce/label/c.Portal_Generic_Error';
export default class Welcome extends LightningElement {
    label = { WELCOME, ERROR_GENERIC };
}
```

Hardcoding a user-facing string in a component is the thing that makes a site untranslatable later. Custom Labels from the start cost almost nothing and are the difference between a two-day and a two-month localisation project.

## Search

Community search covers Knowledge, records the user can access, files and CMS content. Two things to know: Search respects sharing, so two users searching the same term get different results — correct, and occasionally reported as a bug. Guest search only returns what guest sharing rules expose, which is usually far less than stakeholders expect. Setting that expectation early avoids a late redesign.
