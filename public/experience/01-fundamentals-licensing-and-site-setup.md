# Experience Cloud: Fundamentals, Licensing & Site Setup

## The decisions made at setup that you cannot easily undo

Three choices at site creation shape everything afterwards, and all three are painful to reverse:

1. Template — LWR versus Aura determines which components work, how fast the site is, and what customisation is possible.
2. Licence type — determines whether your users have roles at all, which determines which sharing mechanisms exist.
3. URL path — the site's path is fixed once set; changing it breaks every bookmark and inbound link. Getting the licence choice wrong is the most expensive of the three, because it is a commercial contract as well as a technical constraint.
## Template comparison

**LWR (Lightning Web Runtime) Aura (Customer Service, Partner**

Central) Built on LWC end to end Aura framework hosting LWC Performance Significantly faster; static rendering Slower initial load SEO Good — server-side rendering Poor Standard components Fewer; growing each release Large existing library Custom LWC Full support Supported

The honest framing for an interview: LWR is the strategic direction and the right default for new public-facing sites; Aura templates still win when you need the deep record- page and case-management components out of the box. A migration from Aura to LWR is effectively a rebuild, not an upgrade, so the choice deserves real discussion at the start.

## Site types

A single site commonly serves both authenticated and guest users — which is exactly where security mistakes happen, because the same page must behave differently depending on who is looking.

## Licence types — the table that drives architecture

**LWR (Lightning Web Runtime) Aura (Customer Service, Partner**

Central) Aura components Not supported Supported CMS and content Strong Limited Record pages Limited standard support Rich standard support Best for Public sites, marketing, portals with custom UI Record-heavy self-service and partner portals

**Type Audience Typical use**

Customer self- service Customers, authenticated Cases, knowledge, order history Partner portal Resellers, distributors Leads, opportunities, deal registration Public site Anonymous Marketing, product catalogue, public knowledge Employee site Internal users Intranet, HR self-service Microsite Anonymous or authenticated Campaigns, events

**Licence Roles Sharing rules Reports Object access Typical volume**

Customer Community No No No Limited standard + custom High volume, cheap Customer Community Plus Yes Yes Yes Broader Medium

The row that matters most: Customer Community users have no role. No role means the role hierarchy grants them nothing and ordinary owner-based sharing rules cannot target them. Their access comes from sharing sets instead — a mechanism that exists only for these licences. This single fact drives more Experience Cloud architecture than anything else, and it is the thing candidates most often do not know.

## Users, Contacts and Accounts

```mermaid
flowchart LR
    A[Account] --> C[Contact]
    C --> U[Community User<br/>ContactId set]
    A2[Account] --> PA[Partner Account<br/>IsPartner = true]
    PA --> PC[Contact] --> PU[Partner User]
```

The structural rules: An external user is always linked to a Contact, and that Contact to an Account. Enabling a Contact as a community user creates a User  record with ContactId populated. For partner users the Account must be enabled as a partner account first. One Account can have many community users; a Contact maps to at most one community user per site context. Deactivating the Contact deactivates the user.

```apex
// Detecting an external user in Apex
User u = [SELECT Id, ContactId, AccountId, UserType FROM User WHERE Id =
:UserInfo.getUserId()];
Boolean isCommunityUser = u.ContactId != null;
// UserType values: 'Standard', 'PowerPartner', 'CustomerSuccess',
// 'PowerCustomerSuccess', 'CsnOnly', 'Guest'
Boolean isGuest = UserInfo.getUserType() == 'Guest';
```

**Licence Roles Sharing rules Reports Object access Typical volume**

Partner Community Yes Yes Yes Includes Lead, Opportunity, Campaign Lower volume, higher cost Channel Account Yes Yes Yes Partner-style, priced per partner Partner scale External Identity No No No Minimal — identity only Very high volume Guest User No Guest sharing rules only No Read-only, heavily constrained Unauthenticated

Branching on UserType  is more reliable than checking profile names, which break the moment someone clones a profile.

## The mental model to carry into a design conversation

Everything unusual about Experience Cloud follows from three facts:

1. Some users have no role, so the hierarchy and owner-based sharing do not apply to them.
2. Some users are not authenticated at all, so anything they can reach is public to the internet.
3. External users share an org with internal users, so a mistake in sharing exposes internal data externally rather than merely to the wrong colleague. Every guideline later in this guide is a consequence of one of those three.
## Building the site

## Exposing an LWC to Experience Builder

The metadata file is what makes a component available to admins, and its detail determines how usable it is.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<LightningComponentBundle xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>62.0</apiVersion>
    <isExposed>true</isExposed>
    <masterLabel>Order History</masterLabel>
    <description>Shows the logged-in user's order history with
