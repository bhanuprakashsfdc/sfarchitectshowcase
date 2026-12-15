# Data Model, Sharing and Security — Architecture Guide

Salesforce security is layered: object access, then field access, then record access. Each layer is independent, and a user needs to clear all three. Almost every "why can't they see this record?" ticket is a question about which layer is blocking.

## The data model

## Relationship types

The decision usually comes down to two questions: does the child need its own sharing? and do you need roll-up summaries? Roll-ups require master-detail; independent sharing requires lookup. When you need both, the answer is a lookup plus a trigger-maintained rollup — accepting the write cost and the reconciliation job that goes with it.

## Many-to-many via a junction object

```mermaid
flowchart LR
    A[Course__c] -->|Master-Detail 1| J[Course_Enrollment__c<br/>junction]
    B[Student__c] -->|Master-Detail 2| J
```

Master-Detail Lookup Hierarchical Many-to- Many Required Yes, always Optional Optional Via junction Ownership Child has none Child owns itself — Junction rules Sharing Child inherits master's Independent Independent Inherits both Cascade delete Yes Optional No Yes Roll-up summary Yes No No Yes on both Reparenting Off by default Free Free — Limit per object 2 40 1 (User only) —

The first master-detail defines the primary relationship: it controls the junction's detail page look-and-feel, its ownership, and which parent's delete cascades first. Changing which is primary later is disruptive, so decide deliberately. If both parents are deleted-protected or need independent sharing, one relationship becomes a lookup instead — with the trade-offs above.

## Record types

Record types control page layouts, picklist values and business process per user segment. What they are not: a security mechanism. A user with record-level access to a record can read it regardless of whether they have that record type assigned.

```apex
// Getting record type Ids without hardcoding — hardcoded Ids break on
```

deployment

```apex
Id businessRtId = Schema.SObjectType.Account
    .getRecordTypeInfosByDeveloperName()
    .get('Business_Account')
    .getRecordTypeId();
```

Never hardcode a record type Id. The describe call is cached and cheap, and the developer name is stable across orgs.

## Field types with architectural consequences

## Field type Consequence

## Formula Not stored, so not indexable (cross-object ones

especially); recalculated on read Roll-up summary Requires master-detail; recalculation can be a performance cost on large child volumes External Id Indexed, enables upsert — the key to idempotent integration Unique Indexed, enforces uniqueness (case-sensitive option matters) Picklist Restricted vs unrestricted changes validation behaviour Multi-select picklist Cannot be grouped in reports, poor query semantics — avoid where possible Long text / rich text Not indexable, counts heavily against heap

The External Id field is the one to name unprompted in an integration conversation: it is what makes upsert  idempotent, and it is indexed, so it is also the right filter for integration queries.

## Schema design principles

1. Model for how data is queried, not only how it is entered. A relationship you will filter on should be a real lookup, not a text field holding a key.
2. Denormalise deliberately. Copying the Account name onto the Order breaks normalisation but avoids a join on every list view. That is a legitimate trade — just document it and add a maintenance path.
3. Watch object count and field count. Custom field limits per object are real, and every field on a wide object costs heap on every query. "We'll add a field" is not free at scale.
4. Data skew is a genuine architectural risk. The usual fix for ownership skew is to place the owning integration user outside the role hierarchy, so sharing recalculation does not cascade. For account data skew, distribute children across parents where the business allows, or accept it and design writes to avoid touching the parent.
## Large data volumes

## Field type Consequence

Encrypted (Shield) Not filterable or sortable in most cases Skew type Definition Symptom Ownership skew One user owns more than ~10,000 records Slow role/sharing recalculation Account data skew One Account has more than ~10,000 children Lock contention on updates Lookup skew Many records point at the same lookup value Row-lock contention Technique Use Custom indexes A selective business field on a large object (request from Support)

Big Objects are the archive answer: they scale to billions but have a fixed composite index you define at creation and cannot change, no triggers, and limited query syntax. The modelling must be right first time, which is why they are a deliberate architecture decision rather than a quick fix.

## The modelling questions to ask before drawing anything

1. What is the expected record volume per object in three years?
2. Which fields will be filtered on, and are they indexable?
3. Does the child need sharing independent of its parent?
4. Are roll-ups required, and can they be real roll-up summaries?
5. Will any single parent or owner accumulate more than 10,000 children?
6. What is the external system's key, and where does it live as an External Id? Asking these before proposing a schema is what distinguishes a designer from someone drawing boxes.
## Activities: Tasks and Events

## The architecture

Activity  is a virtual object — it does not exist as a real table you can query. Task  and Event  are the real objects; Activity  exists for reporting and for the shared layout and field configuration.

```apex
// This works — reporting only
SELECT Id, Subject FROM Task
SELECT Id, Subject FROM Event
// This does NOT work — Activity is not queryable
SELECT Id FROM Activity   // compile error
```

## Technique Use

## Skinny tables Report/list performance on wide, large objects

(Support-created) Archiving to Big Objects Billions of rows, rarely read, no triggers or standard reports Divisions Partitioning a very large org Deleting rather than soft-deleting The Recycle Bin still holds rows that affect queries

That quirk generates a steady stream of confusion: you configure fields on "Activity" in Setup, but you query, trigger and share on Task  and Event  separately.

