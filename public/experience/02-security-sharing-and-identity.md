# Experience Cloud: Security, Sharing & External Identity

## Security and sharing

External organisation-wide defaults OWD splits into internal and external defaults. The external default governs every community and portal user, and can be more restrictive than the internal one.

**Setting Recommendation**

## Internal OWD Whatever the business needs

Start with external Private and open specific objects deliberately. Opening later is cheap; tightening later triggers a full sharing recalculation and, worse, means data was exposed in the meantime.

## The mechanism map

```mermaid
flowchart TD
    A[External user needs<br/>access to a record] --> B{Has a role?}
    B -->|Customer Community<br/>NO ROLE| C[Sharing Sets<br/>the only real
option]
    C --> D[Share Group<br/>to let internal users<br/>see what the set
shared]
    B -->|Community Plus<br/>Partner: HAS ROLE| E[Sharing rules,<br/>role
hierarchy,<br/>Apex sharing all work]
    A --> F{Not authenticated?}
    F -->|Guest| G[Guest sharing rules only<br/>Read Only, capped]
```

## Sharing sets

The mechanism that exists only for role-less community licences. A sharing set grants a user access to records related to their own Contact or Account. Configuration is a mapping: the user's Contact.AccountId  matches the record's AccountId , grant Read or Read/Write. Things to know: Sharing sets work on standard objects (Account, Case, Contact, Contract, Order, User, custom objects) — not everything is supported. They apply only to Customer Community and similar role-less licences. For Community Plus and Partner licences, use ordinary sharing rules.

**Setting Recommendation**

External OWD Private on everything, as the starting posture

**Access mapping Effect**

User.Contact.Id  = Case.ContactId Sees their own cases User.Contact.AccountId  = Case.AccountId Sees all cases for their company User.Contact.AccountId  = Order__c.Account__c Sees their company's orders

They cannot express arbitrary logic — only the Contact/Account relationship path.

## Share groups

A sharing set gives external users access. A share group gives internal users access to the records that the sharing set made visible to those external users. Without it, an internal support agent may not see a record their customer can see — a confusing and common symptom. Guest users The highest-risk surface on the platform, because it is unauthenticated and reachable from the open internet. The platform now enforces protections that used to be optional: Guest users cannot own records. External OWD for guest access is forced to Private and cannot be raised. Access is granted only through guest user sharing rules, capped at Read Only. "Secure guest user record access" is enforced rather than a toggle. Even so, the recurring failure modes:

```apex
// A genuine breach on a public site, not a style problem
@AuraEnabled(cacheable=true)
public static List<Contact> search(String term) {
    return Database.query(
        'SELECT Id, Name, Email, Phone FROM Contact WHERE Name LIKE \'%' +
term + '%\'');
}
```

**Mistake Consequence**

Over-permissioned guest profile Objects and fields exposed to the internet without sharing  Apex reachable from a guest page Sharing bypassed for anonymous visitors

```apex
@AuraEnabled  method with no USER_MODE  on
```

a public site Any visitor calls it directly with any parameter Broad guest sharing rules More records public than intended Relying on the UI to hide data The API returns what the UI does not display

```apex
// Defence in depth: sharing, FLS, bound input, filtered scope, row cap,
minimum length
@AuraEnabled(cacheable=true)
public static List<Product__c> searchPublicCatalogue(String term) {
    if (String.isBlank(term) || term.length() < 3) return new
List<Product__c>();
    String pattern = '%' + String.escapeSingleQuotes(term) + '%';
    return [
        SELECT Id, Name, Short_Description__c
        FROM Product__c
        WHERE Name LIKE :pattern
          AND Is_Published__c = true
        WITH USER_MODE
        LIMIT 20
    ];
}
```

Note what changed beyond the keywords: fewer fields, an explicit published filter, a minimum term length, and a row cap. Any one of those alone is insufficient. Guest user profile discipline The guest profile is created per site and is the thing to audit line by line:

1. Object permissions: Read only, and only on objects the public genuinely needs.
2. Field-level security: hide every field not displayed. Removing a field from a layout is not security.
3. Apex class access: grant only the classes the public pages actually call.
4. Visualforce page access: same principle.
5. No "View All" or "Modify All" under any circumstances.
6. No custom permissions that gate privileged behaviour.
## Clickjack and CSP

