# R07: Security & Sharing Model — Declarative and in Apex

> Org → object → field → record access, role hierarchy, sharing rules, Apex managed sharing, user mode, restriction rules, and how to design a security model from scratch.

> **How to use this guide:** Designing role hierarchy, sharing, and permission architecture from scratch is a core architect responsibility — focus on least privilege and maintainability.

---

# 1. The Access Layers

| Layer | Controls | Configured by |
| --- | --- | --- |
| Org | Who can log in, when, from where | Login hours/IP ranges (profile), MFA, SSO, session settings |
| Object (CRUD) | Create, Read, Edit, Delete, View All, Modify All on an object | Profiles, Permission Sets, Permission Set Groups |
| Field (FLS) | Read / Edit per field | Permission sets / profiles |
| Record | Which rows | OWD, role hierarchy, sharing rules, teams, manual/Apex sharing, territories, restriction rules |
| App/UI | What users see | Apps, page layouts, Dynamic Forms visibility, record types |
| Feature | System permissions | "Modify All Data", "View Setup", "API Enabled", custom permissions |

> **💡 Remember:** Layout visibility ≠ security. A field removed from the layout is still accessible via API, reports and LWC if FLS allows. Permission sets first. Salesforce's direction: minimal profile ("Minimum Access – Salesforce") + permission sets/groups for everything else. Permissions on profiles are planned to be retired over time.

# 2. Record-Level Sharing

## Organization-Wide Defaults (OWD)

| OWD | Meaning | Typical objects |
| --- | --- | --- |
| Private | Only owner + above in hierarchy + shared | Opportunity, Order, Case in B2B, sensitive custom objects |
| Public Read Only | Everyone reads; owner edits | Product catalogue, reference data |
| Public Read/Write | Everyone reads & edits | Low-sensitivity collaboration objects |
| Public Read/Write/Transfer | Also transfer ownership | Lead, Case |
| Controlled by Parent | Detail inherits master record access | Master-detail children (Order Items) |
| Public Full Access | Campaign only | Campaign |

OWD has Default Internal Access and Default External Access (external ≤ internal). Start as restrictive as the most restricted user needs, then open with sharing.

## Opening access (from broadest to most specific)

Role hierarchy — managers see subordinates' records (can disable "Grant Access Using Hierarchies" for custom objects).

Sharing rules — owner-based (records owned by group/role X) or criteria-based (field values) → share to public groups, roles, roles & subordinates, territories. Read or Read/Write.

Guest user sharing rules — for Experience Cloud unauthenticated users (Read Only only).

Teams — Account, Opportunity, Case teams.

Territory management (Enterprise Territory Management) — for sales territories.

Manual sharing — owner shares one record (removed when owner changes).

Apex managed sharing — programmatic __Share rows with custom Row Cause (kept when owner changes).

Implicit sharing — parent read of Account when user can access child Opportunity/Case/Contact; portal/community sharing sets and share groups.

## Restricting access