## The polymorphic relationships

```apex
// Resolving polymorphic fields with TYPEOF
List<Task> tasks = [
    SELECT Id, Subject, WhoId, WhatId,
           TYPEOF What
               WHEN Account THEN Name, Industry
               WHEN Opportunity THEN Name, StageName, Amount
               WHEN Case THEN CaseNumber, Status
               ELSE Name
           END,
           TYPEOF Who
               WHEN Contact THEN Name, Email, AccountId
               WHEN Lead THEN Name, Company, Status
           END
    FROM Task
    WHERE ActivityDate = THIS_MONTH
```

];

```apex
// Or filter by the underlying type
List<Task> accountTasks = [
    SELECT Id, Subject FROM Task WHERE What.Type = 'Account'
```

];

```apex
// Determining type in Apex
String objectName = task.WhatId?.getSObjectType()?.getDescribe()?.getName();
```

getSObjectType()  on an Id is the clean way to branch on what a polymorphic field points at — better than checking Id prefixes, which is a pattern you still see and should not copy.

## Shared Activities

When enabled, one Task or Event relates to up to 10 Contacts (one primary) plus one WhatId .

## Field Points at Called

WhoId Contact or Lead "Name" WhatId Account, Opportunity, Case, custom objects "Related To" OwnerId User or Queue (Tasks only) Assigned To

```apex
// The junction object — only exists when Shared Activities is on
List<TaskRelation> relations = [
    SELECT Id, RelationId, TaskId, IsWhat
    FROM TaskRelation
    WHERE TaskId = :taskId AND IsWhat = false
```

]; Things to know: Enabling Shared Activities is irreversible without Salesforce Support involvement. WhoId  still holds the primary contact; the others live in TaskRelation  / EventRelation . Reporting changes shape, and existing integrations that assume one contact per activity may need rework. It is a genuine one-way architectural decision — worth flagging as such in a design discussion. Tasks: the details that matter Task t = new Task( Subject       = 'Follow up on proposal', Status        = 'Not Started', Priority      = 'High', ActivityDate  = Date.today().addDays(3),   // the due date WhoId         = contactId, WhatId        = opportunityId, OwnerId       = userOrQueueId,             // Tasks can be owned by a Queue IsReminderSet = true, ReminderDateTime = Datetime.now().addDays(3) ); Tasks can be assigned to a Queue; Events cannot. That is the standard answer for round-robin task distribution. Closed tasks are semi-immutable. Once Status  is a closed value, some fields lock down depending on org settings. Recurring tasks create a series with a parent, and updating the series versus one occurrence behaves differently. Integrations that write to recurring series are a known source of pain. ActivityDate  is a Date, not a Datetime — timezone bugs come from assuming otherwise.

Events: the details that matter Event e = new Event( Subject        = 'Discovery call', StartDateTime  = Datetime.now().addDays(1), EndDateTime    = Datetime.now().addDays(1).addHours(1), IsAllDayEvent  = false, WhoId          = contactId, WhatId         = accountId ); DurationInMinutes  and EndDateTime  are linked — set one, the other derives. IsAllDayEvent  changes which date fields are authoritative ( ActivityDate  rather than StartDateTime ). Events cannot be owned by a Queue. Recurring events use IsRecurrence  with a series of related records; editing the series versus an occurrence is a distinct operation.

## Activity security

Activities have their own access model and it does not follow the usual pattern: The IsPrivate  flag is worth knowing about: it overrides normal visibility, which occasionally surprises people building activity roll-ups or reports that suddenly under- count.

## Aspect Behaviour

## OWD Activities have a Controlled by Parent style

behaviour tied to the related record Access A user who can see the WhatId  record generally sees its activities Private flag IsPrivate  on a Task or Event hides it from everyone except the owner and admins Sharing rules Not available on Task/Event the way they are on other objects

## Einstein Activity Capture

The modern approach to logging email and calendar activity automatically. The architectural catch: captured activity is not stored as Salesforce Task and Event records in the same way — much of it lives outside the standard objects, which means it does not appear in standard reports, cannot be queried with SOQL, and is not available to Apex. Teams adopting it for convenience and then discovering their activity reporting broke is a common pattern, and naming that trade-off unprompted is a good signal.

## Common activity design problems

"Count activities on an Account." There is no roll-up summary on Activity, and WhatId  is polymorphic. The options: an aggregate query in Apex on demand, a trigger-maintained counter field, or a scheduled reconciliation job. Each has a trade-off between freshness, write cost and accuracy. "Show all activities for an Account including its Contacts'." Activities on Contacts roll up to the Account in the UI's activity timeline, but replicating that in a query means collecting both WhatId = accountId  and WhoId IN (contacts of that account)  and merging — the UI behaviour is not a single queryable relationship. "Trigger on Activity." You cannot. Write separate triggers on Task  and Event , and put the shared logic in a service class both call.

## The security layering model

## The three independent layers

```mermaid
flowchart TD
    A[User requests a record] --> B{Object access?<br/>Profile + Permission
```

Sets} B -->|No| X[Denied] B -->|Yes| C{Field access?<br/>FLS} C -->|No| D[Record visible,<br/>fields hidden] C -->|Yes| E{Record access?<br/>OWD, hierarchy, sharing} E -->|No| X E -->|Yes| F[Access granted] The rule that resolves most confusion: these layers are independent and a user must clear all three. Object access without record access shows an empty list view. Record access without object access shows nothing at all.