Experience Cloud sites expose several protections that are genuinely worth configuring: Setting Purpose Clickjack protection Prevents the site being framed by a malicious page Content Security Policy Restricts script and resource origins CORS allow-list Which origins may call your APIs

Loosening CSP to make a third-party script work is a common shortcut and a real weakening of the site. If a library needs unsafe-inline , that is a reason to question the library.

## The review checklist

1. External OWD is Private on everything not deliberately opened.
2. Guest profile audited field by field, not object by object.
3. No without sharing  class reachable from any guest-accessible page or Apex entry point.
4. Every @AuraEnabled  method used publicly enforces USER_MODE , validates input and caps rows.
5. Guest sharing rules scoped to exactly the published records.
6. Sharing sets configured for role-less licences; share groups added so internal staff can see the same records.
7. Test logged out, in a private window — then test again by calling the Apex directly, because that is what an attacker does. Point 7 is the one most teams skip and the one that catches the most. A page that looks fine can sit on top of a method that returns everything. Data access and Apex in a community
## What breaks that works internally

## Setting Purpose

Trusted URLs Where the site may load scripts, fonts, frames from Referrer policy What leaks in the referrer header Works in Lightning Experience In a community recordId  injected automatically Must be declared and bound by the admin Toasts via ShowToastEvent Unreliable — often silently does nothing getRecord  on any record Fails if the external user lacks access Full SLDS available LWR loads a reduced set Standard record pages Limited in LWR templates

## Toasts

The most common surprise. ShowToastEvent  behaves differently or not at all depending on template, so a component that shows a success toast internally gives no feedback in the community.

```apex
// Build an inline message region instead — works everywhere
```

showMessage(variant, text) { this.message = { variant, text }; window.clearTimeout(this.messageTimer); this.messageTimer = window.setTimeout(() => { this.message = null; }, 5000); } disconnectedCallback() { window.clearTimeout(this.messageTimer); }

```html
<template lwc:if={message}>
    <div class={messageClass} role="alert" aria-live="polite">{message.text}
</div>
</template>
```

An inline region is also better accessibility practice than a transient toast, so this constraint pushes you toward the better pattern anyway.

## The controller pattern for communities

```apex
public with sharing class OrderPortalController {
    @AuraEnabled(cacheable=true)
    public static List<OrderDto> getMyOrders(Integer pageSize, Integer
pageNumber) {
        // 1. Guests never see order data, regardless of sharing
configuration
        if (UserInfo.getUserType() == 'Guest') {
            throw new AuraHandledException('Please sign in to view your
orders');
Works in Lightning Experience In a community
Apex in system mode "just works" Same, and that is precisely the problem
Most standard components Only community-enabled ones appear

}
        // 2. Resolve the caller's own Account — never trust an Id from the
client
        Id accountId = CommunityUserService.currentAccountId();
        if (accountId == null) {
            throw new AuraHandledException('Your user is not linked to an
account');
        }
        // 3. Validate and bound the paging inputs
        Integer size = (pageSize == null || pageSize < 1 || pageSize > 50) ?
10 : pageSize;
        Integer offset = Math.max(0, ((pageNumber ?? 1) - 1) * size);
        List<Order> orders = [
            SELECT Id, OrderNumber, Status, TotalAmount, EffectiveDate
            FROM Order
            WHERE AccountId = :accountId
            WITH USER_MODE
            ORDER BY EffectiveDate DESC
            LIMIT :size OFFSET :offset
        ];
        return OrderDto.wrap(orders);
    }
}
public with sharing class CommunityUserService {
    public static Id currentAccountId() {
        List<User> users = [
            SELECT Contact.AccountId
            FROM User
            WHERE Id = :UserInfo.getUserId() AND ContactId != null
            LIMIT 1
        ];
        return users.isEmpty() ? null : users[0].Contact.AccountId;
    }
}
```

The rule this illustrates: never accept an Account Id, Contact Id or User Id from the client. A component may send whatever the browser console types. Derive the caller's identity from UserInfo  server-side, every time. This is the single most important Apex pattern in Experience Cloud and the one candidates most often miss.

## Returning DTOs rather than SObjects