| Feature | Use |
| --- | --- |
| Restriction Rules | Filter which records users see even if sharing grants access (e.g. support agents only see Cases for their region). Work on custom objects, Contract, Event, Task, Time Sheet, etc. |
| Scoping Rules | Default filter for list views/searches (doesn't restrict security) |
| Record types + page layouts | Not security — UX only |
| Field-level encryption (Shield Platform Encryption) | Encrypt data at rest; deterministic encryption allows filtering |

# 3. Sharing in Apex

| Keyword | Behaviour |
| --- | --- |
| with sharing | Enforces current user's record sharing |
| without sharing | Ignores sharing (system context) — still runs in system mode for CRUD/FLS |
| inherited sharing | Uses caller's mode; if top-level entry (e.g. LWC, REST) → with sharing. Recommended for utility/service classes |
| No keyword | Inherits from caller; if entry point → effectively without sharing (except some contexts). Avoid |

> **⚠️ Gotcha:** with sharing enforces record access only. It does not enforce CRUD or FLS. For that use WITH USER_MODE, AccessLevel.USER_MODE, Security.stripInaccessible(), or describe checks. Sharing is determined by the class where the method is defined, not where it's called — except inherited sharing. Inner classes do not inherit the outer class's sharing setting. Triggers always run in system context (without sharing). Handlers called from triggers follow their own declaration.

## CRUD & FLS enforcement options

| Option | Behaviour | When |
| --- | --- | --- |
| WITH USER_MODE (SOQL) / AccessLevel.USER_MODE (DML, Database.query) | Enforces sharing + CRUD + FLS; reports all inaccessible fields; supports polymorphic fields and WHERE clause fields | Default choice for user-facing code |
| WITH SECURITY_ENFORCED | Throws on first inaccessible field in SELECT (not WHERE); no sharing enforcement | Legacy; prefer USER_MODE |
| Security.stripInaccessible(AccessType, records) | Removes inaccessible fields silently; returns getRemovedFields() | When you want graceful degradation (e.g. return what user can see) |
| Schema.sObjectType.X.isCreateable() / field describe | Manual checks | Fine-grained custom logic |
| Permission set groups with muting | Remove perms from a group | Admin-side |

```apex
// User mode read + write
List<Invoice__c> invs = [SELECT Id, Amount__c, Status__c FROM Invoice__c WHERE Account__c = :accId WITH USER_MODE];
Database.update(invs, AccessLevel.USER_MODE);
// Mixed: system mode for platform bookkeeping, user mode for user-requested data
Database.insert(auditRows, AccessLevel.SYSTEM_MODE);
// Graceful FLS SObjectAccessDecision d = Security.stripInaccessible(AccessType.READABLE, [SELECT Id, Name, SSN__c FROM Contact WHERE Id IN :ids]);
List<Contact> safe = (List<Contact>) d.getRecords();
Set<String> removed = d.getRemovedFields().get('Contact');
// Run as a permission set (Permission Set–based User Mode, newer feature)
//
Database.query(q, AccessLevel.USER_MODE.withPermissionSetId(psId));
```

## Apex Managed Sharing

| // Share Parcel__c records with the assessor's public group, with a custom Row Cause "Assessor_Access__c" public without sharing class ParcelSharingService {        // needs to write share rows regardless of user access public static void shareWithAssessors(List<Parcel__c> parcels) { List<Parcel__Share> shares = new List<Parcel__Share>(); for (Parcel__c p : parcels) { if (p.Assessor_Group_Id__c == null) continue; shares.add(new Parcel__Share( ParentId = p.Id, UserOrGroupId = p.Assessor_Group_Id__c, AccessLevel = 'Edit',                                  // Read | Edit | All (All not settable) RowCause = Schema.Parcel__Share.RowCause.Assessor_Access__c)); } Database.SaveResult[] res = Database.insert(shares, false); // FIELD_FILTER_VALIDATION_EXCEPTION or INSUFFICIENT_ACCESS if OWD is already public → log } public static void revoke(Set<Id> parcelIds) { delete [SELECT Id FROM Parcel__Share WHERE ParentId IN :parcelIds AND RowCause = :Schema.Parcel__Share.RowCause.Assessor_Access__c]; } } |
| --- | --- | --- |

| Share object | Fields |
| --- | --- |
| Custom Object__Share | ParentId, UserOrGroupId, AccessLevel, RowCause |
| AccountShare | AccountAccessLevel, OpportunityAccessLevel, CaseAccessLevel, ContactAccessLevel |
| OpportunityShare / CaseShare / LeadShare | OpportunityAccessLevel etc.; RowCause Manual only for standard objects |

> **💡 Remember:** Custom Row Causes exist only on custom objects. For standard objects Apex sharing uses RowCause = Manual (lost on owner change → re-apply in trigger). Apex sharing is not possible when OWD is Public Read/Write for that object, or Controlled by Parent. Recalculate with a Batch class registered under Apex Sharing Recalculation on the object.

# 4. Permission Architecture Design

## A pattern that scales

| Artefact | Contains | Example |
| --- | --- | --- |
| Minimum Access profile | Login, licence, page layout assignment (until layouts move), default app | Custom Minimum Access |
| Feature permission sets (small, composable) | Object CRUD + FLS + Apex classes + custom permissions for ONE capability | OMS_Order_Cancel, OMS_Payment_View, Invoice_Edit |
| Permission Set Groups (personas) | Bundle feature PS for a job role; muting PS to remove | PSG_Store_Agent, PSG_Fulfilment_Manager |
| Custom Permissions | Toggle code/validation behaviour | Bypass_Order_Validation, checked via FeatureManagement.checkPermission |
| Public Groups & Queues | Sharing targets & work routing | Grp_EMEA_Fulfilment |
| Roles | Visibility up the management chain — only as deep as reporting needs | Region → Country → Store Manager |

> **🎯 In Practice:** Enterprise OMS: "Set up custom objects, permission sets, profiles, roles and sharing rules from scratch, establishing a centralized security and sharing management process". Architectural walkthrough: (1) persona matrix (Store agent, CSR, Fulfilment, Finance, Integration user) × object × CRUD/FLS in a spreadsheet as the source of truth; (2) OWD Private for OrderSummary/Invoice, region-based criteria sharing rules (NA vs EMEA); (3) feature PS + PSG per persona; (4) integration users with Salesforce Integration licence & API-only PS; (5) security spec reviewed in deployment reviews — any new field needs FLS entry in the matrix. NPSP (Non-Profit Organization): "centralized security specifications" and UK-regulated drug management → restricted field access (FLS) on medication fields, audit (Field History / Field Audit Trail), Restriction Rules or Private OWD for medical records.

# 5. Experience Cloud & External Users

| Licence type | Sharing tools |
| --- | --- |
| Customer Community (high volume) | Sharing Sets (access via Account/Contact lookup match), Share Groups — no roles, no sharing rules |
| Customer Community Plus / Partner Community | Roles (up to 3 per account), sharing rules, external OWD, super user access |
| Guest (unauthenticated) | Guest user sharing rules (read only), secure guest record access, no ownership of new records (assign to internal owner) |

> **⚠️ Gotcha:** Never mark @AuraEnabled methods without sharing if they're reachable by guest users — classic data-leak finding in security reviews.

# 6. Data Protection & Compliance

| Feature | Purpose |
| --- | --- |
| Shield Platform Encryption | Encrypt fields/files at rest; probabilistic vs deterministic |
| Event Monitoring | Login, API, report export, Apex execution logs; Transaction Security policies |
| Field Audit Trail | History up to 10 years (standard Field History = 18 months, 20 fields per object) |
| Data Mask (sandbox) | Anonymise PII after sandbox refresh |
| Privacy Center / Consent (Individual, ContactPointConsent) | GDPR, CCPA handling |
| Setup Audit Trail | Admin changes, 180 days |
| Health Check / Security Center | Baseline security score |

# 7. Debugging "User Can't See Record" — Checklist

Is the user active with the right licence and app?

Object permission (Read) via profile/PS/PSG? Any muting PS?

Record-level: owner? role above owner? sharing rule matching? team member? manual/Apex share exists? Use Sharing button → "Why?" / Sharing Hierarchy on the record.

Restriction Rule filtering it out?

FLS on the field (for a missing field, not a missing record)?

Record type / page layout / Dynamic Forms visibility hides the component?

LWC/Apex running with sharing + USER_MODE while user lacks access — or without sharing exposing too much?

Query UserRecordAccess: SELECT RecordId, HasReadAccess, HasEditAccess, MaxAccessLevel FROM UserRecordAccess WHERE UserId = :u AND RecordId = :r.

# 8. Testing Security in Apex

```apex
@IsTest static void agentCannotSeeOtherRegionInvoices()  {
    User agent = TestUsers.withPermissionSetGroup('PSG_Store_Agent', 'NA_Agent_Role');
    Invoice__c emea = TestData.invoice('EMEA');
    System.runAs(agent)  {
        // runAs enforces record sharing, not CRUD/FLS by itself
        List<Invoice__c> visible = [SELECT Id FROM Invoice__c WHERE Id = :emea.Id WITH USER_MODE];
        Assert.areEqual(0, visible.size(), 'NA agent must not see EMEA invoice');
    }
}
```

> **💡 Remember:** System.runAs applies the user's sharing and profile/PS permissions for record access, but code still runs system mode for CRUD/FLS unless you use USER_MODE or describe checks — test both. Assigning permission sets in tests: insert PermissionSetAssignment inside System.runAs(new User(Id = UserInfo.getUserId())) to avoid MIXED_DML. Permission Set Groups need recalculation: call Test.calculatePermissionSetGroup(psgIds) before runAs.