## What each layer controls

## Record access can only widen

This is the single most important principle. OWD sets the floor; everything else opens up from there. No sharing rule, role hierarchy or manual share can take access below the organisation-wide default.

```mermaid
flowchart LR
    A[OWD: Private<br/>the floor] --> B[Role hierarchy<br/>opens upward]
    B --> C[Sharing rules<br/>open by criteria/owner]
    C --> D[Manual sharing<br/>opens per record]
    D --> E[Apex sharing<br/>opens programmatically]
    E --> F[Teams, territories<br/>open further]
```

To restrict access you must lower the OWD — you cannot add a rule that removes it. When someone asks "how do I hide these records from that one user?", the answer is always about the floor, never about a subtractive rule.

## The two override permissions

These bypass the record layer entirely. They are the correct tool for an integration user that legitimately needs org-wide access, and a security-review finding when granted to a business profile out of convenience. View All Data  on a standard user profile is almost always a mistake. Layer Mechanism Grants Object Profile, Permission Set, Permission Set Group Create, Read, Edit, Delete, View All, Modify All Field Field-Level Security Read, Edit per field Record OWD, role hierarchy, sharing rules, manual, teams, Apex Read, Edit per record Permission Effect View All (per object) See every record of that object, ignoring sharing Modify All (per object) Edit and delete every record, ignoring sharing View All Data (org-wide) See everything, everywhere Modify All Data (org-wide) Change everything, everywhere

## Field-Level Security is not a display setting

FLS is enforced by the API, not just the UI. A field hidden by FLS is genuinely unavailable to that user — but only if the code enforces it. Apex runs in system mode by default and ignores FLS entirely.

```apex
// Ignores FLS and sharing — returns everything
List<Account> accts = [SELECT Id, Name, AnnualRevenue FROM Account];
// Enforces CRUD, FLS and sharing
List<Account> accts = [SELECT Id, Name, AnnualRevenue FROM Account WITH
```

USER_MODE];

```apex
// Sanitise a result set queried in system mode
```

SObjectAccessDecision d = Security.stripInaccessible(AccessType.READABLE, records);

```apex
List<Account> safe = (List<Account>) d.getRecords();
```

This is why an @AuraEnabled  method without USER_MODE  is a real data-exposure bug: the component is not a security boundary, and any authenticated user can call the method directly.

## The troubleshooting order

When someone cannot see a record, check in this order — it fails fast and avoids guessing:

1. Object permission — does their profile or a permission set grant Read on the object?
2. Record type — if assigned, is the layout showing the fields they expect?
3. OWD — what is the floor for this object?
4. Ownership — do they own it?
5. Role hierarchy — are they above the owner, and is "Grant Access Using Hierarchies" on for this object?
6. Sharing rules — does a criteria or owner-based rule cover them?
7. Manual or Apex share — query the __Share  object directly.
8. Teams, territories, implicit sharing — the less obvious paths.
9. FLS — they may see the record but not the field they are asking about.
```apex
// The definitive check — query the share table
List<AccountShare> shares = [
    SELECT Id, UserOrGroupId, AccountAccessLevel, RowCause
    FROM AccountShare
    WHERE AccountId = :recordId
```

]; RowCause  tells you why the access exists — Owner , Manual , Rule , ImplicitChild , Team , or a custom Apex reason. That single query answers most access questions faster than clicking through Setup.

## Implicit sharing — the one people forget

The platform grants some access automatically, with no rule anywhere in Setup: This is why a user with access to one Opportunity can suddenly see the parent Account they were never explicitly granted. It is correct behaviour, and it looks like a bug the first time you meet it.

## Sharing recalculation

Changes to OWD, the role hierarchy, or sharing rules trigger a recalculation that rewrites the share tables — which can take hours on a large org and is why those changes are planned, not made casually on a Friday afternoon. Ownership skew makes it dramatically worse: one user owning 500,000 records turns a role change into a multi-hour job.

## Implicit share Effect

Parent implicit Read on the Account for anyone with access to its child Contact, Case or Opportunity Child implicit Access to child records based on the Account's role settings Portal implicit Access between a portal user's Account and Contact

## Profiles, permission sets and groups

## The modern model

Salesforce's direction is clear: profiles shrink to a minimal baseline, permission sets carry everything else. Every user still has exactly one profile, but it should grant close to nothing. The things only a profile can do — login hours, IP ranges, default record types, page layout assignment — are why profiles still exist. Everything else belongs in permission sets.

## Why the shift matters

The old model produced profile sprawl: "Sales User — EMEA — Senior — With Discount Approval" and forty variants, each a near-copy that drifts. The permission set model composes instead:

```mermaid
flowchart LR
    P[Profile: Minimum Access<br/>login hours, layouts] --> U[User]
    PSG[PSG: Sales Rep] --> U
    PS1[PS: Opportunity Management] --> PSG
    PS2[PS: Quote Creation] --> PSG
    PS3[PS: Discount Approval] --> U
```