```apex
public class OrderDto {
    @AuraEnabled public Id id;
    @AuraEnabled public String orderNumber;
    @AuraEnabled public String status;
    @AuraEnabled public Decimal total;
    public static List<OrderDto> wrap(List<Order> orders) {
        List<OrderDto> result = new List<OrderDto>();
        for (Order o : orders) {
            OrderDto dto = new OrderDto();
            dto.id = o.Id;
            dto.orderNumber = o.OrderNumber;
            dto.status = o.Status;
            dto.total = o.TotalAmount;
            result.add(dto);
        }
        return result;
    }
}
```

Returning a DTO means you control exactly what reaches the browser. Returning an SObject sends every queried field, including ones the page never displays — and the browser can read all of them.

## Writing data

```apex
@AuraEnabled
public static Id createCase(String subject, String description) {
    if (UserInfo.getUserType() == 'Guest') {
        throw new AuraHandledException('Please sign in to raise a case');
    }
    Id contactId = CommunityUserService.currentContactId();
    Id accountId = CommunityUserService.currentAccountId();
    Case c = new Case(
        Subject     = subject?.left(255),
        Description = description?.left(32000),
        ContactId   = contactId,     // server-derived, not client-supplied
        AccountId   = accountId,
        Origin      = 'Community'
    );
    try {

Database.insert(c, AccessLevel.USER_MODE);
        return c.Id;
    } catch (DmlException e) {
        throw new AuraHandledException(e.getDmlMessage(0));   // surfaces
validation rules
    }
}
```

Surfacing getDmlMessage(0)  is what lets a validation rule's message reach the user. Throwing a generic message instead is why portal users see "an error occurred" for a rule that would have told them exactly what to fix.

## Lightning Data Service in a community

getRecord  and updateRecord  work, and they enforce sharing and FLS automatically — which is an argument for using them over Apex. The catch: they fail when the external user lacks access, so the component must handle that path rather than rendering blank.

```apex
@wire(getRecord, { recordId: '$recordId', optionalFields: FIELDS })
```

wiredRecord({ data, error }) { if (error) { this.error = 'You do not have access to this record'; return; } if (data) this.applyRecord(data); } Use optionalFields  rather than fields  for anything whose visibility varies by profile — a field in fields  that the user cannot see fails the entire call.

## Files and content

