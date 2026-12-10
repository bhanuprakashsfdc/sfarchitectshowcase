# Experience Cloud: Performance, Deployment & Architecture Scenarios

## Performance, deployment and known issues

## Why community performance is different

Internal users are on corporate networks with warm caches and tolerate a slow page. Public site visitors are on mobile networks, arrive cold, and leave. The same component that feels fine internally can be unacceptable publicly.

**Mechanism Covers**

## Translation Workbench Custom labels, field labels, picklist values

Experience Builder translation export Page content, component properties CMS translations Managed content Custom Labels in LWC Component strings

Guest page caching Guest-accessible pages can be cached publicly, which transforms performance for anonymous traffic — and introduces the risk that personalised content gets cached and served to the wrong visitor. The rule: a publicly cached page must render identically for every anonymous visitor. Anything personalised belongs behind authentication, or must be fetched client-side after the cached shell loads.

## Apex performance in a community

```apex
@AuraEnabled(cacheable=true)   // cacheable — no DML, read-only
public static List<ArticleDto> getPublishedArticles(String category) {
    return ArticleDto.wrap([
        SELECT Id, Title__c, Summary__c
        FROM Knowledge_Article__c
        WHERE Category__c = :category AND Is_Published__c = true
        WITH USER_MODE
        ORDER BY Published_Date__c DESC
        LIMIT 20
    ]);
}
```

Always cap rows. A community page has no equivalent of an internal user who waits patiently for 2,000 records, and an uncapped query is also a denial-of-service vector on a

```apex
public site.
```

**Lever Impact**

LWR over Aura The single largest gain — server-side rendering, smaller payload cacheable=true  on read Apex Client-side caching, no repeat round trips Public caching for guest pages Cached at the CDN for anonymous visitors Fewer components per page Each has initialisation cost Lazy-load below the fold Defer what is not visible Compressed, correctly sized images Usually the largest payload on a marketing page CDN enabled Static resources served from the edge

## Deployment

Experience Cloud metadata is awkward, and this is a genuine pain point worth being honest about in an interview. The practical consequence: maintain a documented post-deployment checklist per environment. Sharing sets and guest profile settings in particular get rebuilt by hand, and a missed step is a security gap rather than a broken feature. Automating what can be automated and documenting the rest is the realistic answer.

## Testing

```apex
@IsTest
```