One profile, composable capabilities. Adding a capability to a role becomes adding a permission set to a group, not editing forty profiles. Profile Permission Set Permission Set Group Per user Exactly one Many Many Grants Baseline Additive Bundled additive Can restrict Yes (it is the baseline) No — only adds No, but muting subtracts Login hours / IP Yes No No Default record type Yes Assignable Via member sets Page layout assignment Yes No No

## Permission Set Groups and muting

PSG "Sales Manager"

```text
├ ── PS: Opportunity Management  (Read, Create, Edit on Opportunity)
├ ── PS: Forecast Access         (Read on Forecast)
├ ── PS: Team Reporting          (Run Reports, Export)
└── Muting PS                   (removes Export)
```

A muting permission set is the one exception to "permission sets only add" — it removes a permission within that group only. If the user has that permission from another source, they keep it. That subtlety matters: muting is not a revocation mechanism, it is a scoping mechanism for the group.

## Permission set licences

Some features need a separate Permission Set Licence before the permission can even be granted. A permission that appears greyed out or missing in a permission set usually means the licence is not assigned, not that you configured it wrong — a frequent source of "the docs say this exists but I can't find it".

## Session-based permission sets

A permission set that activates only within an authenticated session — useful for step-up access to sensitive operations.

```apex
// Activate for this session, typically after re-authentication
```

SessionManagement.activateSessionPermSet('Sensitive_Data_Access'); The standard use case: a user can normally do their job without access to a sensitive field or action, and elevates deliberately when required, with the elevation recorded. Naming this pattern signals security awareness beyond the basics.

## Checking permissions in code

```apex
// Custom permission — gates your own logic, not CRUD
if (FeatureManagement.checkPermission('Bypass_Order_Validation')) {
    return;   // skip the rule
}
// Object permission
if (!Schema.sObjectType.Account.isUpdateable()) {
    throw new SecurityException('No edit access on Account');
}
// Field permission
if (!Schema.sObjectType.Account.fields.AnnualRevenue.isAccessible()) {
    // omit the field rather than failing the whole page
}
// Or let the platform do it
List<Account> accts = [SELECT Id, Name FROM Account WITH USER_MODE];
```

Custom Permissions are the right tool for gating custom logic — Apex branches, Flow decisions, validation rule exemptions, integration bypasses. They are assignable via permission sets, so an admin can grant an exemption without a deployment. That is the pattern behind a good integration bypass switch.

```apex
// Validation rule using a custom permission as an escape hatch
```

AND( ISCHANGED(Status__c), NOT($Permission.Bypass_Status_Validation) ) Auditing access

```apex
// Who has a given permission set?
List<PermissionSetAssignment> assignments = [
    SELECT AssigneeId, Assignee.Name, PermissionSet.Label
    FROM PermissionSetAssignment
    WHERE PermissionSet.Name = 'Sensitive_Data_Access'
```

];

```apex
// Which permission sets grant Modify All on a given object?
List<ObjectPermissions> perms = [
    SELECT Parent.Label, SobjectType, PermissionsModifyAllRecords
    FROM ObjectPermissions
    WHERE SobjectType = 'Account' AND PermissionsModifyAllRecords = true
```

];

```apex
// Which field permissions exist for a field?
List<FieldPermissions> fps = [
    SELECT Parent.Label, PermissionsRead, PermissionsEdit
    FROM FieldPermissions
    WHERE Field = 'Account.AnnualRevenue'
```

]; These queries are how you actually answer "who can see salary data?" — clicking through Setup does not scale past a handful of profiles, and the ObjectPermissions  / FieldPermissions  objects are the reliable source.

## Design rules

1. Minimum Access profile as the default. New users start with almost nothing; capability comes from permission sets.
2. One permission set per capability, named for the capability ( Opportunity_Management ), not for the role.
3. Permission set groups per persona, composed from capability sets.
4. Never grant Modify All Data  to a business profile. For an integration user, grant it deliberately and document why.
5. Custom permissions for custom logic — never branch on profile name in Apex, which is brittle and breaks the moment someone clones the profile.
6. Audit with SOQL, not by clicking through Setup. Record-level access Organisation-Wide Defaults
## OWD Meaning

## Private Only the owner and those above them in the

hierarchy Public Read Only Everyone reads; only owner and hierarchy edit Public Read/Write Everyone reads and edits Public Read/Write/Transfer Plus ownership change (Lead, Case) Controlled by Parent Inherits the master's access (master-detail children)

Separate internal and external defaults exist: the external default governs Experience Cloud and portal users and can be more restrictive than the internal one. Setting external to Private while internal stays Public Read Only is the standard starting posture for a community. Start restrictive. Tightening OWD later triggers a full sharing recalculation across the org and can take hours; opening it is cheap. Getting this backwards is a real project risk.

## The role hierarchy

Roles exist for record access, not for reporting structure — although they usually mirror it. A user sees records owned by anyone below them in the hierarchy. The controls that matter: "Grant Access Using Hierarchies" can be switched off — but only for custom objects. Standard objects always honour the hierarchy. This is how you build an object where a manager genuinely cannot see their reports' records. Role does not grant object access. A user with a senior role and no object permission still sees nothing. Roles are a shallow tree by design. Deep hierarchies slow sharing recalculation; keep them as flat as the business allows.

## Sharing rules