Files are ContentDocument  / ContentVersion , shared via ContentDocumentLink . For community users the ShareType  and Visibility  fields decide whether an external user can see a file attached to a record. insert new ContentDocumentLink( ContentDocumentId = docId, LinkedEntityId    = caseId, ShareType         = 'V',              // Viewer Visibility        = 'AllUsers'        // includes community users ); Visibility = 'InternalUsers'  is the default in many flows and is exactly why "the customer can't see the attachment" tickets happen.

Identity: login, registration and SSO The login options Self-registration The generated CommunitiesSelfRegController  is a starting point, and it is worth customising rather than accepting.

```apex
global with sharing class CustomSelfRegHandler {
    global static Id createUser(String firstName, String lastName,
                                String email, String companyName) {
        // 1. Validate input — this endpoint is public by definition
        if (String.isBlank(email) || !Pattern.matches('^[^@\\s]+@[^@\\s]+\\.
[^@\\s]+$', email)) {
            throw new SelfRegException('A valid email address is required');
        }
        // 2. Find or create the Account. Personal-account orgs differ here.
        Account acct = AccountMatcher.findOrCreate(companyName, email);
        // 3. Reuse an existing Contact rather than duplicating
        List<Contact> existing = [
            SELECT Id FROM Contact WHERE Email = :email AND AccountId =
:acct.Id LIMIT 1
        ];
        Contact c = existing.isEmpty()
            ? new Contact(FirstName = firstName, LastName = lastName,
Option Use
Standard username/password Default, lowest effort
Self-registration Public sign-up
Social sign-on (Google, Facebook, LinkedIn) Consumer-facing sites
SSO via SAML or OpenID Connect Partner portals where the partner has an IdP
Passwordless (email or SMS verification
code)
High-volume consumer, reduced support
burden
Custom login flow Bespoke branding or extra verification steps

Email = email, AccountId = acct.Id)
            : existing[0];
        if (existing.isEmpty()) insert c;
        // 4. Create the user with the least-privileged community profile
        User u = new User(
            FirstName = firstName,
            LastName  = lastName,
            Email     = email,
            Username  = email + '.portal',          // must be globally
unique
            Alias     = lastName.left(8),
            ContactId = c.Id,
            ProfileId = CommunitySettings.customerProfileId(),
            EmailEncodingKey  = 'UTF-8',
            LanguageLocaleKey = 'en_US',
            LocaleSidKey      = 'en_IN',
            TimeZoneSidKey    = 'Asia/Kolkata'
        );
        return Site.createExternalUser(u, acct.Id);
    }
    public class SelfRegException extends Exception {}
}
```

The pitfalls, all of which have caused real incidents:

**Pitfall Consequence**

## Username not globally unique Registration fails cryptically; usernames are

unique across all of Salesforce No duplicate Contact check A contact record per sign-up attempt Auto-assigning every user to one Account Everyone sees everyone's data via sharing sets No rate limiting The endpoint is a public account-creation API Over-privileged profile Self-registered users get more than intended Mixed DML User creation plus other DML in one transaction fails

The "one shared Account" mistake is worth dwelling on: if every self-registered user hangs off the same Account and a sharing set maps User.Contact.AccountId  to record access, every user sees every other user's records. It looks fine in testing with two users.

## SSO for partners

SAML or OpenID Connect via an Auth Provider, with Just-in-Time provisioning so users are created on first login rather than pre-provisioned.

```apex
global class PartnerSamlJitHandler implements Auth.SamlJitHandler {
    global User createUser(Id samlSsoProviderId, Id communityId, Id portalId,
                           String federationId, Map<String, String>
attributes,
                           String assertion) {
        String email = attributes.get('email');
        String company = attributes.get('company');
        Account acct = AccountMatcher.findPartnerAccount(company);
        Contact c = ContactMatcher.findOrCreate(email, acct.Id, attributes);
        User u = new User(
            Email = email,
            Username = federationId + '@partner.example.com',
            FederationIdentifier = federationId,
            ContactId = c.Id,
            ProfileId = CommunitySettings.partnerProfileId(),
            LastName = attributes.get('lastName'),
            Alias = attributes.get('lastName').left(8),
            EmailEncodingKey = 'UTF-8', LanguageLocaleKey = 'en_US',
            LocaleSidKey = 'en_US', TimeZoneSidKey = 'GMT'
        );
        insert u;
        return u;
    }
    global void updateUser(Id userId, Id samlSsoProviderId, Id communityId,
                           Id portalId, String federationId,
                           Map<String, String> attributes, String assertion)
{
        // Sync attributes that may have changed at the IdP
    }
}
```

The design question to raise: which system owns partner user lifecycle? If the partner's IdP owns it, JIT provisioning plus attribute sync on every login is right. If Salesforce owns it, pre-provision and treat the IdP as authentication only. Getting this wrong produces orphaned users nobody deactivates.

## Login flows

A Flow that runs after authentication and before the user reaches the site — for accepting terms, collecting a missing profile field, or requiring a second factor for sensitive roles. The caution worth naming: a login flow sits between the user and the site, so an error in it locks everyone out. Test it with a real external user in a sandbox before it reaches production, and have a rollback path.

## Custom login pages

```apex
global with sharing class CustomLoginController {
    global PageReference login(String username, String password, String
startUrl) {
        try {
            return Site.login(username, password, startUrl);
        } catch (Exception e) {
            // Deliberately generic — never reveal whether the username
exists
            ApexPages.addMessage(new ApexPages.Message(
                ApexPages.Severity.ERROR, 'Invalid username or password'));
            return null;
        }
    }
}
```

The generic error message is a security requirement, not a UX choice: a message distinguishing "no such user" from "wrong password" is a user-enumeration vulnerability.

## Session and access settings

**Setting Consideration**

## Session timeout Shorter for partner portals handling sensitive data

Password policies Per profile; external users often need different rules

## Deactivating access

Deactivating the Contact deactivates the community user. That relationship is the right lever, because business processes usually already manage contacts when someone leaves a partner organisation — wiring offboarding to the Contact rather than the User is what keeps access hygiene from drifting.