filtering</description>
    <targets>
        <target>lightningCommunity__Page</target>
        <target>lightningCommunity__Default</target>
        <target>lightningCommunity__Page_Layout</target>
    </targets>
    <targetConfigs>
        <targetConfig targets="lightningCommunity__Default">
            <property name="title"
                      type="String"
                      label="Section Title"
                      default="Your Orders"/>
            <property name="pageSize"
                      type="Integer"

label="Rows Per Page"
                      default="10"
                      min="5" max="50"/>
            <property name="showClosed"
                      type="Boolean"
                      label="Include Closed Orders"
                      default="false"/>
            <property name="recordId"
                      type="String"
                      label="Record Id"
                      description="Bind to {!recordId} on a record page"/>
        </targetConfig>
    </targetConfigs>
</LightningComponentBundle>
```

lightningCommunity__Page  alone is not enough — without lightningCommunity__Default  you get no configurable properties, and the admin cannot tune anything.

## Getting the record Id

This differs from Lightning Experience, and it catches people migrating components.

**Target Meaning**

lightningCommunity__Page Draggable onto any page lightningCommunity__Default Where targetConfig  properties are defined lightningCommunity__Page_Layout Usable as a layout component (LWR) lightningCommunity__Theme_Layout Usable as a theme layout (header/footer shell)

```javascript
import { LightningElement, api } from 'lwc';
export default class OrderDetail extends LightningElement {
    // In a community, recordId is NOT injected automatically —
    // the admin binds it in Experience Builder with {!recordId}
    @api recordId;
    @api objectApiName;
    connectedCallback() {
        if (!this.recordId) {
            // Fall back to parsing the URL, or show a configuration message
            this.error = 'This component must be placed on a record page';
        }
    }
}
```

In Lightning Experience recordId  is injected. In a community the property must be declared and the admin sets it to {!recordId}  in the property panel. A component that silently shows nothing because recordId  is undefined is the classic symptom.

## Theme layouts

A theme layout is the shell every page renders inside — header, navigation, footer.

```javascript
import { LightningElement, api } from 'lwc';
export default class CustomThemeLayout extends LightningElement {
    @api showSearch;
    @api logoUrl;
    get isAuthenticated() {
        return !this.isGuest;
    }
}

<template>
    <header class="site-header">
        <img src={logoUrl} alt="Company logo" />
        <slot name="navigation"></slot>
    </header>
    <main>
        <slot></slot>          <!-- page content lands here -->
    </main>
    <footer><slot name="footer"></slot></footer>
</template>
```

Different theme layouts can be assigned per page, which is how a login page gets a minimal shell while the rest of the site gets full navigation.

## Branding and CSS

Branding sets are configured in Experience Builder and expose CSS custom properties:

```css
/* Site-level CSS, or inside a component */
.my-card {
    background: var(--dxp-g-root);
    color: var(--dxp-g-root-contrast);
    border: 1px solid var(--dxp-g-neutral-2);
    font-family: var(--dxp-s-body-font-family);
    padding: var(--dxp-s-spacing-medium, 1rem);
}
.brand-button {
    background: var(--dxp-g-brand);
    color: var(--dxp-g-brand-contrast);
}
```

The --dxp-*  tokens are the LWR branding variables. Using them rather than hardcoded colours means a component respects whatever branding set the admin applies — which is the difference between a reusable component and one that only works on the site it was built for. SLDS classes still work, but LWR sites do not load the full SLDS bundle by default the way Aura templates do. Verify which utility classes are available rather than assuming.

## Content and CMS

Salesforce CMS holds managed content — images, documents, rich text, custom content types — and exposes it to the site through standard components or a CMS delivery API. For a marketing-heavy public site this is the right home for content, because non- developers maintain it and it is versioned and translatable. The design point: content that marketing will change belongs in CMS, not hardcoded in a component. A component that requires a deployment to change a headline will not survive contact with a marketing team.

## Building for both authenticated and guest users

One page often serves both, and the component must handle it:

```javascript
import { LightningElement, wire } from 'lwc';
import isGuestUser from '@salesforce/user/isGuest';
import userId from '@salesforce/user/Id';
export default class WelcomePanel extends LightningElement {
    isGuest = isGuestUser;
    currentUserId = userId;
    get message() {
        return this.isGuest
            ? 'Sign in to see your orders'
            : 'Welcome back';
    }
}
@salesforce/user/isGuest  is the supported way to branch. But treat it as a UX
```

mechanism, not a security one: hiding a component from guests does not prevent a guest calling the Apex behind it. Security has to be enforced server-side, every time.