Owner-based:    records owned by [Public Group / Role / Role & Subordinates] shared with [Public Group / Role / Role & Subordinates] access level [Read Only / Read Write] Criteria-based: records where [field] [operator] [value] shared with [group/role] access level [Read Only / Read Write] Criteria-based rules re-evaluate when a record changes, which is what makes them powerful — and also what makes a criteria rule on a high-churn field expensive on a large object. Limits to know: roughly 300 sharing rules per object, of which about 50 can be criteria- based. Orgs that model access with dozens of near-identical rules hit this, and the fix is usually a redesign around public groups rather than more rules.

## OWD Meaning

Public Full Access Everything including transfer (Campaign)

## Manual sharing

The Share button, available when OWD is more restrictive than Public Read/Write. The critical behaviour: manual shares are deleted when record ownership changes. A user who was granted access manually loses it silently the moment the record is reassigned. This is correct by design and surprises everyone the first time.

## Teams

Account Teams, Opportunity Teams and Case Teams grant access to named users per record, with a role and an access level per member. Default teams can be defined per user and applied automatically. Use them when access follows people working together on a record rather than a rule. Where a rule can express it, a sharing rule is cheaper to maintain than teams on thousands of records.

## Territory Management

Enterprise Territory Management assigns Accounts to territories and users to territories, granting access through that model rather than through ownership. It is powerful for large sales organisations with geography- or segment-based coverage, and heavy: it is a significant implementation with its own assignment rules and recalculation costs. Name it as the right answer for complex, many-to-many sales coverage; do not reach for it to solve a problem three sharing rules would handle.

## The full picture

```mermaid
flowchart TD
    A[Can the user see this record?] --> B{Owner?}
    B -->|Yes| Y[Yes]
    B -->|No| C{OWD public?}
    C -->|Yes| Y
    C -->|No| D{Above owner<br/>in hierarchy?}
    D -->|Yes, and hierarchy<br/>access enabled| Y
    D -->|No| E{Sharing rule<br/>applies?}
    E -->|Yes| Y
    E -->|No| F{Manual or<br/>Apex share?}
    F -->|Yes| Y
    F -->|No| G{Team, territory<br/>or implicit?}
    G -->|Yes| Y
    G -->|No| H{View All /<br/>Modify All?}
    H -->|Yes| Y
    H -->|No| N[No access]
```

## Choosing the mechanism

The boundary worth stating: declarative sharing handles "who owns it" and "what field does it have". Apex sharing handles everything else. If you can express the rule as a filter on the record's own fields, use a sharing rule — it recalculates automatically and needs no maintenance.

## Apex sharing

## When declarative cannot express the rule

Sharing rules filter on the record's own fields and its owner. Apex sharing is for everything else: Access depends on a related record's field ("share the Case with the Account's assigned specialist"). Access depends on a calculation ("share deals above the reviewer's approval threshold"). Access depends on external state ("share with whoever is on call right now"). Access is time-bound ("grant edit access for the duration of the review"). Membership comes from a custom object rather than a group or role.

## Requirement Mechanism

## Everyone in a region sees regional records Criteria-based sharing rule

Managers see their reports' records Role hierarchy A specific user needs one record Manual share A named set of people work an account Account Team Access depends on a related record's field Apex sharing Access depends on a calculation or external state Apex sharing Complex geography or segment coverage Territory Management An integration user needs everything View All  / Modify All  on the permission set

## The share objects

Note the naming: custom object Project__c  gives Project__Share  — __c  becomes __Share , and the access field is simply AccessLevel . Share objects only exist when the OWD is more restrictive than Public Read/Write. If OWD is public, there is nothing to share and the object is not available.

## Declaring a custom row cause

Before writing Apex shares, define a Sharing Reason on the custom object (Setup → Object → Apex Sharing Reasons). It gives the share a stable, identifiable RowCause .

```apex
// Referenced in Apex as Schema.<Object>Share.RowCause.<ReasonName>
```

## Schema.Project__Share.RowCause.Reviewer_Access__c

Why it matters: A custom row cause survives ownership changes (unlike Manual ), cannot be removed by users, and is identifiable — so you can find and clean up exactly the shares your code created without touching anyone else's. Object Share object Access field Account AccountShare AccountAccessLevel Opportunity OpportunityShare OpportunityAccessLevel Case CaseShare CaseAccessLevel Project__c Project__Share AccessLevel Row cause Deletable by user Recalculated by platform Owner No Yes Rule No Yes Manual Yes No — deleted on owner change Custom Apex reason No No — you own it

## Creating shares

```apex
public with sharing class ProjectSharingService {
    public static void grantReviewerAccess(Map<Id, Id> projectToReviewer) {
        List<Project__Share> shares = new List<Project__Share>();
        for (Id projectId : projectToReviewer.keySet()) {
            shares.add(new Project__Share(
                ParentId      = projectId,
                UserOrGroupId = projectToReviewer.get(projectId),
                AccessLevel   = 'Edit',            // Read, Edit (never
'All')
                RowCause      =
Schema.Project__Share.RowCause.Reviewer_Access__c
            ));
        }
        // allOrNone false — a duplicate share is not a reason to fail the
batch
        List<Database.SaveResult> results = Database.insert(shares, false);
        for (Integer i = 0; i < results.size(); i++) {
            if (results[i].isSuccess()) continue;
            for (Database.Error err : results[i].getErrors()) {
                // FIELD_INTEGRITY_EXCEPTION on a duplicate is expected and
benign
                if (err.getStatusCode() ==
StatusCode.FIELD_INTEGRITY_EXCEPTION) continue;
                Logger.error('Share failed for project ' +
shares[i].ParentId,
                             err.getMessage());
            }
        }
    }
}
```

