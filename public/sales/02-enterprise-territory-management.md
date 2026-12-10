# 02 — Enterprise Territory Management (ETM 2.0) Architecture

## 1. Core ETM 2.0 Data Model & Lifecycle

Enterprise Territory Management decouples **account and opportunity access** from the internal HR reporting tree (`UserRole`). Only **one** `Territory2Model` can be in `Active` state at any time, while `Planning` and `Archived` models support fiscal-year modeling and auditability.

```
Territory2Model (State: Active | Planning | Archived)
   └── Territory2 (Hierarchical; Territory2TypeId)
          ├── UserTerritory2Association (Rep / Overlay / RoleInTerritory2)
          ├── ObjectTerritory2Association (Account <-> Territory2; AssociationCause)
          └── RuleItem / ObjectTerritory2AssignmentRule (Criteria Engine)
```

### ETM Objects & Architectural Implications

| Object | Key Fields | Architect Consideration |
| --- | --- | --- |
| `Territory2Model` | `State`, `ActivatedDate` | Activate annual models during maintenance windows; triggers org-wide sharing recalc |
| `Territory2` | `ParentTerritory2Id`, `AccountAccessLevel`, `OpportunityAccessLevel`, `CaseAccessLevel` | Keep depth ≤ 6 levels to constrain group-membership expansion |
| `ObjectTerritory2Association` | `ObjectId`, `Territory2Id`, `AssociationCause` (`Territory2Manual` vs `Territory2AssignmentRule`) | Manual overrides (`Territory2Manual`) survive rule re-evaluation |
| `UserTerritory2Association` | `UserId`, `Territory2Id`, `RoleInTerritory2` | Drives Opportunity Team / Forecast Manager eligibility |

> ⚠️ **Critical Pitfall:** Activating a new `Territory2Model` with 500k+ Accounts recalculates `AccountShare`, `OpportunityShare`, and `GroupMaintenance` tables asynchronously. Never run mass data loads or bulk ownership updates while a Territory Model activation job is queued.

---

## 2. Assignment Rules vs. Custom Apex Opportunity Assignment

Salesforce evaluates **Account** assignment rules natively when Accounts are created or updated (or via batch rule execution). However, **Opportunity** territory assignment is **not** automatic out-of-the-box—Salesforce provides the `TerrMgmt.OpportunityTerritory2AssignmentFilter` interface for deterministic assignment.

### Opportunity Territory Assignment Decision Matrix

| Scenario | Recommended Mechanism | Why |
| --- | --- | --- |
| Account belongs to 1 territory | `OpportunityTerritory2AssignmentFilter` Apex plugin | Automatically stamps `Opportunity.Territory2Id` from parent Account |
| Account spans multiple product/geo territories | `OpportunityTerritory2AssignmentFilter` inspecting `Opportunity.Product_Family__c` + `UserTerritory2Association` | Matches rep's territory (`OwnerId`) + product vertical cleanly |
| Complex external zip/SIC/revenue scoring | MuleSoft / Data Cloud calculates `Territory_Code__c` on Account → ETM Rule matches `Territory_Code__c` | Avoids hitting the 15-rule-item/complexity limits inside native ETM rules |

### Production Apex: `OpportunityTerritory2AssignmentFilter`

```apex
global with sharing class EnterpriseOppTerritoryFilter
    implements TerrMgmt.OpportunityTerritory2AssignmentFilter {

    global Map<Id, Id> getOpportunityTerritory2Assignments(List<Id> opportunityIds) {
        Map<Id, Id> oppToTerritory = new Map<Id, Id>();

        List<Opportunity> opps = [
            SELECT Id, AccountId, OwnerId, Territory2Id, IsClosed
            FROM Opportunity
            WHERE Id IN :opportunityIds AND IsClosed = false
        ];
        if (opps.isEmpty()) {
            return oppToTerritory;
        }

        Set<Id> accountIds = new Set<Id>();
        Set<Id> ownerIds = new Set<Id>();
        for (Opportunity o : opps) {
            if (o.AccountId != null) accountIds.add(o.AccountId);
            ownerIds.add(o.OwnerId);
        }

        // Map Account -> Active Territory IDs
        Map<Id, Set<Id>> acctTerritories = new Map<Id, Set<Id>>();
        for (ObjectTerritory2Association ota : [
            SELECT ObjectId, Territory2Id
            FROM ObjectTerritory2Association
            WHERE ObjectId IN :accountIds
              AND Territory2.Territory2Model.State = 'Active'
        ]) {
            if (!acctTerritories.containsKey(ota.ObjectId)) {
                acctTerritories.put(ota.ObjectId, new Set<Id>());
            }
            acctTerritories.get(ota.ObjectId).add(ota.Territory2Id);
        }

        // Map User -> Active Territory IDs
        Map<Id, Set<Id>> userTerritories = new Map<Id, Set<Id>>();
        for (UserTerritory2Association uta : [
            SELECT UserId, Territory2Id
            FROM UserTerritory2Association
            WHERE UserId IN :ownerIds
              AND Territory2.Territory2Model.State = 'Active'
        ]) {
            if (!userTerritories.containsKey(uta.UserId)) {
                userTerritories.put(uta.UserId, new Set<Id>());
            }
            userTerritories.get(uta.UserId).add(uta.Territory2Id);
        }

        // Choose intersection of Account Territory and Owner Territory
        for (Opportunity o : opps) {
            Set<Id> aTerrs = acctTerritories.get(o.AccountId);
            Set<Id> uTerrs = userTerritories.get(o.OwnerId);
            if (aTerrs == null || uTerrs == null) continue;

            for (Id tId : aTerrs) {
                if (uTerrs.contains(tId)) {
                    oppToTerritory.put(o.Id, tId);
                    break;
                }
            }
        }
        return oppToTerritory;
    }
}
```

> 💡 **Principal Architect Rule:** Guard `getOpportunityTerritory2Assignments` with `IsClosed = false`. Reassigning `Territory2Id` on historical Closed-Won deals during a mid-year re-org corrupts prior-quarter Territory Forecast attainment unless Finance explicitly requests restatement.

---

## 3. Sharing & Fiscal Realignment Playbook

When transitioning from FY26 to FY27 territories:
1. Clone the `Active` `Territory2Model` into a `Planning` model via Metadata/Tooling API or Setup.
2. Run **Preview Assignment Rules** on high-tier Named Accounts to audit `ObjectTerritory2Association` diffs before activation.
3. Freeze batch integrations (`Bulk API 2.0` ERP syncs) during the **Activate Territory Model** job and monitor Setup → **Background Jobs** (`Territory2Model` activation).
4. Execute a post-activation Queueable reconciliation to update `Opportunity.Territory2Id` for open pipeline only.