static void guestCannotReadOrders() {

```apex
    User guest = [
        SELECT Id FROM User WHERE UserType = 'Guest' AND IsActive = true
LIMIT 1
    ];
    System.runAs(guest) {
        try {
            OrderPortalController.getMyOrders(10, 1);
            Assert.fail('Guest should not reach order data');
        } catch (AuraHandledException e) {
            // expected
        }
    }
}
@IsTest
```

static void communityUserSeesOnlyOwnAccountOrders() {

**Component Deployable**

ExperienceBundle  / Network Yes, but large and merge-hostile Custom LWC and Apex Normally Branding sets, theme layouts Via ExperienceBundle Guest user profile permissions Partially — often needs manual steps Sharing sets Not deployable — manual per environment Audiences Inconsistent CMS content Separate migration path

```apex
User portalUser = TestDataFactory.communityUser(accountA.Id);
    System.runAs(portalUser) {
        List<OrderDto> orders = OrderPortalController.getMyOrders(10, 1);
        for (OrderDto o : orders) {
            Assert.areEqual(accountA.Id, o.accountId, 'Leaked another
account\'s order');
        }
    }
}
```

System.runAs  with a real community user is the only way to test sharing behaviour meaningfully. A test running as the default admin proves nothing about what an external user can see — and that is exactly the failure mode where a security bug reaches production with 90% coverage. The manual tests that catch what unit tests cannot:

1. Browse the whole site logged out, in a private window.
2. Call each public Apex method directly, with parameters the UI would never send.
3. Log in as a community user from one Account and try to reach another Account's record by Id in the URL.
4. Check what the API returns for a guest, not just what the page displays.
## The known issues list

**Symptom Cause**

## Component shows nothing recordId  not bound to {!recordId}  in

Experience Builder Toast never appears ShowToastEvent  unreliable in communities — use inline messaging Styles look wrong LWR does not load the full SLDS bundle Customer can't see an attachment ContentDocumentLink.Visibility  is InternalUsers Internal agent can't see a record the customer can Share group missing alongside the sharing set Sharing rule has no effect on portal users Customer Community users have no role — use sharing sets

That table is close to a complete list of the tickets a community developer actually receives. Being able to name the cause for each is more practically useful than any amount of theory.

## Questions and scenarios

## Tier 1 — fundamentals

Q. What is the difference between Customer Community and Customer Community Plus? Customer Community has no roles, so the role hierarchy and ordinary sharing rules do not apply — access comes from sharing sets. Plus has roles, sharing rules and reports, at higher cost. This licence difference drives more architecture than any other single fact. Q. What is a sharing set? A mechanism for role-less community licences that grants a user access to records related to their own Contact or Account — for example, User.Contact.AccountId  matching Case.AccountId . Q. What is a share group for? It gives internal users access to the records a sharing set exposed to external users. Without it, an internal agent may not see a record their customer can see. Q. Can a guest user own records? No. Guest users cannot own records, their OWD is forced to Private, and guest sharing rules are capped at Read Only. Q. LWR versus Aura templates? LWR is faster, server-side rendered and far better for SEO, with a smaller standard component library. Aura templates have richer record-page and case-management components. Migration between them is a rebuild.

**Symptom Cause**

Search returns nothing for guests Guest sharing rules do not expose those records Self-registration fails silently Username not globally unique Everyone sees everyone's data All self-registered users hang off one Account Page indexes poorly Aura template renders client-side Works in sandbox, fails in production Sharing sets or guest profile settings were never migrated Login flow locks everyone out An unhandled error in the flow

Q. Why doesn't my component get recordId  automatically? In a community it is not injected — declare @api recordId  and the admin binds {!recordId}  in Experience Builder. Q. How do you detect a guest user in code? UserInfo.getUserType() == 'Guest'  in Apex, or @salesforce/user/isGuest  in LWC. Treat the JavaScript one as UX only, never as security.

## Tier 2 — applied

Q. Your sharing rule has no effect on portal users. Why? They are Customer Community licences with no role, so owner-based and role-targeted sharing rules cannot reach them. Use a sharing set, or upgrade the licence if the access model genuinely needs roles. Q. A customer says they can't see an attachment on their case. Diagnose. ContentDocumentLink.Visibility  is almost certainly InternalUsers  rather than AllUsers . Check ShareType  too. Q. Success toasts don't appear in the community. What do you do? ShowToastEvent  is unreliable there. Build an inline message region in the component — which is also better accessibility practice, so the constraint pushes you to the better pattern. Q. A component works internally and shows nothing in the community. First three checks? recordId  not bound in Experience Builder; the external user lacks record access so the wire returns an error the component does not handle; or the Apex class is not granted on the community profile. Q. Self-registration creates duplicate contacts. Fix it. The handler creates a Contact unconditionally. Match on email within the resolved Account first and reuse the existing Contact. Also check the username is globally unique, and rate-limit the endpoint — it is a

```apex
public account-creation API.
```

Q. Every self-registered user can see every other user's orders. What happened? All users were assigned to one shared Account, and a sharing set maps User.Contact.AccountId  to the record's Account. Everyone matches. The fix is an Account per customer, or a sharing set keyed on Contact rather than Account. Q. Your public page performs badly on mobile. Where do you look? Template first — Aura renders client-side and is the likely root cause. Then image weight, number of components on the page, uncached Apex reads, and whether public caching is enabled for guest pages.

## Tier 3 — design

Q. Design the access model for a partner portal where each partner sees only their own leads, and partner managers see their whole company's. Partner Community licences (they have roles). Partner account enabled, external OWD Private on Lead. The partner role hierarchy created under each partner account gives managers visibility of their team's records with no rules at all — that hierarchy is the mechanism people forget exists. Deal registration and cross-partner visibility, if needed, come from criteria-based sharing rules or Apex sharing. Then raise user lifecycle: who deactivates a partner user when someone leaves the partner company? Q. A public knowledge site needs strong SEO and a logged-in case portal. One site or two? Generally two, and the reason is the template decision: the public site wants LWR for server-side rendering and SEO, while the case portal wants the Aura template's record and case components. Forcing both into one template means accepting a compromise on whichever matters less. Name the cost too — two sites mean two sets of branding, deployment and navigation to maintain. Q. How would you review an existing community for security? Start with the guest profile, field by field rather than object by object. Then every @AuraEnabled  class reachable from the site, checking for USER_MODE , input validation and row caps. Then any without sharing  class reachable from a guest path. Then guest sharing rules and sharing set scope. Then the practical test: browse logged out, and call each public method directly with parameters the UI would never send. The last step finds what the first four miss. Q. Sharing sets are not deployable. How do you handle release management? Accept it and engineer around it: a documented, versioned post-deployment checklist; a validation script or test that asserts the expected access exists in each environment after deployment; and a smoke test run as a real community user. The honest answer acknowledges the gap rather than claiming everything is automated. Q. The business wants personalised content on a publicly cached page. Explain the problem. Public caching serves one cached response to every anonymous visitor, so personalised content would leak between them. The options: keep the page's cached shell impersonal and fetch personalised content client-side after load; move the personalised view behind authentication; or disable public caching and accept the performance cost. This is a genuine trade-off, not a technical blocker, and the business should choose it knowingly.

## Tier 4 — genuinely ambiguous

A security review finds the guest profile grants Read on an object containing personal data. The site has been live for eight months. What do you do first?

Marketing wants a pixel-perfect design that requires overriding SLDS extensively and loosening CSP for a third-party script. How do you handle it? The site was built on Aura three years ago. SEO matters now. Do you rebuild on LWR? Partner users are sharing logins with colleagues. Technically you can detect it. Should you, and what do you do about it?

## Design scenarios

Scenario A — Customer sees their company's orders. Customer Community licence, external OWD Private on Order, sharing set mapping User.Contact.AccountId  to Order.AccountId  with Read access, share group so internal support sees the same records. Apex derives the Account from UserInfo server-side — never from a client-supplied Id. Traps: relying on a sharing rule that cannot reach role-less users, and trusting an Account Id sent from the browser. Scenario B — Public product catalogue, authenticated ordering. LWR template for the catalogue's SEO. Guest sharing rule scoped to Is_Published__c = true  products only, Read Only. Public caching on the catalogue pages, which is safe because they are identical for everyone. Ordering sits behind authentication with its own Apex enforcing USER_MODE . Traps: personalised content on a cached page, and an uncapped public search method. Scenario C — Partner deal registration. Partner Community licence, partner account enabled, partner role hierarchy for manager visibility. A custom LWC submits a Lead with the partner's Account derived server-side. Approval routing via a queue. Traps: accepting the partner Account Id from the client, and no duplicate-deal check across partners — which is a business rule, not a sharing one. Scenario D — Migrating a portal from Aura to LWR. Treat it as a rebuild. Inventory every component and check which have LWR equivalents; the standard record-page components usually do not. Rewrite Aura components as LWC. Re-create pages, branding and audiences. Plan URL continuity with redirects so existing links and search rankings survive. Re-test the entire security surface, because guest access and sharing behaviour must be re-verified on the new site rather than assumed to carry over.