Three details that separate working code from a demo:

1. AccessLevel  cannot be 'All'  — that is reserved for the owner. Setting it throws.
2. Duplicate shares throw, so allOrNone = false  plus status-code inspection is the correct shape.
3. The share must be at least as permissive as the OWD or it is rejected — you cannot share Read  when OWD is already Read .
## Maintaining shares

The part people forget: the platform does not recalculate custom Apex shares. When the reviewer changes, your old share is still there.

```apex
public static void syncReviewerAccess(Map<Id, Id> projectToReviewer) {
    // 1. Remove shares this code previously created
    delete [
        SELECT Id FROM Project__Share
        WHERE ParentId IN :projectToReviewer.keySet()
          AND RowCause = :Schema.Project__Share.RowCause.Reviewer_Access__c
    ];
    // 2. Recreate from current state
    grantReviewerAccess(projectToReviewer);
}
```

Filtering the delete by RowCause  is essential — a blanket delete of Project__Share would remove owner and rule-based shares too, and the platform would fight you to restore them.

## Where to call it from

```apex
// After insert: the record exists, so it can be shared
protected override void afterInsert() {
    ProjectSharingService.grantReviewerAccess(buildMap(newList, null));
}
// After update: only when the driving field actually changed
protected override void afterUpdate() {
    Map<Id, Id> changed = new Map<Id, Id>();
    for (Project__c p : newList) {
        Project__c old = oldMap.get(p.Id);
        if (p.Reviewer__c != old.Reviewer__c) changed.put(p.Id,
p.Reviewer__c);
    }
    if (!changed.isEmpty())
ProjectSharingService.syncReviewerAccess(changed);
}
```

Shares must be created after insert — the record needs an Id. And filtering by actual field change is what keeps a bulk update from rewriting every share in the org.

## Volume considerations

Share records are real rows. An object with 1 million records and 10 shares each is 10 million share rows, which affects: Query performance — the optimiser consults the share table for non-admin users, which is why a query can be selective for an admin and non-selective for everyone else. Recalculation time — role and OWD changes rewrite these rows. Storage and DML limits — a batch creating shares for 200 parents with 20 users each is 4,000 DML rows. At high volume, consider whether access could be modelled with public groups and a sharing rule instead — one rule replaces millions of individual share rows.

## The without sharing  alternative

Sometimes the requirement is not "give this user access" but "let this specific process see everything". A without sharing  service class is simpler than manufacturing shares — but it is a deliberate, documented decision, and it must not leak: the class should expose only the narrow operation that needs elevation, never a general-purpose query method.

```apex
public without sharing class ProjectAggregateService {
    // Deliberately elevated: returns counts only, never records
    public static Map<Id, Integer> countAllProjectsByOwner(Set<Id> ownerIds)
{
        Map<Id, Integer> counts = new Map<Id, Integer>();
        for (AggregateResult ar : [
            SELECT OwnerId oid, COUNT(Id) total FROM Project__c
            WHERE OwnerId IN :ownerIds GROUP BY OwnerId
        ]) {
            counts.put((Id) ar.get('oid'), (Integer) ar.get('total'));
        }
        return counts;
    }
}
```

Returning aggregates rather than records is what makes this defensible in a security review — the user learns a count they are entitled to see, not data they are not.

Queues, groups and Experience Cloud Queues versus public groups The distinction that gets asked constantly: A queue is an ownership construct; a group is a sharing construct. Records sit in a queue waiting to be claimed; a group is only ever a target you share to.

```apex
// Assigning to a queue is just setting OwnerId to the Group Id
```

Group supportQueue = [

```sql
    SELECT Id FROM Group WHERE DeveloperName = 'Tier_2_Support' AND Type =
'Queue'
```

];

```apex
Case c = new Case(Subject = 'Escalated issue', OwnerId = supportQueue.Id);
```

insert c;

```apex
// Claiming from a queue
```

c.OwnerId = UserInfo.getUserId(); update c; Note Type = 'Queue'  — both queues and public groups live in the Group  object, distinguished by Type  ( Queue , Regular , Role , RoleAndSubordinates , AllInternalUsers ). That is why a UserOrGroupId  on a share record can be a user, a role, a group or a queue. Queue Public Group Can own records Yes No Purpose Work distribution Sharing and access targets Appears in Owner fields, list views Sharing rules, folder access Objects Case, Lead, Task, custom objects, Order N/A Members Users, roles, roles & subordinates, groups Users, roles, roles & subordinates, other groups Members get Owner-level access to queued records Whatever the sharing rule grants

Public group composition Groups can contain other groups, which is what keeps access models maintainable: Public Group: EMEA Sales

```text
├ ── Role & Subordinates: EMEA Director
├ ── Public Group: EMEA Specialists
└── User: contractor@example.com
```

One sharing rule targeting EMEA Sales  then covers everyone, and membership changes never touch the rule. The alternative — dozens of rules, one per role — is how orgs hit the sharing rule limit.

## Querying membership

```apex
// Direct members only — nested groups are NOT expanded here
List<GroupMember> members = [
    SELECT UserOrGroupId, Group.DeveloperName
    FROM GroupMember
    WHERE Group.DeveloperName = 'EMEA_Sales'
```

]; The gotcha: GroupMember  gives direct membership, not the effective flattened set. For "is this user effectively in this group?", query the Group  and recursively resolve, or check the share records directly — which is usually the more honest answer anyway. Experience Cloud security This is where security mistakes become public, so it deserves disproportionate care. Licence types and what they can access: Licence Roles Sharing rules Typical use Customer Community No Sharing sets High-volume self-service Customer Community Plus Yes Yes Customers needing more access Partner Community Yes Yes Resellers, distributors Guest User No Guest sharing rules only Unauthenticated visitors

High-volume Customer Community users have no role, which means the role hierarchy grants them nothing and ordinary sharing rules do not apply. Access comes from sharing sets and share groups instead — a separate mechanism that maps the user's Account or Contact to the records they may see.

## The guest user

The highest-risk surface in the platform, because it is unauthenticated and public. The platform now enforces several protections that were previously optional: Guest users cannot own records. Org-wide defaults for guest users are forced to Private and cannot be raised. Guest access is granted only through guest user sharing rules, which are capped at Read Only. "Secure guest user record access" is enforced rather than a toggle. Even so, the recurring failure modes are:

**Mistake Consequence**

Over-permissioned guest profile Objects exposed to the internet without sharing  Apex called from a guest page Sharing bypassed entirely for anonymous users An @AuraEnabled  method with no FLS on a

```apex
public site
```

## Any visitor can call it directly with any

parameters Broad guest sharing rules More records public than intended Sensitive fields left readable Data leak with no login required

```apex
// On a public site this is a genuine breach, not a code-quality issue
@AuraEnabled(cacheable=true)
public static List<Contact> searchContacts(String term) {
    return Database.query('SELECT Id, Name, Email, Phone FROM Contact WHERE
Name LIKE \'%' + term + '%\'');
}
// Correct: sharing enforced, FLS enforced, input bound, output bounded
@AuraEnabled(cacheable=true)
public static List<Contact> searchContacts(String term) {
    if (String.isBlank(term) || term.length() < 3) return new List<Contact>
();
    String pattern = '%' + String.escapeSingleQuotes(term) + '%';
    return [
        SELECT Id, Name FROM Contact
        WHERE Name LIKE :pattern AND Is_Public__c = true
        WITH USER_MODE
        LIMIT 20
    ];
}
```

Note what changed beyond the security keywords: fewer fields returned, an explicit Is_Public__c  filter, a minimum term length, and a row cap. Defence in depth, not one keyword.

## An Experience Cloud review checklist

1. Guest profile grants the minimum objects and fields — audit it field by field.
2. No without sharing  class is reachable from a guest context.
3. Every @AuraEnabled  method used publicly enforces USER_MODE  and validates input.
4. Guest sharing rules are scoped to exactly the records intended.
5. Sensitive fields are hidden by FLS on the guest profile, not merely omitted from a layout.
6. Public pages are tested while logged out, in a private browser window — the single most effective check, and the one most often skipped.
7. Object access for community licences is granted via sharing sets, not by loosening OWD.
## Questions and scenarios

## Tier 1 — fundamentals

Q. Master-detail versus lookup? Master-detail: required, child inherits the master's sharing, cascade delete, roll-up summaries available, 2 per object. Lookup: optional, child has independent sharing and ownership, no roll-ups, 40 per object. Q. Can OWD be overridden downward by a sharing rule? No. OWD is the floor; every other mechanism only widens access. To restrict, lower the OWD. Q. Difference between a queue and a public group? A queue can own records and is a work-distribution construct. A public group cannot own anything and exists as a target for sharing rules and folder access. Both live in the Group  object, distinguished by Type . Q. What does a role grant? Record access to anything owned below it in the hierarchy. It grants no object or field access at all. Q. Can you switch off hierarchy-based access? Only on custom objects, via "Grant Access Using Hierarchies". Standard objects always honour it. Q. What happens to a manual share when ownership changes? It is deleted. Custom Apex row causes survive; Manual  does not. Q. Is Activity  queryable? No — it is a virtual object for reporting and shared configuration. Query Task  and Event  separately, and write separate triggers for each. Q. Are record types a security mechanism? No. They control layouts, picklist values and business process. A user with record access sees the record regardless of record type assignment.

## Tier 2 — applied

Q. A user cannot see a record. Walk me through your diagnosis. Object permission first, then OWD, ownership, role hierarchy (and whether hierarchy access is enabled for that object), sharing rules, manual and Apex shares, teams and territories, then implicit sharing. The fastest route is querying the __Share  object and reading RowCause  — it tells you which mechanism is or is not granting access. Q. A query is selective for an admin and non-selective for a sales user. Why? With a

```apex
private OWD, the optimiser consults the sharing table first for non-admin users. If that
```

path returns too many rows, the query is not selective. This is a production-only bug class because sandboxes rarely reproduce the data volume or the sharing shape. Q. Your Apex share disappears whenever the record owner changes. Why? You used RowCause = 'Manual' . Manual shares are deleted on owner change by design. Define a custom Apex Sharing Reason on the object and use that instead.

Q. When do you need Apex sharing rather than a sharing rule? When the rule cannot be expressed as a filter on the record's own fields or owner — access driven by a related record's field, a calculation, external state, time-bounded access, or membership stored in a custom object. Q. An integration user owns 800,000 records and role changes now take hours. What is happening? Ownership skew. Sharing recalculation cascades through the hierarchy for every record that user owns. Standard fix: place the integration user outside the role hierarchy so recalculation does not propagate. Q. How do you give a support agent access to Cases for accounts in their region only? Criteria-based sharing rule on the Case's region field (or the Account's, if the field is on Case via formula — noting cross-object formulas are not indexable and may not be usable in criteria), sharing to a public group containing that region's agents. If the rule depends on data not on the Case itself, that is the Apex sharing case. Q. Why might a user see an Account they were never granted access to? Implicit parent sharing — access to a child Contact, Case or Opportunity grants Read on the parent Account automatically. It is correct behaviour and looks like a bug the first time you meet it.

## Tier 3 — design

Q. Design the sharing model for a company with 5,000 sales users across three regions, where reps see only their own deals, managers see their team's, and a central deal desk sees everything above a threshold. OWD Private on Opportunity. Role hierarchy mirroring region and management structure covers reps and managers with no rules at all. The deal desk is the interesting part: "above a threshold" is a field on the record, so a criteria-based sharing rule to a Deal Desk public group handles it — unless the threshold varies by region or changes frequently, in which case Apex sharing with a custom row cause is the honest answer. Then raise the operational point: 5,000 users means recalculation cost matters, so keep the hierarchy shallow and watch for ownership skew. Q. An org has 180 profiles. Migrate them. Audit what each actually grants using ObjectPermissions  and FieldPermissions  queries rather than clicking through Setup. Identify the common baseline — that becomes one minimal profile. Decompose the differences into capability-based permission sets, then compose personas as permission set groups. Migrate one profile at a time with the old and new running in parallel so you can compare effective access before cutting over. The hard part is not technical; it is getting agreement on which differences were deliberate and which were accidents. Q. When would you use without sharing  instead of creating shares? When the requirement is "this specific process needs to see everything" rather than "this user should have access". A duplicate-check that must detect records the user cannot see, or

an aggregate count across the org. The discipline: expose only the narrow operation, return aggregates or booleans rather than records where possible, and document why the elevation exists. Q. A public Experience Cloud site needs to show a product catalogue. Design the access. Guest profile with Read on the catalogue object and only the display fields — audited field by field. Guest sharing rules scoped to published records only, via an Is_Published__c  flag. Any Apex enforces USER_MODE , validates input and caps rows. No without sharing  class reachable from the site. Then the step people skip: test the whole site logged out in a private window, and verify with the API what a guest can actually retrieve, not just what the page displays. Q. Argue for and against a deep role hierarchy. For: it expresses management structure directly, grants access with no rules to maintain, and is intuitive to admins. Against: recalculation cost grows with depth, access becomes implicit and hard to audit, and reorganisations become expensive change events. The defensible position is the shallowest hierarchy that expresses genuine access needs, with sharing rules for cross- cutting access rather than roles invented to create visibility.

## Tier 4 — genuinely ambiguous

An audit finds 40 users with View All Data  who do not need it. Removing it will break workflows they rely on daily. What is your plan? A field contains data that should never have been collected. It has been synced to three external systems. What do you do first? The business wants managers to see their reports' records, except for records flagged confidential. Explain what is and is not possible, and what you would propose. An org's sharing model works but nobody understands it, and the person who built it has left. A change is needed next week. How do you proceed?

## Design scenarios

Scenario A — Confidential records within a hierarchy. The requirement in the Tier 4 list is the interesting one because the naive answer is impossible: the role hierarchy grants access and cannot be selectively revoked. The real options are to move confidential records to a separate object with hierarchy access disabled, to lower OWD and grant normal access via sharing rules that exclude confidential records by criteria, or to accept hierarchy visibility and control at the field level with FLS. Recognising that the first instinct does not work is the point of the question. Scenario B — Time-bounded access for a review period.

```apex
// Grant on review start, with a custom row cause so it is identifiable
```

insert new Project__Share( ParentId      = projectId, UserOrGroupId = reviewerId, AccessLevel   = 'Edit', RowCause      = Schema.Project__Share.RowCause.Review_Period__c );

```apex
// Scheduled job revokes when the review window closes
```

delete [

```sql
    SELECT Id FROM Project__Share
    WHERE RowCause = :Schema.Project__Share.RowCause.Review_Period__c
      AND Parent.Review_End_Date__c < TODAY
```

]; The custom row cause is what makes the cleanup safe — it targets exactly the shares this process created. Scenario C — Round-robin case assignment. Cases land in a queue (owned by the Group  record), agents claim them or an assignment process distributes them. Queue members get owner-level access to queued records without any sharing rule, which is precisely why a queue rather than a group is the answer here. Scenario D — A partner should see only their own orders in a community. Partner Community licence (which has roles), OWD Private external, and a sharing set mapping the user's Contact or Account to the Order's related Account. For high-volume Customer Community users with no role, sharing sets are the only mechanism available — ordinary sharing rules will not reach them, and that constraint is the thing to name.
