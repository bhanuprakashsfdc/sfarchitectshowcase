# Salesforce Trigger Frameworks & Apex Triggers — Lead-Level Guide

A trigger framework exists to solve three problems: execution order you control, recursion you can prove is bounded, and logic you can bypass or test in isolation. Everything below builds from that.

## Why a framework at all

Logic written directly in a .trigger  file fails for reasons that only appear at scale, which is why junior developers rarely see them and leads are hired to prevent them. The five concrete failures:

1. No execution order. Salesforce gives no guarantee about the order two triggers on the same object fire in. Two teams each add a trigger, and the behaviour depends on undocumented internals.
2. No bypass. A data migration needs to skip validation logic. With logic in the trigger there is no seam to switch it off, so someone comments out code and deploys it.
3. Untestable units. You can only invoke trigger logic by performing DML. You cannot unit-test a single branch; every test is an integration test and the suite gets slow.
4. Recursion is unmanaged. Trigger fires, updates a related record, that record's trigger updates this one back. Without a shared control point there is nowhere to put the guard.
5. Context branching sprawl. if (Trigger.isBefore && Trigger.isInsert)  blocks accumulate until the trigger is 800 lines and nobody can tell which branch owns which rule. A framework must buy you five things. Judge any framework — yours or one you inherit — against this list:
## Requirement What it means in practice

One trigger per object The only file with the trigger  keyword; it delegates immediately Deterministic order You can state which handler runs second, and change it without editing code Bypass control Turn off a handler for a user, a profile, a migration, or a whole object

A framework that does not give you bypass and recursion control is a naming convention, not a framework.

## The maturity ladder

Six levels, each solving a problem the one below it could not. In an interview, being able to say why you would stop at a level is worth more than knowing the top one.

## Tracing the call path

The same DML, traced through each level. Notice how the number of hops grows and where the decision about what runs moves.

## Requirement What it means in practice

## Recursion control A single place that answers "have I already

processed this record in this transaction?" Testable units Handler logic callable without DML, so branches get real unit tests Level Pattern Solves Costs you 0 Logic in .trigger Nothing Everything 1 One trigger + static handler class Code organisation No order, no bypass 2 Virtual base class handler Uniform contract, bypass, loop count Order still compile- time 3 Interface + dispatcher Handlers become swappable units More boilerplate 4 Metadata-driven (Trigger Actions) Order and bypass as config, not code Indirection, Type.forName 5 Domain layer (fflib) Full separation of domain/service/selector Steep learning curve, heavy

```mermaid
flowchart TD
    subgraph L1[Level 1 - static handler]
        A1[DML] --> B1[AccountTrigger] --> C1[Handler.run] --> D1[Service
```

method] end subgraph L2[Level 2 - virtual base] A2[DML] --> B2[AccountTrigger] --> C2[TriggerHandler.run<br/>bypass + loop check] --> D2[override afterUpdate] --> E2[Service method] end subgraph L4[Level 4 - metadata driven] A4[DML] --> B4[AccountTrigger] --> C4[Dispatcher.run] --> D4[query CMDT<br/>ordered actions] --> E4[Type.forName<br/>newInstance] --> F4[action.execute] end The practical consequence: at Level 1 you read the handler to know what runs. At Level 4 you read a Custom Metadata table. That is the trade — configurability bought with indirection. A worked trace, one Account update, Level 4: To reorder, you edit step 4's data. No deployment of Apex, no regression test of the handler.

## Three scenarios, implemented at every level

To make the levels comparable, each one below implements the same three rules on Account. Read them once here, then watch how the structure changes while the logic stays identical.

## Step What happens Where it is defined

1 update accounts; Caller 2 AccountTrigger  fires, before update AccountTrigger.trigger 3 Dispatcher reads CMDT for SObject=Account, Context=Before Update Trigger_Action__mdt  rows 4 Returns 2 rows: AssignAccountRating  (order 10), ValidateAccountType  (order 20) Metadata, not code 5 Checks bypass permission for each CMDT + Custom Permission 6 Instantiates and runs each in order Type.forName 7 Each mutates Trigger.new  or calls addError Action classes

R3 lives on Contact, not Account — included deliberately, because a framework that only works for single-object rules is not a framework. Level 0 — logic in the trigger (anti-pattern)

```apex
trigger AccountTrigger on Account (before insert, after update) {
    for (Account a : Trigger.new) {
        if (Trigger.isBefore && Trigger.isInsert) {
            a.Rating = a.AnnualRevenue > 1000000 ? 'Hot' : 'Warm';
        }
    }
    // SOQL inside a loop lurking three merges from now
}
```

Show this only to describe what you migrated away from.

## Level 1 — one trigger, static handler

The minimum professional bar. The trigger is a router and holds no logic.

```apex
trigger AccountTrigger on Account (
    before insert, before update, before delete,
    after insert, after update, after delete, after undelete) {
    AccountTriggerHandler.run();
}
public with sharing class AccountTriggerHandler {
    public static void run() {
        switch on Trigger.operationType {
            when BEFORE_INSERT  { onBeforeInsert(Trigger.new); }
            when BEFORE_UPDATE  { onBeforeUpdate(Trigger.new,
Trigger.oldMap); }
            when AFTER_INSERT   { onAfterInsert(Trigger.new); }
            when AFTER_UPDATE   { onAfterUpdate(Trigger.new, Trigger.oldMap);
Rule Context Logic
R1 —
Rating
before insert, before update Rating = Hot if AnnualRevenue >
1,000,000, else Warm
R2 —
Protect
before delete Block delete if the Account has any
open Opportunity
R3 —
Count
after insert, after update, after
delete, after undelete on Contact
Maintain Contact_Count__c  on the
parent Account

}
        }
    }
    private static void onBeforeInsert(List<Account> newList) {
        AccountRatingService.assignRating(newList);
    }
    private static void onBeforeUpdate(List<Account> newList, Map<Id,
Account> oldMap) {
        AccountRatingService.assignRating(newList);
    }
    // ...
}
```

Trigger.operationType  returning a System.TriggerOperation  enum is cleaner than nested isBefore / isInsert  booleans and is what interviewers expect to see now. Full Level 1 implementation. Everything static, everything explicit. Roughly 60 lines for three rules.

```apex
trigger AccountTrigger on Account (
    before insert, before update, before delete) {
    AccountTriggerHandler.run();
}
trigger ContactTrigger on Contact (
    after insert, after update, after delete, after undelete) {
    ContactTriggerHandler.run();
}
public with sharing class AccountTriggerHandler {
    public static void run() {
        switch on Trigger.operationType {
            when BEFORE_INSERT, BEFORE_UPDATE { assignRating((List<Account>)
Trigger.new); }
            when BEFORE_DELETE { protectWithOpenOpps((Map<Id, Account>)
Trigger.oldMap); }
            when else { }
        }
    }
    // R1
    private static void assignRating(List<Account> accounts) {
        for (Account a : accounts) {

a.Rating = (a.AnnualRevenue != null && a.AnnualRevenue > 1000000)
                ? 'Hot' : 'Warm';
        }
    }
    // R2
    private static void protectWithOpenOpps(Map<Id, Account> oldMap) {
        Set<Id> blocked = new Set<Id>();
        for (AggregateResult ar : [
            SELECT AccountId acctId
            FROM Opportunity
            WHERE AccountId IN :oldMap.keySet() AND IsClosed = false
            GROUP BY AccountId
        ]) {
            blocked.add((Id) ar.get('acctId'));
        }
        for (Id acctId : blocked) {
            oldMap.get(acctId).addError('Cannot delete an Account with open
Opportunities');
        }
    }
}
public with sharing class ContactTriggerHandler {
    public static void run() {
        Set<Id> accountIds = new Set<Id>();
        collectAccountIds(Trigger.new, accountIds);
        collectAccountIds(Trigger.old, accountIds);
        if (!accountIds.isEmpty()) {
            recountContacts(accountIds);   // R3
        }
    }
    private static void collectAccountIds(List<SObject> records, Set<Id>
target) {
        if (records == null) return;
        for (Contact c : (List<Contact>) records) {
            if (c.AccountId != null) target.add(c.AccountId);
        }
    }
    private static void recountContacts(Set<Id> accountIds) {
        Map<Id, Integer> counts = new Map<Id, Integer>();

for (AggregateResult ar : [
            SELECT AccountId acctId, COUNT(Id) total
            FROM Contact
            WHERE AccountId IN :accountIds
            GROUP BY AccountId
        ]) {
            counts.put((Id) ar.get('acctId'), (Integer) ar.get('total'));
        }
        List<Account> toUpdate = new List<Account>();
        for (Account a : [SELECT Id, Contact_Count__c FROM Account WHERE Id
IN :accountIds]) {
            Integer newCount = counts.get(a.Id) ?? 0;
            if (a.Contact_Count__c != newCount) {
                a.Contact_Count__c = newCount;
                toUpdate.add(a);
            }
        }
        if (!toUpdate.isEmpty()) update toUpdate;
    }
}
```

What Level 1 already gets right: bulkified, one query per rule, change-check before DML, both old and new parents collected. What it cannot do: disable R2 for a migration without editing code; guarantee R1 runs before another team's rating rule; unit-test assignRating  without a DML operation, because it is private and driven by Trigger  context.

## Level 2 — virtual base class

The pattern most orgs land on. A TriggerHandler  base class defines virtual no-op methods; each object's handler overrides only what it needs. This is the shape of Kevin O'Hara's widely-copied sfdc-trigger-framework .

```apex
public virtual class TriggerHandler {
    private static Map<String, LoopCount> loopCountMap = new Map<String,
LoopCount>();
    private static Set<String> bypassedHandlers = new Set<String>();
    public void run() {
        if (!validateRun()) return;
        addToLoopCount();
        switch on Trigger.operationType {

when BEFORE_INSERT { this.beforeInsert(); }
            when BEFORE_UPDATE { this.beforeUpdate(); }
            when BEFORE_DELETE { this.beforeDelete(); }
            when AFTER_INSERT  { this.afterInsert(); }
            when AFTER_UPDATE  { this.afterUpdate(); }
            when AFTER_DELETE  { this.afterDelete(); }
            when AFTER_UNDELETE { this.afterUndelete(); }
        }
    }
    protected virtual void beforeInsert() {}
    protected virtual void beforeUpdate() {}
    protected virtual void beforeDelete() {}
    protected virtual void afterInsert()  {}
    protected virtual void afterUpdate()  {}
    protected virtual void afterDelete()  {}
    protected virtual void afterUndelete() {}
    public static void bypass(String handlerName) {
bypassedHandlers.add(handlerName); }
    public static void clearBypass(String handlerName) {
bypassedHandlers.remove(handlerName); }
    public static Boolean isBypassed(String handlerName) { return
bypassedHandlers.contains(handlerName); }
    private Boolean validateRun() {
        if (!Trigger.isExecuting) {
            throw new TriggerHandlerException('Handler called outside trigger
context');
        }
        return !bypassedHandlers.contains(getHandlerName());
    }
    private String getHandlerName() {
        return String.valueOf(this).substring(0,
String.valueOf(this).indexOf(':'));
    }
    public class TriggerHandlerException extends Exception {}
}
```

An object handler then reads cleanly:

```apex
public with sharing class AccountTriggerHandler extends TriggerHandler {
    private List<Account> newList;
    private Map<Id, Account> oldMap;
    public AccountTriggerHandler() {
        this.newList = (List<Account>) Trigger.new;
        this.oldMap  = (Map<Id, Account>) Trigger.oldMap;
    }
    protected override void beforeInsert() {
        AccountRatingService.assignRating(newList);
    }
    protected override void afterUpdate() {
        List<Account> changed = filterOwnerChanged();
        if (!changed.isEmpty()) {
            AccountShareService.recalculate(changed);
        }
    }
    private List<Account> filterOwnerChanged() {
        List<Account> result = new List<Account>();
        for (Account a : newList) {
            if (a.OwnerId != oldMap.get(a.Id).OwnerId) result.add(a);
        }
        return result;
    }
}
```

Bypass in a data load becomes one honest line: TriggerHandler.bypass('AccountTriggerHandler'); Full Level 2 implementation of R1, R2, R3. The base class from above, plus:

```apex
trigger AccountTrigger on Account (before insert, before update, before
```

delete) { new AccountTriggerHandler().run(); }

```apex
trigger ContactTrigger on Contact (
    after insert, after update, after delete, after undelete) {
    new ContactTriggerHandler().run();
}

public with sharing class AccountTriggerHandler extends TriggerHandler {
    private List<Account> newList;
    private Map<Id, Account> oldMap;
    public AccountTriggerHandler() {
        this.newList = (List<Account>) Trigger.new;
        this.oldMap  = (Map<Id, Account>) Trigger.oldMap;
    }
    protected override void beforeInsert() {
AccountRatingService.assign(newList); }
    protected override void beforeUpdate() {
AccountRatingService.assign(newList); }
    protected override void beforeDelete() {
AccountProtectionService.blockIfOpenOpps(oldMap); }
}
public with sharing class ContactTriggerHandler extends TriggerHandler {
    protected override void afterInsert()   { recount(); }
    protected override void afterUpdate()   { recount(); }
    protected override void afterDelete()   { recount(); }
    protected override void afterUndelete() { recount(); }
    private void recount() {
        Set<Id> accountIds = new Set<Id>();
        AccountContactCountService.collectParents(Trigger.new, accountIds);
        AccountContactCountService.collectParents(Trigger.old, accountIds);
        AccountContactCountService.recount(accountIds);
    }
}
```

The rules themselves now live in services that know nothing about triggers — which is the whole point:

```apex
public with sharing class AccountRatingService {
    // R1 — pure, testable with in-memory records, no DML
    public static void assign(List<Account> accounts) {
        for (Account a : accounts) {
            a.Rating = (a.AnnualRevenue != null && a.AnnualRevenue > 1000000)
                ? 'Hot' : 'Warm';
        }

}
}
public with sharing class AccountProtectionService {
    // R2
    public static void blockIfOpenOpps(Map<Id, Account> oldMap) {
        for (AggregateResult ar : [
            SELECT AccountId acctId FROM Opportunity
            WHERE AccountId IN :oldMap.keySet() AND IsClosed = false
            GROUP BY AccountId
        ]) {
            oldMap.get((Id) ar.get('acctId'))
                  .addError('Cannot delete an Account with open
Opportunities');
        }
    }
}
```

The test that Level 1 could not write, now trivial:

```apex
@IsTest
```

static void ratingIsHotAboveThreshold() {

```apex
    List<Account> accounts = new List<Account>{
        new Account(Name = 'Big',   AnnualRevenue = 2000000),
        new Account(Name = 'Small', AnnualRevenue = 50000),
        new Account(Name = 'Null',  AnnualRevenue = null)
    };
    AccountRatingService.assign(accounts);   // no DML, no governor cost
    Assert.areEqual('Hot',  accounts[0].Rating);
    Assert.areEqual('Warm', accounts[1].Rating);
    Assert.areEqual('Warm', accounts[2].Rating, 'Null revenue must not
```

throw'); } And the bypass that Level 1 could not offer:

```apex
public class AccountMigration {
    public static void loadLegacyAccounts(List<Account> records) {
        TriggerHandler.bypass('AccountTriggerHandler');
        try {
            insert records;
        } finally {
            TriggerHandler.clearBypass('AccountTriggerHandler');   // always
restore
        }
    }
}
```

Still missing at Level 2: ordering is compile-time. If a second team needs a rule to run between R1 and R2, someone edits AccountTriggerHandler  and both teams' tests re- run. That friction is what pushes large orgs to Level 4.

## Level 3 — interface and dispatcher

Handlers implement a narrow interface so the dispatcher can hold an ordered list of them. Each rule is now a class you can unit-test with a plain constructor and no DML.

```apex
public interface TriggerAction {
    void execute(List<SObject> newList, Map<Id, SObject> oldMap);
}
public with sharing class AssignAccountRating implements TriggerAction {
    public void execute(List<SObject> newList, Map<Id, SObject> oldMap) {
        for (Account a : (List<Account>) newList) {
            a.Rating = a.AnnualRevenue > 1000000 ? 'Hot' : 'Warm';
        }
    }
}
```

The gain over Level 2 is testability: new AssignAccountRating().execute(accounts, null)  with in-memory records, no insert , no governor cost. Full Level 3 implementation. Each rule becomes its own class with a single public method, and a dispatcher holds the ordered list.

```apex
public interface TriggerAction {
    void execute(List<SObject> newList, Map<Id, SObject> oldMap);
}

// R1
public with sharing class AssignAccountRating implements TriggerAction {
    public void execute(List<SObject> newList, Map<Id, SObject> oldMap) {
        for (Account a : (List<Account>) newList) {
            a.Rating = (a.AnnualRevenue != null && a.AnnualRevenue > 1000000)
                ? 'Hot' : 'Warm';
        }
    }
}
// R2
public with sharing class BlockAccountDeleteWithOpenOpps implements
```

## TriggerAction {

```apex
    public void execute(List<SObject> newList, Map<Id, SObject> oldMap) {
        for (AggregateResult ar : [
            SELECT AccountId acctId FROM Opportunity
            WHERE AccountId IN :oldMap.keySet() AND IsClosed = false
            GROUP BY AccountId
        ]) {
            oldMap.get((Id) ar.get('acctId'))
                  .addError('Cannot delete an Account with open
Opportunities');
        }
    }
}
// R3
public with sharing class RecountAccountContacts implements TriggerAction {
    public void execute(List<SObject> newList, Map<Id, SObject> oldMap) {
        Set<Id> accountIds = new Set<Id>();
        if (newList != null) {
            for (Contact c : (List<Contact>) newList) {
                if (c.AccountId != null) accountIds.add(c.AccountId);
            }
        }
        if (oldMap != null) {
            for (Contact c : (List<Contact>) oldMap.values()) {
                if (c.AccountId != null) accountIds.add(c.AccountId);
            }
        }
        AccountContactCountService.recount(accountIds);
    }
}
```

The dispatcher declares order explicitly, in one readable place:

```apex
public with sharing class TriggerDispatcher {
    private static final Map<String, List<TriggerAction>> ACTIONS =
        new Map<String, List<TriggerAction>>{
            'Account.BEFORE_INSERT' => new List<TriggerAction>{ new
AssignAccountRating() },
            'Account.BEFORE_UPDATE' => new List<TriggerAction>{ new
AssignAccountRating() },
            'Account.BEFORE_DELETE' => new List<TriggerAction>{ new
BlockAccountDeleteWithOpenOpps() },
            'Contact.AFTER_INSERT'  => new List<TriggerAction>{ new
RecountAccountContacts() },
            'Contact.AFTER_UPDATE'  => new List<TriggerAction>{ new
RecountAccountContacts() },
            'Contact.AFTER_DELETE'  => new List<TriggerAction>{ new
RecountAccountContacts() },
            'Contact.AFTER_UNDELETE'=> new List<TriggerAction>{ new
RecountAccountContacts() }
        };
    public static void run(String sObjectName) {
        String key = sObjectName + '.' +
String.valueOf(Trigger.operationType);
        List<TriggerAction> actions = ACTIONS.get(key);
        if (actions == null) return;
        for (TriggerAction action : actions) {
            action.execute(Trigger.new, Trigger.oldMap);
        }
    }
}
```

The trigger collapses to one line per object: TriggerDispatcher.run('Account'); What you gained: inserting a rule between R1 and R2 is a one-line change to a map, and every rule is independently unit-testable via new AssignAccountRating().execute(...) . What still hurts: that map is Apex. Changing order in production still needs a deployment. Level 4 — metadata-driven (Trigger Actions Framework) The pattern to name if asked what you would build today for a large multi-team org. Mitch Spano's Trigger Actions Framework is the well-known open-source implementation. Order, bypass, and even which classes run are Custom Metadata records; the Apex resolves class names at runtime with Type.forName() .

A CMDT record per action, roughly: And a dispatcher that reads the config and instantiates:

```apex
public with sharing class MetadataTriggerDispatcher {
    public static void run(System.TriggerOperation context, String
sObjectName) {
        for (Trigger_Action__mdt cfg : getActions(context, sObjectName)) {
            if (cfg.Bypass_Execution__c) continue;
            Type actionType = Type.forName(cfg.Apex_Class_Name__c);
            if (actionType == null) {
                throw new DispatcherException('Unknown class: ' +
cfg.Apex_Class_Name__c);
            }
            TriggerAction action = (TriggerAction) actionType.newInstance();
            action.execute(Trigger.new, Trigger.oldMap);
        }
    }
    private static List<Trigger_Action__mdt> getActions(
        System.TriggerOperation context, String sObjectName) {
        return [
            SELECT Apex_Class_Name__c, Bypass_Execution__c
            FROM Trigger_Action__mdt
            WHERE SObject__c = :sObjectName
              AND Context__c = :String.valueOf(context)
            ORDER BY Order__c ASC
        ];
Field Example
SObject Account
Context Before Insert
Apex_Class_Name__c AssignAccountRating
Order__c 10
Bypass_Execution__c false
Required_Permission__c Bypass_Account_Rules

}
    public class DispatcherException extends Exception {}
}
```

What this buys: reordering two rules is a metadata deployment, not a code change and regression test. Disabling a misbehaving rule in production is a CMDT edit. The cost is indirection — a new developer cannot read the trigger and know what runs. Full Level 4 implementation. The action classes are unchanged from Level 3 — that is the point. Only the wiring moves out of Apex. The CMDT rows that now define behaviour:

```apex
public with sharing class MetadataTriggerDispatcher {
    public static void run() {
        String sObjectName = getSObjectName();
        String context = String.valueOf(Trigger.operationType);
        for (Trigger_Action__mdt cfg : [
            SELECT Apex_Class_Name__c, Bypass_Execution__c,
Bypass_Permission__c
            FROM Trigger_Action__mdt
            WHERE SObject__c = :sObjectName
              AND Context__c = :context
              AND Active__c = true
            ORDER BY Order__c ASC
        ]) {
            if (isBypassed(cfg)) continue;
            TriggerAction action = instantiate(cfg.Apex_Class_Name__c);
            action.execute(Trigger.new, Trigger.oldMap);
        }
    }
    private static Boolean isBypassed(Trigger_Action__mdt cfg) {
        if (cfg.Bypass_Execution__c) return true;
SObject Context Apex Class Order Bypass Bypass Permission
Account BEFORE_INSERT AssignAccountRating 10 false Bypass_Account_Rules
Account BEFORE_UPDATE AssignAccountRating 10 false Bypass_Account_Rules
Account BEFORE_DELETE BlockAccountDeleteWithOpenOpps 10 false Bypass_Account_Rules
Contact AFTER_INSERT RecountAccountContacts 10 false Bypass_Contact_Rules
Contact AFTER_DELETE RecountAccountContacts 10 false Bypass_Contact_Rules

return String.isNotBlank(cfg.Bypass_Permission__c)
            && FeatureManagement.checkPermission(cfg.Bypass_Permission__c);
    }
    private static TriggerAction instantiate(String className) {
        Type t = Type.forName(className);
        if (t == null) {
            throw new DispatcherException('Unknown Apex class: ' +
className);
        }
        Object instance = t.newInstance();
        if (!(instance instanceof TriggerAction)) {
            throw new DispatcherException(className + ' must implement
TriggerAction');
        }
        return (TriggerAction) instance;
    }
    private static String getSObjectName() {
        List<SObject> records = Trigger.new != null ? Trigger.new :
Trigger.old;
        return records[0].getSObjectType().getDescribe().getName();
    }
    public class DispatcherException extends Exception {}
}
```

Every trigger in the org is now identical:

```apex
trigger AccountTrigger on Account (
    before insert, before update, before delete,
    after insert, after update, after delete, after undelete) {
    MetadataTriggerDispatcher.run();
}
```

Trace it through three real situations: Situation What you change Deployment needed? R1 must run after a new tax rule Set the tax rule's Order__c  to 5 No — CMDT only R2 breaks in production at 2am Tick Bypass_Execution__c  on that row No

Three of four incidents resolve without a deployment. That is the argument for Level 4, and it is an operations argument, not an elegance argument — which is how to pitch it. The honest downsides, worth volunteering: Type.forName  failures are runtime, not compile-time. A renamed class deploys cleanly and breaks in production. Mitigate with a scheduled validator that instantiates every configured class, or a test that asserts every CMDT row resolves. A new developer reading AccountTrigger  learns nothing about what runs. One extra SOQL query per trigger context. Cheap, but non-zero, and it counts toward the same 100. Level 5 — domain layer (fflib / Apex Enterprise Patterns) The trigger delegates to a Domain class (record-level behaviour), which calls Service classes (business transactions) that use Selector classes (all SOQL) and a Unit of Work (batched DML in dependency order).

```apex
public inherited sharing class Accounts extends fflib_SObjectDomain {
    public Accounts(List<Account> records) { super(records); }
    public override void onApplyDefaults() {
        for (Account a : (List<Account>) Records) {
            if (a.Rating == null) a.Rating = 'Warm';
        }
    }
    public override void onValidate(Map<Id, SObject> existing) {
        for (Account a : (List<Account>) Records) {
            Account old = (Account) existing.get(a.Id);
            if (old.Type == 'Customer' && a.Type != 'Customer') {
                a.Type.addError('Cannot downgrade an existing customer');
            }
        }
    }
Situation What you change Deployment
needed?
Integration user must skip all
Account rules
Assign Bypass_Account_Rules
Custom Permission
No
R1's threshold changes to
5,000,000
Edit AssignAccountRating Yes

public class Constructor implements fflib_SObjectDomain.IConstructable {
        public fflib_SObjectDomain construct(List<SObject> records) {
            return new Accounts(records);
        }
    }
}
```

Be honest about the trade-off in an interview: fflib is genuinely excellent for large ISV or multi-year enterprise builds where mocking and layering pay off, and genuinely overkill for a 12-object org with two developers. Naming that trade-off unprompted is a lead-level signal. Full Level 5 implementation of the same three rules. Note how R1 and R2 move into the Domain class as lifecycle overrides, while R3 — which touches a different object — moves into a Service coordinating a Selector and a Unit of Work.

```apex
public inherited sharing class Accounts extends fflib_SObjectDomain {
    public Accounts(List<Account> records) { super(records); }
    // R1 — runs on insert and update automatically
    public override void onApplyDefaults() {
        assignRating();
    }
    public override void onBeforeUpdate(Map<Id, SObject> existing) {
        assignRating();
    }
    private void assignRating() {
        for (Account a : (List<Account>) Records) {
            a.Rating = (a.AnnualRevenue != null && a.AnnualRevenue > 1000000)
                ? 'Hot' : 'Warm';
        }
    }
    // R2
    public override void onBeforeDelete() {
        Map<Id, Account> byId = new Map<Id, Account>((List<Account>)
Records);
        Set<Id> withOpenOpps = OpportunitiesSelector.newInstance()

.selectAccountIdsWithOpenOpps(byId.keySet());
        for (Id acctId : withOpenOpps) {

byId.get(acctId).addError('Cannot delete an Account with open
Opportunities');
        }
    }
    public class Constructor implements fflib_SObjectDomain.IConstructable {
        public fflib_SObjectDomain construct(List<SObject> records) {
            return new Accounts(records);
        }
    }
}
public inherited sharing class Contacts extends fflib_SObjectDomain {
    public Contacts(List<Contact> records) { super(records); }
    // R3 — delegate cross-object work to a service
    public override void onAfterInsert()   { recount(); }
    public override void onAfterUpdate(Map<Id, SObject> existing) {
recount(); }
    public override void onAfterDelete()   { recount(); }
    private void recount() {
        AccountContactCountService.recount(parentIds());
    }
    private Set<Id> parentIds() {
        Set<Id> ids = new Set<Id>();
        for (Contact c : (List<Contact>) Records) {
            if (c.AccountId != null) ids.add(c.AccountId);
        }
        return ids;
    }
    public class Constructor implements fflib_SObjectDomain.IConstructable {
        public fflib_SObjectDomain construct(List<SObject> records) {
            return new Contacts(records);
        }
    }
}
```

All SOQL lives in Selectors, which is what makes the domain mockable:

```apex
public inherited sharing class OpportunitiesSelector extends
```

fflib_SObjectSelector {

```apex
    public static OpportunitiesSelector newInstance() {
        return (OpportunitiesSelector)
Application.Selector.newInstance(Opportunity.SObjectType);
    }
    public Schema.SObjectType getSObjectType() { return
Opportunity.SObjectType; }
    public List<Schema.SObjectField> getSObjectFieldList() {
        return new List<Schema.SObjectField>{
            Opportunity.Id, Opportunity.AccountId, Opportunity.IsClosed
        };
    }
    public Set<Id> selectAccountIdsWithOpenOpps(Set<Id> accountIds) {
        Set<Id> result = new Set<Id>();
        for (Opportunity o : (List<Opportunity>) Database.query(
            newQueryFactory()
                .setCondition('AccountId IN :accountIds AND IsClosed =
false')
                .toSOQL()
        )) {
            result.add(o.AccountId);
        }
        return result;
    }
}
```

And the service batches its writes through a Unit of Work, so parent updates are deduped and committed once:

```apex
public with sharing class AccountContactCountService {
    public static void recount(Set<Id> accountIds) {
        if (accountIds.isEmpty()) return;
        fflib_ISObjectUnitOfWork uow = Application.UnitOfWork.newInstance();
        Map<Id, Integer> counts =
ContactsSelector.newInstance().countByAccount(accountIds);
        for (Account a :
AccountsSelector.newInstance().selectById(accountIds)) {
            Integer newCount = counts.get(a.Id) ?? 0;
            if (a.Contact_Count__c != newCount) {
                a.Contact_Count__c = newCount;
                uow.registerDirty(a);
            }
        }
        uow.commitWork();
    }
}
```

The payoff: AccountContactCountService  can be unit-tested with mocked selectors and a mocked Unit of Work, so the test runs with zero SOQL and zero DML. On a suite of 3,000 tests that is the difference between a 20-minute and a 3-minute CI run. The cost: four classes and a registry ( Application ) to express what Level 2 did in one service method. For a 12-object org this is overhead; for a 200-object org with six squads it is what keeps the suite runnable.

## Where to stop

Small org, one or two developers, under ~15 automated objects → Level 2. Multiple squads sharing objects, frequent reordering, need to disable rules in production → Level 4. ISV package, heavy service-layer reuse, mock-driven testing culture → Level 5. Climbing further than the org's operating maturity is a real cost, not a neutral choice.

## Best practices for establishing a framework

## The non-negotiables

One trigger per object. Enforce it in code review and, ideally, in a CI static-analysis rule. Two triggers on one object means undefined order.

Trigger file contains no logic. One line: instantiate and run. If there is an if  in the .trigger  file, it is in the wrong place. Handler holds no SOQL and no DML. Those belong in selector and service classes. The handler decides what to call and with which subset of records. All logic bulkified. No SOQL, DML, or @future  call inside a for  loop. Assume 200 records always, because chunking guarantees it. Filter before you act. Never pass the whole Trigger.new  to a service that only cares about records whose Stage changed. Build the filtered list in the handler. Declare sharing explicitly. with sharing , without sharing , or inherited sharing on every class — never rely on the default. Context methods are thin. afterUpdate()  should read like a table of contents: three or four named service calls, nothing else.

## Filtering: the pattern worth memorising

Most trigger bugs come from operating on records that did not actually change. The recycling pattern:

```apex
public static List<Opportunity> filterChanged(
    List<Opportunity> newList, Map<Id, Opportunity> oldMap, SObjectField
```

field) {

```apex
    List<Opportunity> changed = new List<Opportunity>();
    for (Opportunity opp : newList) {
        Opportunity old = oldMap?.get(opp.Id);
        if (old == null || opp.get(field) != old.get(field)) {
            changed.add(opp);
        }
    }
    return changed;
}
```

Called as filterChanged(Trigger.new, Trigger.oldMap, Opportunity.StageName) . This single habit removes a large share of recursion and performance problems before they start, because downstream logic never fires on untouched records. Before vs after: the decision rule Do this Context Why Set fields on the triggering record before No DML needed; assigning to Trigger.new  persists

Updating the triggering record via explicit DML in an after  trigger is the single most common cause of self-recursion. Do it in before  instead.

## Bypass strategy

Build three bypass levers, not one:

1. Code-level — TriggerHandler.bypass('AccountTriggerHandler')  for a known migration script or a service that must not re-enter.
2. Permission-level — a Custom Permission like Bypass_Account_Automation , checked via FeatureManagement.checkPermission() . Lets an integration user skip rules without a deployment.
3. Config-level — a Hierarchy Custom Setting or CMDT flag per object and per handler, so an admin can disable one rule during an incident at 2am without calling you. Always restore bypasses in a finally  block. A bypass leaked across a transaction is a genuinely nasty bug to trace.
## Rolling this out on a legacy org

You will rarely get to build greenfield. The realistic sequence, and a strong answer to "how would you introduce a framework here?":

1. Inventory first. Query ApexTrigger  via the Tooling API for every object with more than one active trigger. That list is your risk register.
2. Freeze the surface. Agree with the team that no new .trigger  files get created; new logic goes into handler classes even before the framework exists.
3. Characterisation tests. Before refactoring an object, write tests that capture the current behaviour — including behaviour you think is wrong. You cannot safely refactor what you cannot assert.
## Do this Context Why

Validate and addError() before Blocks the save cheaply Create or update related records after Record Ids exist only after insert Roll up to a parent after Needs committed child state Send a callout after , via async Callouts are illegal in trigger context Read Trigger.new  field values either But Trigger.new  is read-only in after

4. Migrate one object at a time, starting with a low-traffic one to prove the pattern, not the highest-risk one.
5. Consolidate duplicate triggers on the same object into one handler with explicit ordering. This is where you will find behaviour that only worked by accident.
6. Add bypass and recursion control last, once the structure is stable — adding them mid-refactor makes failures ambiguous. Point 3 is the one most candidates miss and the one senior interviewers care about.
## Recursion — and why the standard fix is wrong

## The naive guard everyone writes

```apex
public class AccountTriggerHandler {
    private static Boolean hasRun = false;
    public static void run() {
        if (hasRun) return;
        hasRun = true;
        // ... logic
    }
}
```

This is the answer most candidates give, and it contains a production-grade bug.

## The 200-record chunking trap

Salesforce processes DML in chunks of 200 records. A Data Loader  batch of 1,000 records, or a Batch Apex scope of 2,000, fires your trigger five or ten separate times inside the same transaction. Static variables do not reset between chunks. So: records 1–200 process. hasRun  is now true . Records 201–1000 are silently skipped. No error, no log entry — the data is just quietly wrong, and it only shows up in bulk loads, which is to say it passes every test you wrote with 5 records. This is the single best recursion question to be ready for, because the wrong answer sounds right.

## Correct pattern 1 — track processed record Ids

Guard on identity, not on a boolean.

```apex
public class RecursionGuard {
    private static Map<String, Set<Id>> processed = new Map<String, Set<Id>>
();
    public static Set<Id> unprocessed(String key, Set<Id> candidateIds) {
        if (!processed.containsKey(key)) {
            processed.put(key, new Set<Id>());
        }
        Set<Id> already = processed.get(key);
        Set<Id> toRun = new Set<Id>();
        for (Id recordId : candidateIds) {
            if (!already.contains(recordId)) {
                toRun.add(recordId);
                already.add(recordId);
            }
        }
        return toRun;
    }
    @TestVisible
    private static void reset() { processed.clear(); }
}
```

Used as:

```apex
Set<Id> toProcess = RecursionGuard.unprocessed('Account.rollup',
Trigger.newMap.keySet());
if (!toProcess.isEmpty()) {
    AccountRollupService.recalculate(toProcess);
}
```

Chunk two brings 200 different Ids, so they process correctly. A genuine re-entry brings the same Ids, so it stops. That is the distinction the boolean cannot make.

## Correct pattern 2 — bounded loop count

Sometimes you want re-entry, just not infinite re-entry (a rollup that legitimately cascades two levels). Cap it instead of blocking it:

```apex
public class LoopGuard {
    private static Map<String, Integer> counts = new Map<String, Integer>();
    private static final Integer MAX = 3;
    public static Boolean canRun(String key) {
        Integer current = counts.get(key) ?? 0;
        if (current >= MAX) return false;
        counts.put(key, current + 1);
        return true;
    }
}
```

Correct pattern 3 — do not recurse in the first place The best recursion fix is structural, and this is the lead-level answer: Use before  context to set fields on the triggering record. No DML, no re-entry, no guard needed. A large share of recursion guards exist only because someone did an update  in an after  trigger on the record that just fired it. Filter by actual field change. If the rollup only runs when Amount  changes, and the re-entrant update only touches Description , the filter stops recursion for free and correctly. Compare before writing. Only add a record to the update list if the new value genuinely differs from the current one. A no-op DML still fires triggers. for (Account parent : parentsToUpdate) {

```apex
    Decimal newTotal = totals.get(parent.Id) ?? 0;
    if (parent.Total_Opportunity_Value__c != newTotal) {   // guard before
DML
        parent.Total_Opportunity_Value__c = newTotal;
        dirty.add(parent);
    }
}
if (!dirty.isEmpty()) update dirty;
```

Where static state does and does not survive A frequent follow-up question: Boundary Statics survive? Across 200-record chunks in one DML Yes — this is the trap Across trigger re-fire from workflow field update Yes

That last row is worth stating unprompted: Database.rollback()  restores records but not static variables, so a guard set before a rolled-back operation stays set. It is a real source of "the retry did nothing" bugs.

## Recursion in async contexts

Because each async entry is a fresh transaction, statics are useless as a guard there. If a Queueable updates records whose trigger enqueues another Queueable, you have an infinite chain that governor limits will not stop quickly. Guard with persisted state instead — a field, a Platform Event replay check, or an attempt counter on a custom log object. Order of execution, and Flow vs Trigger on the same record The save order Know this cold. Interviewers use it as a fast competence filter.

```mermaid
flowchart TD
    A[Load old record<br/>overwrite with new values] --> B[System validation]
    B --> C[Before-save flows]
    C --> D[Before triggers]
    D --> E[System + custom validation<br/>duplicate rules]
    E --> F[Save to DB<br/>not committed]
    F --> G[After triggers]
    G --> H[Assignment, auto-response<br/>workflow rules]
    H --> I{Workflow<br/>field update?}
    I -->|Yes| J[Re-fire before/after<br/>update triggers ONCE]
    I -->|No| K[After-save flows]
    J --> K
    K --> L[Entitlement rules<br/>roll-up summaries]
    L --> M[Criteria-based sharing]
    M --> N[COMMIT]
    N --> O[Post-commit: email<br/>async jobs, async flow paths]
```

The points that get asked: Boundary Statics survive?

## Across @future  call No — new transaction

## Across Queueable  chain link No — new transaction

Across Batch Apex execute()  scopes No — each scope is its own transaction Across a Savepoint  rollback Yes — statics are not rolled back

Before-save flows run before before-triggers. They are the fastest way to set a field on the triggering record — roughly 10x faster than an equivalent trigger because there is no extra DML. Workflow field updates re-fire triggers exactly once more. Custom validation rules, duplicate rules, and escalation rules do not run again on that re-fire. This is why a trigger can legitimately see the "same" update twice. Roll-up summary recalculation happens after after-save flows, and cascades the parent through its own full save order — which is how a change to a child record ends up firing the parent's triggers. Async work is post-commit. A Queueable  enqueued in a trigger does not run until the transaction commits, which is why it cannot see rolled-back data and why it is safe for callouts.

## Flow and Trigger on the same object: what actually breaks

This is the heart of your question. Five real scenarios: Scenario 1 — Double-write on the same field. A before-save Flow sets Priority__c = 'High' . A before-trigger sets Priority__c = 'Medium' . The Flow runs first, so the trigger wins. The Flow author's requirement silently disappears, and nothing in either tool reveals the other exists. Counter: one field, one owner. Document field ownership per object; if both must contribute, consolidate the rule into a single place. Enforce in code review, not by hoping. Scenario 2 — After-save Flow updates the same record, re-firing triggers. An after-save Flow does an explicit update on the triggering record. That is a new DML, so the object's triggers run again from the top. If your trigger is not idempotent, you get doubled rollups or duplicate child records. Counter: convert the after-save Flow to a before-save Flow if it is only setting fields on the same record. This is the single highest-value fix and it removes the entire class of problem. Scenario 3 — Trigger and Flow both update the same parent. Trigger rolls up to the Account. A Flow on the same Opportunity also updates the Account. Two DML statements hit the same parent row in one transaction, which is where UNABLE_TO_LOCK_ROW  starts appearing under concurrency. Counter: consolidate parent updates into one write at the end of the transaction. This is exactly the problem a Unit of Work pattern solves — collect all parent changes, dedupe by Id, write once.

Scenario 4 — Order dependence you cannot express. The trigger needs a field the Flow computes; the Flow needs a field the trigger computes. In before  context you can order Apex triggers among themselves via the framework, but you cannot interleave a Flow between two Apex handlers. Counter: Flow Trigger Ordering (the Trigger Order  value on record-triggered flows, Spring '22 onward) sets order among flows, not relative to Apex. If you truly need interleaving, the honest answer is to move the Flow's logic into Apex. Say that plainly in an interview — the trap is trying to invent a clever workaround. Scenario 5 — Mixed ownership, invisible debt. Admin adds a Flow; developer adds a trigger; neither knows. Six months later a bug appears in production and nobody can reproduce it in a sandbox where only one is deployed. Counter: an automation inventory per object, reviewed at design time. This is an org- governance answer, and for a Lead role it is the answer they actually want.

## The decision rule to state out loud

The deeper point to make in an interview: reducing custom code footprint by leaning on standard platform capabilities and Flows is this decision rule applied at scale. Be ready to say which logic you deliberately kept in Apex and why — that is where the depth shows.

## Use When

## Before-save Flow Setting fields on the triggering record, simple

criteria Apex before-trigger Same-record logic needing SOQL, complex branching, or reuse After-save Flow Simple related-record create/update, admin- owned Apex after-trigger Bulk related-record work, callout handoff, sharing recalculation Never both Same field, same object, same context

## Platform limits and known failure modes

## The limits that actually bite in triggers

The framing that matters: governor limits are shared across the whole transaction, not per trigger. Your well-behaved trigger can fail because someone else's Flow consumed 95 SOQL queries first. That is why consolidation, not micro-optimisation, is the real fix. Failure mode 1 — row locking ( UNABLE_TO_LOCK_ROW ) The most common hard-to-reproduce production error. Causes: Two transactions updating the same parent record concurrently (child updates rolling up to one Account). A record locked by an in-flight Approval Process. Updating records in an inconsistent order across transactions, producing a deadlock. Bulk loads where many children in one batch share a parent. Fixes, in order of preference:

1. Reduce parent contention — sort child records by parent Id before DML so batches touch parents in a consistent order. Data Loader's "sort by parent" and serial mode exist for exactly this.
2. Consolidate writes — one DML per parent per transaction, deduped by Id.
## Limit Synchronous Why it bites in a trigger

SOQL queries 100 Shared across every trigger, flow, and handler in the transaction Query rows 50,000 A rollup querying all children of 200 parents hits this fast DML statements 150 Each update  in a loop is one; chunked writes add up DML rows 10,000 Cascading parent updates multiply CPU time 10,000 ms The most common production failure; not resettable, not per-chunk Heap 6 MB Large Map<Id, SObject>  of wide records Callouts 0 in trigger context Illegal directly — must go async

3. FOR UPDATE  on the query when you must read-then-write a parent, to take the lock explicitly and fail fast rather than mid-write. Be aware it holds the lock for the whole transaction and can increase contention if overused.
4. Serial processing — Database.executeBatch  with smaller scope, or serial Bulk API, when parallelism is the root cause.
5. Retry with backoff for integration-driven writes, since some contention is unavoidable.
## Failure mode 2 — Mixed DML

You cannot perform DML on a setup object ( User , Group , GroupMember , PermissionSetAssignment , UserRole ) and a non-setup object ( Account , custom objects) in the same transaction.

```apex
// throws MIXED_DML_OPERATION
```

insert new Account(Name = 'Acme'); insert new PermissionSetAssignment(AssigneeId = u.Id, PermissionSetId = ps.Id); Fix: move the setup-object DML into a @future  method or Queueable so it runs in its own transaction.

```apex
@future
public static void assignPermissionSet(Id userId, Id permSetId) {
    insert new PermissionSetAssignment(AssigneeId = userId, PermissionSetId =
permSetId);
}
```

In tests, System.runAs()  also separates the contexts. Worth naming both.

## Failure mode 3 — CPU timeout

Almost never one slow query. It is usually nested loops over collections, or the same logic recalculating across five triggers and three flows on one object. Diagnosis order:

1. Debug log, filter to CUMULATIVE_PROFILING  and the method-level timings.
2. Count how many automations fire on the object — consolidation usually wins more than optimisation.
3. Replace nested for  loops over two lists with a Map  lookup (the O(n²) → O(n) fix).
4. Move genuinely heavy work to async.

When describing a past CPU-limit fix, always pair the outcome with the specific technique. "Cut governor limit usage by 40%" is a claim; "replaced a nested loop over Opportunities and Accounts with a Map keyed on AccountId, and consolidated three triggers into one handler" is evidence.

## Failure mode 4 — non-selective query

A SOQL query against an object with more than 200,000 records that lacks a selective filter throws QueryException: Non-selective query against large object type . Standard indexes cover Id, Name, OwnerId, CreatedDate, SystemModstamp, RecordTypeId, and lookup/master-detail fields. Custom fields need External Id  or Unique  to be indexed, or a Salesforce-created custom index. In a trigger the fix is usually filtering by the Ids you already have ( WHERE Id IN :Trigger.newMap.keySet() ) rather than by a business field.

## Failure mode 5 — trigger on a chunk boundary

Covered in the recursion section, but it also produces subtler bugs: a static Map accumulating results across chunks, then written once at the end of what the developer assumed was the final chunk. Rule: never assume your trigger invocation sees all the records in the DML.

## Failure mode 6 — exceptions in after  context

addError()  on a record in an after  trigger rolls back the whole transaction, including records that were fine. In before  context, addError()  on an individual record allows partial success when the DML was called with allOrNone = false . Validate in before wherever possible.

## Failure mode 7 — order-dependent test passes

Tests that pass individually and fail in a suite usually share static state. @TestSetup  data plus uncleaned static guards is the classic cause. Reset guards in a @TestVisible method and call it in setup .

## Modern Apex features that change trigger code

Using these signals that you have kept current — a real differentiator when the interviewer has seen ten candidates write 2018-era Apex. Verify exact availability against the release notes for your org's version before quoting anything as definitive.

## User-mode database operations

The most significant recent change for security-conscious trigger code. Apex runs in system context by default, ignoring the running user's object and field permissions. You used to enforce this manually with Security.stripInaccessible()  or Schema  describe checks. Now it is a keyword.

```apex
// SOQL in user mode — enforces CRUD, FLS, and sharing
List<Account> accts = [
    SELECT Id, Name, AnnualRevenue
    FROM Account
    WHERE Id IN :Trigger.newMap.keySet()
    WITH USER_MODE
```

];

```apex
// DML in user mode
Database.insert(newContacts, AccessLevel.USER_MODE);
Database.update(accts, false, AccessLevel.USER_MODE);
```

The lead-level point: in a trigger you usually want system mode, because the automation acts on behalf of the platform and may legitimately touch records the user cannot see. But that must be a deliberate decision you can defend in a security review, not an accident of the default. Being able to say that distinguishes you.

## The Assert  class

```apex
System.assertEquals()  is superseded by a dedicated Assert  class with clearer
```

methods and better failure messages.

```apex
Assert.areEqual('Hot', acc.Rating, 'Rating should be Hot for high revenue');
Assert.isTrue(result.isSuccess());
Assert.isNotNull(acc.Id);
Assert.fail('Expected an exception');
```

## Null coalescing and safe navigation

```apex
// Safe navigation — no NullPointerException
String ownerName = acc.Owner?.Name;
Decimal amount = opp.Account?.AnnualRevenue;
// Null coalescing
Decimal total = totalsByAccount.get(accId) ?? 0;
String desc = acc.Description ?? 'No description';
// Combined, which shortens a lot of trigger code
Integer count = countsMap?.get(key) ?? 0;
```

Both are particularly useful in trigger code, where Trigger.oldMap  is null on insert and related-record traversals are constantly nullable.

## Trigger.operationType

Use the enum over stacked booleans. Cleaner, and it forces exhaustive handling.

```apex
switch on Trigger.operationType {
    when BEFORE_INSERT, BEFORE_UPDATE { applyDefaults(); }
    when AFTER_INSERT { createRelatedRecords(); }
    when else { }
}
```

## Transaction finalizers for Queueable

When a trigger hands off to a Queueable, a finalizer gives you a guaranteed post- execution hook even if the Queueable threw an unhandled exception — the foundation of a real retry framework.

```apex
public class CalloutJob implements Queueable, Database.AllowsCallouts,
Finalizer {
    public void execute(QueueableContext ctx) {
        System.attachFinalizer(this);
        // ... callout work
    }
    public void execute(FinalizerContext ctx) {
        if (ctx.getResult() == ParentJobResult.UNHANDLED_EXCEPTION) {
            IntegrationLogService.logFailure(
                ctx.getRequestId(), ctx.getException().getMessage());
            // bounded re-enqueue lives here
        }
    }
}
```

This is the platform-native foundation for an async retry framework — the thing most teams hand-roll with custom log objects and scheduled sweepers. Naming it well signals that you have kept current.

## SObjectField  and generics in filtering

Typed field references make reusable filter utilities safe:

```apex
public static Map<Id, SObject> filterChanged(
    List<SObject> newList, Map<Id, SObject> oldMap, Set<SObjectField>
```

watched) {

```apex
    Map<Id, SObject> changed = new Map<Id, SObject>();
    for (SObject rec : newList) {
        SObject old = oldMap?.get((Id) rec.get('Id'));
        if (old == null) { changed.put((Id) rec.get('Id'), rec); continue; }
        for (SObjectField f : watched) {
            if (rec.get(f) != old.get(f)) {
                changed.put((Id) rec.get('Id'), rec);
                break;
            }
        }
    }
    return changed;
}
```

One utility, every object, no string field names to typo.

## Interview questions, fundamentals to ambiguous

Tier 1 — fundamentals (expect these in the first 10 minutes) Q. What context variables are available in a trigger, and when is each null? Trigger.new (null in delete ), Trigger.old  (null in insert ), Trigger.newMap  (null in before insert , because Ids do not exist yet), Trigger.oldMap  (null in insert ), plus isExecuting , operationType , and size . The before insert  newMap answer is the one that catches people. Q. Can you modify Trigger.new ? Yes in before  context — assignments persist without DML. No in after  context; it is read-only and attempting it throws a runtime error. Q. Why can't you make a callout from a trigger? A callout would hold an open database transaction while waiting on an external system, so the platform forbids it. Hand off to

```apex
@future(callout=true) , Queueable with Database.AllowsCallouts , or publish a
```

Platform Event. Q. What is bulkification and why does it matter? Triggers fire on collections up to 200 records per chunk. Logic written for one record multiplies SOQL and DML by 200 and blows governor limits. Move queries outside loops, build maps, write once. Q. before  or after  for setting a field on the record being saved? before  — no DML required, so no extra governor cost and no recursion risk. Q. How many times does a trigger fire when you insert 450 records via Data Loader? Three times — chunks of 200, 200, 50 — all inside one transaction, sharing one set of governor limits and one set of static variables. Q. What is the difference between Trigger.new  and Trigger.newMap ? Same records, different shape. newMap  is keyed by Id and therefore unavailable in before insert . Use newMap  when you need lookup by Id; use new  when you need to iterate or mutate. Q. Can a trigger fire on a record you did not touch? Yes. Roll-up summary recalculation, cascade deletes on master-detail, and a parent update triggered by a child's automation all fire triggers on records outside your DML. Q. What happens to a trigger when a record is merged? The losing records fire delete triggers, the winning record fires update . Trigger.isMerge  is not a thing — check Trigger.old  records for a populated MasterRecordId  to detect merge deletes. Q. Does an after undelete  trigger have access to the child records? Only records restored in the same undelete operation. Cascade-restored children are available, but relationships to records deleted separately are not restored.

Q. What is the difference between addError()  on the record and on a field? record.addError('msg')  shows at the top of the page; record.Field__c.addError('msg')  shows inline against the field. The field version is better UX and also tells an integration exactly what failed.

## Tier 2 — applied

Q. Walk me through the order of execution. Use the diagram above. Emphasise three things: before-save flows run before before-triggers; workflow field updates re-fire triggers exactly once; async work happens post-commit. Q. A trigger works in the UI but skips records in a Data Loader run of 5,000. Why? A static boolean recursion guard. Records after the first 200-record chunk are skipped because the static persists across chunks in one transaction. Fix by guarding on processed record Ids instead. Q. How do you prevent a trigger from firing during a data migration? Three levers: a code-level bypass method on the framework, a Custom Permission checked via FeatureManagement.checkPermission()  assigned to the migration user, or a CMDT/Hierarchy Custom Setting flag. Prefer the permission-based one for integration users because it needs no deployment. Q. Your rollup trigger throws UNABLE_TO_LOCK_ROW  in production but never in sandbox. Why, and what do you do? Concurrency. Sandbox has no parallel load. Sort child records by parent Id so transactions take locks in consistent order, consolidate to one DML per parent, consider FOR UPDATE  for read-then-write, and reduce Bulk API parallelism if the source is an integration. Q. How do you test a trigger properly? Bulk test with 200+ records, negative-path tests asserting the error message, @TestSetup  for shared data, System.runAs()  for permission-dependent paths, Test.startTest()/stopTest()  to force async execution, and meaningful assertions rather than coverage-chasing. State that 75% is a deployment gate, not a quality goal. Q. A validation rule and a before-trigger both need to run. Which wins? Before-triggers run first, then system and custom validation. So a trigger can set a field into a state the validation rule then rejects — which is a common source of "my automation broke saving" tickets. If the trigger's value must always be valid, the validation rule needs an exemption or the logic belongs in one place. Q. Your trigger calls a @future  method. A user reports the change did not apply. What are the three likeliest causes? The transaction rolled back after the future was queued but the future still ran against pre-rollback assumptions; the future hit its own governor

limits and failed silently with no user-facing error; or the future was queued from a context that already exceeded the 50-per-transaction future limit. Diagnosis starts with AsyncApexJob  records, not the debug log. Q. How would you make a trigger idempotent? Compare desired state to current state before writing, key any created child records on a deterministic external Id so a repeat run updates rather than duplicates, and filter on field transitions rather than field values. Idempotency matters because retries, chunking, and workflow re-fires all cause the same logic to run twice legitimately. Q. Why might a trigger behave differently when records are created by an integration versus the UI? The integration user's profile may differ (field-level security changes what the trigger sees in Trigger.new ), Bulk API sends larger chunks, and the UI applies layout- level required fields the API does not. Also, Trigger.new  from an API insert contains only fields the caller supplied — everything else is null, not defaulted. Q. You need a trigger to fire only when a specific field changes, and that field is on a parent record. How? A trigger cannot watch a parent field from the child. Options: a trigger on the parent that updates children; a formula field on the child referencing the parent, which does not fire triggers because formulas are not stored; or a scheduled reconciliation job. The correct answer names the constraint before listing options. Q. What is the difference between Database.update(records, false)  and update records;  inside a trigger? The first allows partial success and returns SaveResult[]  you must inspect; the second throws a DmlException  and rolls back everything. In a trigger the rollback is often the safer default, because partial success can leave parent and child state inconsistent — but for a cascade to thousands of children, partial success plus error logging is usually right. Tier 3 — design and ambiguity (the Lead differentiator) Q. You join a team where one object has four triggers, two record-triggered Flows, and a Process Builder. Nothing is documented. Production has intermittent CPU timeouts. What do you do in week one? The answer they want is sequencing and risk management, not a technology pick:

1. Do not refactor yet. Instrument first — debug logs on the failing transactions, identify which automation consumes the CPU.
2. Build the automation inventory for that object. You cannot consolidate what you have not mapped.
3. Write characterisation tests capturing current behaviour, including behaviour that looks wrong.
4. Ship the smallest stabilising change (often consolidating duplicate SOQL or moving one rollup to async) to buy time.
5. Then propose the framework migration with a phased plan, object by object. Candidates who open with "I'd implement the Trigger Actions Framework" fail this question. Q. When would you deliberately NOT use a trigger framework? A single-object, single- rule org; a managed-package context where the framework adds a dependency; or a rule genuinely better expressed as a before-save Flow that the admin team owns. The right answer acknowledges frameworks have a cost. Q. An admin adds a before-save Flow that sets a field your Apex trigger also sets. Neither team knows. How do you prevent this class of problem organisationally? Field ownership documented per object; an automation design review before any new automation on a shared object; a static-analysis or CI check flagging new triggers; and a shared automation inventory. This is a governance answer, and for a Lead role it is the point of the question. Q. Should business logic live in triggers at all? The defensible position: triggers are an entry point, not a place for logic. Logic belongs in service classes that are callable from a trigger, a Flow invocable, an API endpoint, or a batch job. If your rule only works when it enters through a trigger, you have coupled business behaviour to a platform event mechanism, and the first integration that writes via Bulk API will expose that. Q. How does trigger design change when an AI agent is writing records? An agent action invoking an Apex @InvocableMethod  or a Flow performs ordinary DML, so every trigger fires exactly as it would for a user. Two consequences worth raising unprompted: an agent can drive volume and concurrency patterns no human UI ever produced, so row- locking and CPU limits surface faster; and an agent acting on a user's behalf should not gain access through system-mode Apex that the user themselves lacks — which is exactly the user-mode DML conversation. Q. Design a trigger architecture for an org with 40 developers across 6 squads sharing 12 core objects. Metadata-driven dispatcher (Level 4) so ordering and bypass are config, not merge conflicts. One handler per squad per object rather than one shared handler, to keep code ownership clean. Mandatory CI check for new .trigger  files. Shared service layer for cross-cutting rules. An automation review board for changes to the core 12. Mention the organisational mechanism, not just the code — that is what "Lead" means in the title. Q. A rule must apply to records created by users, by an integration, and by a nightly batch — but with a different escalation path for each. Where does that logic live? Not in the trigger. The trigger cannot reliably tell you who is writing, and code that branches on

UserInfo.getUserId()  is brittle. Put the shared rule in a service, and let each entry point decide its own escalation: the trigger for UI writes, the integration's own Apex REST handler for API writes, the batch's execute  for the nightly run. If you find yourself writing if (isIntegrationUser)  inside a trigger, the design is wrong. Q. Two objects each have a trigger that updates the other. Neither is infinite in testing, but production occasionally throws limit errors. What is happening and how do you fix it? Mutual recursion with a depth that varies by data shape — a record with more related records recurses deeper. Testing with small data never reaches the limit. The fix is not a bigger guard: it is breaking the cycle. Decide which object owns the derived value, make the other one read-only for that field, and if both genuinely need to react, move one side to async so it runs in a separate transaction with its own limits. Q. You must add a rule to an object that already has a trigger owned by a managed package you cannot modify. How? You cannot add to their trigger, and you cannot control order relative to it. Your options, in order: add your own trigger and accept undefined ordering relative to theirs; if the package exposes a callback, extension point, or global interface, use it; if the package publishes Platform Events, subscribe instead; if ordering is genuinely critical and none of those exist, escalate to the vendor. Saying "I would check the package's documented extension points first" is the answer that lands. Q. Your team disagrees: one developer wants all logic in Flows for admin maintainability, another wants everything in Apex for testability. You are the lead. Decide. There is no single right answer, and interviewers are testing whether you know that. A defensible position: split on who owns the change. Rules that business users will reasonably want to change (thresholds, routing, notifications) go in Flow where they can own them. Rules with transactional integrity requirements, bulk complexity, or integration coupling go in Apex. Then write the split down as a decision record, because the value is in the rule being explicit, not in which side you chose. Q. How would you detect that a trigger is about to become a performance problem, before production tells you? Instrument rather than guess: capture

```apex
Limits.getCpuTime()  and Limits.getQueries()  at the end of trigger execution into a
```

custom object or Platform Event, sampled rather than every transaction. Alert when a percentile crosses a threshold — say 60% of the CPU limit. Most orgs discover the problem when it becomes an outage; a lead builds the leading indicator. Q. A stakeholder asks you to guarantee that a trigger will never fail. What do you tell them? You cannot, and saying so is the correct answer. You can bound the failure modes: bulk-safe code, partial-success DML where integrity permits, async offload for unbounded work, retry with backoff for transient failures, logging and alerting for the

rest. Then you agree what "failure" costs and design to that — a failed rollup is recoverable by a nightly reconciliation job, a failed payment sync is not. Reframing an impossible guarantee into a risk conversation is lead-level behaviour.

## Tier 4 — the questions with no clean answer

These have no model answer. They are scored on how you reason, what you ask before answering, and whether you name your assumptions. You have two weeks before a go-live. You discover the trigger architecture will not scale past about 6 months of data growth. Do you tell the client, and what do you propose? A rule has lived in a trigger for four years. Nobody knows why it exists, its author has left, and it fires on 3% of records. Do you delete it? Your framework is objectively better than the one the client's internal team built. They are resistant. How do you proceed? An automation is producing subtly wrong data, and has been for eight months. Correcting it retroactively will change financial reports already sent to customers. What do you do first? For each: ask what the constraint really is before proposing a technical answer. The failure mode candidates show here is jumping straight to a solution.

## Coding round scenarios to practice

Work these in a scratch org. For each, the trap column is what the interviewer is actually scoring. # Scenario The trap being tested 1 Set Account Rating from AnnualRevenue Do you use before  and avoid DML? 2 Count Contacts on Account Bulkification, aggregate SOQL, delete/undelete contexts 3 Prevent deleting an Account with open Opportunities before delete , addError , query by parent Ids 4 Sum Opportunity Amount to Account on insert/update/delete/undelete Reparenting — old parent AND new parent both need recalculating 5 Create a Task when Case Priority becomes High Filtering on actual field change, not just current value

## Scenario 1 — Rating from revenue

The warm-up. It is scored on whether you use before  and handle null.

```apex
public with sharing class AccountRatingService {
    public static void assign(List<Account> accounts) {
        for (Account a : accounts) {
            if (a.AnnualRevenue == null) { a.Rating = 'Warm'; continue; }
            a.Rating = a.AnnualRevenue > 1000000 ? 'Hot' : 'Warm';
        }
    }
}
```

No SOQL, no DML, no collection building. If a candidate writes update accounts;  at the end of this, they have misunderstood before  context — that single line is the whole test.

## Scenario 2 — Contact count on Account

Scored on: aggregate query instead of a per-Account count, and handling delete/undelete where Trigger.new  is null.

```apex
public with sharing class AccountContactCountService {
    public static void recount(Set<Id> accountIds) {
        if (accountIds == null || accountIds.isEmpty()) return;
        Map<Id, Integer> counts = new Map<Id, Integer>();
        for (AggregateResult ar : [
            SELECT AccountId acctId, COUNT(Id) total
            FROM Contact
            WHERE AccountId IN :accountIds
            GROUP BY AccountId
        ]) {
            counts.put((Id) ar.get('acctId'), (Integer) ar.get('total'));
        }
# Scenario The trap being tested
6 Sync a field to an external system on
Opportunity close
Callout must go async; trigger cannot
call out
7 Prevent duplicate Contacts by email within
an Account
In-batch duplicates, not just existing-
record duplicates
8 Cascade an Account status change to all
child Cases
Recursion, governor limits, async
threshold

List<Account> toUpdate = new List<Account>();
        for (Account a : [SELECT Id, Contact_Count__c FROM Account WHERE Id
IN :accountIds]) {
            Integer newCount = counts.get(a.Id) ?? 0;   // Accounts with zero
Contacts
            if (a.Contact_Count__c != newCount) {
                a.Contact_Count__c = newCount;
                toUpdate.add(a);
            }
        }
        if (!toUpdate.isEmpty()) update toUpdate;
    }
    public static void collectParents(List<SObject> records, Set<Id> target)
{
        if (records == null) return;
        for (Contact c : (List<Contact>) records) {
            if (c.AccountId != null) target.add(c.AccountId);
        }
    }
}
```

The ?? 0  is the trap. Without it, an Account whose last Contact was deleted returns no aggregate row and keeps its stale count forever.

## Scenario 3 — Block delete with open Opportunities

Scored on: before delete  context, Trigger.old  not Trigger.new , one query.

```apex
public with sharing class AccountProtectionService {
    public static void blockIfOpenOpps(Map<Id, Account> oldMap) {
        if (oldMap == null || oldMap.isEmpty()) return;
        for (AggregateResult ar : [
            SELECT AccountId acctId, COUNT(Id) openCount
            FROM Opportunity
            WHERE AccountId IN :oldMap.keySet()
              AND IsClosed = false
            GROUP BY AccountId
        ]) {
            Id acctId = (Id) ar.get('acctId');
            Integer openCount = (Integer) ar.get('openCount');
            oldMap.get(acctId).addError(
                'Cannot delete: ' + openCount + ' open Opportunity record(s)
exist.');
        }
    }
}
```

Follow-up you should expect: "what if the Account has 10,000 Opportunities?" The aggregate query still returns one row per Account, so the result set is safe — but the query scans 10,000 rows against the 50,000-row limit. With 200 Accounts each having thousands of Opportunities you would exceed it, and the answer is to move the check to a LIMIT 1  existence probe per batch or restructure with a rollup summary field on Account. Scenario 4 in full — the one most likely to appear The requirement looks simple and contains three traps: reparenting, delete context, and undelete.

```apex
trigger OpportunityTrigger on Opportunity (
    after insert, after update, after delete, after undelete) {
    new OpportunityTriggerHandler().run();
}
public with sharing class OpportunityRollupService {
    public static void recalculate(
        List<Opportunity> newList, Map<Id, Opportunity> oldMap) {
        Set<Id> affectedAccountIds = new Set<Id>();

// New/current parents
        if (newList != null) {
            for (Opportunity opp : newList) {
                if (opp.AccountId != null)
affectedAccountIds.add(opp.AccountId);
            }
        }
        // Old parents — catches reparenting AND deletes
        if (oldMap != null) {
            for (Opportunity opp : oldMap.values()) {
                if (opp.AccountId != null)
affectedAccountIds.add(opp.AccountId);
            }
        }
        if (affectedAccountIds.isEmpty()) return;
        // One aggregate query, not one per account
        Map<Id, Decimal> totals = new Map<Id, Decimal>();
        for (AggregateResult ar : [
            SELECT AccountId acctId, SUM(Amount) total
            FROM Opportunity
            WHERE AccountId IN :affectedAccountIds
              AND IsClosed = true
              AND IsWon = true
            GROUP BY AccountId
        ]) {
            totals.put((Id) ar.get('acctId'), (Decimal) ar.get('total'));
        }
        List<Account> toUpdate = new List<Account>();
        for (Account acc : [
            SELECT Id, Total_Won_Value__c
            FROM Account
            WHERE Id IN :affectedAccountIds
        ]) {
            Decimal newTotal = totals.get(acc.Id) ?? 0;
            // Only write if it actually changed — prevents needless DML and
recursion
            if (acc.Total_Won_Value__c != newTotal) {
                acc.Total_Won_Value__c = newTotal;
                toUpdate.add(acc);
            }
        }

if (!toUpdate.isEmpty()) {
            update toUpdate;
        }
    }
}
```

What scores points here: Collecting both old and new parent Ids. Most candidates only collect Trigger.new , which silently leaves a stale total on the previous Account after a reparent. Handling delete  (only oldMap  exists) and undelete  (only newList  exists) without separate code paths. One aggregate query rather than a query per Account. The change check before adding to the update list. Accounts with zero matching Opportunities still get reset to 0, because the aggregate returns no row for them — the ?? 0  handles it. Candidates who use totals.get(acc.Id)  without a default leave stale values and a null-pointer risk.

## Scenario 7 in full — in-batch duplicates

The trap: candidates query existing Contacts and miss that the incoming batch may contain duplicates of itself.

```apex
public with sharing class ContactDuplicateService {
    public static void preventDuplicates(List<Contact> newList) {
        Map<String, Contact> seenInBatch = new Map<String, Contact>();
        Set<Id> accountIds = new Set<Id>();
        for (Contact c : newList) {
            if (c.Email == null || c.AccountId == null) continue;
            accountIds.add(c.AccountId);
            String key = c.AccountId + '|' + c.Email.toLowerCase();
            if (seenInBatch.containsKey(key)) {
                c.Email.addError('Duplicate email within this batch for the
same Account');
            } else {
                seenInBatch.put(key, c);
            }
        }
        if (seenInBatch.isEmpty()) return;

for (Contact existing : [
            SELECT Id, Email, AccountId
            FROM Contact
            WHERE AccountId IN :accountIds AND Email != null
        ]) {
            String key = existing.AccountId + '|' +
existing.Email.toLowerCase();
            Contact incoming = seenInBatch.get(key);
            if (incoming != null && incoming.Id != existing.Id) {
                incoming.Email.addError('A Contact with this email already
exists on this Account');
            }
        }
    }
}
```

Note the incoming.Id != existing.Id  check — without it this breaks on update, flagging every record as a duplicate of itself. That is a favourite follow-up.

## Scenario 5 — Task on Priority change

Scored on: detecting a transition, not a state. A candidate who checks c.Priority == 'High'  creates a duplicate Task on every subsequent save.

```apex
public with sharing class CaseEscalationService {
    public static void createTasksOnEscalation(
        List<Case> newList, Map<Id, Case> oldMap) {
        List<Task> tasks = new List<Task>();
        for (Case c : newList) {
            Case old = oldMap?.get(c.Id);
            Boolean becameHigh = c.Priority == 'High'
                && (old == null || old.Priority != 'High');   // transition,
not state
            if (becameHigh) {
                tasks.add(new Task(
                    WhatId   = c.Id,
                    OwnerId  = c.OwnerId,
                    Subject  = 'Review escalated case',
                    Priority = 'High',
                    ActivityDate = Date.today().addDays(1)
                ));

}
        }
        if (!tasks.isEmpty()) insert tasks;
    }
}
```

Must run in after  context — c.Id  does not exist in before insert , so WhatId  would be null.

## Scenario 6 — Callout on Opportunity close

Scored on: knowing a trigger cannot call out, and that the async job must receive Ids rather than SObjects.

```apex
// Handler: filter, then hand off
public with sharing class OpportunitySyncService {
    public static void syncClosedWon(List<Opportunity> newList, Map<Id,
Opportunity> oldMap) {
        Set<Id> toSync = new Set<Id>();
        for (Opportunity o : newList) {
            Opportunity old = oldMap?.get(o.Id);
            if (o.StageName == 'Closed Won'
                && (old == null || old.StageName != 'Closed Won')) {
                toSync.add(o.Id);
            }
        }
        if (!toSync.isEmpty()) {
            System.enqueueJob(new OpportunitySyncJob(toSync));
        }
    }
}
public class OpportunitySyncJob implements Queueable,
Database.AllowsCallouts, Finalizer {
    private Set<Id> opportunityIds;
    private Integer attempt;
    public OpportunitySyncJob(Set<Id> opportunityIds) { this(opportunityIds,
1); }
    private OpportunitySyncJob(Set<Id> opportunityIds, Integer attempt) {

this.opportunityIds = opportunityIds;
        this.attempt = attempt;
    }
    public void execute(QueueableContext ctx) {
        System.attachFinalizer(this);
        List<Opportunity> opps = [
            SELECT Id, Name, Amount, CloseDate, Account.Name
            FROM Opportunity WHERE Id IN :opportunityIds
        ];
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:ERP_System/opportunities');   // Named
Credential
        req.setMethod('POST');
        req.setHeader('Content-Type', 'application/json');
        req.setBody(JSON.serialize(opps));
        req.setTimeout(60000);
        HttpResponse res = new Http().send(req);
        if (res.getStatusCode() >= 300) {
            throw new CalloutException('ERP returned ' +
res.getStatusCode());
        }
    }
    public void execute(FinalizerContext ctx) {
        if (ctx.getResult() != ParentJobResult.UNHANDLED_EXCEPTION) return;
        if (attempt < 3 && !Test.isRunningTest()) {
            System.enqueueJob(new OpportunitySyncJob(opportunityIds, attempt
+ 1));  // bounded retry
        } else {
            insert new Integration_Log__c(
                Job_Id__c  = ctx.getRequestId(),
                Status__c  = 'Failed',
                Message__c = ctx.getException().getMessage().left(255)
            );
        }
    }
}
```

Why Ids and not the records: the Queueable is serialised between transactions, and passing SObjects means you sync a snapshot that may already be stale. Requerying in execute  gets current data. Say this unprompted.

## Scenario 8 — Cascade Account status to child Cases

Scored on: recognising that the child volume is unbounded, so the answer must branch on size.

```apex
public with sharing class AccountCascadeService {
    private static final Integer SYNC_THRESHOLD = 5000;
    public static void cascadeStatus(List<Account> newList, Map<Id, Account>
oldMap) {
        Set<Id> changed = new Set<Id>();
        for (Account a : newList) {
            if (a.Status__c != oldMap.get(a.Id).Status__c) changed.add(a.Id);
        }
        if (changed.isEmpty()) return;
        Integer childCount = [
            SELECT COUNT() FROM Case
            WHERE AccountId IN :changed AND IsClosed = false
        ];
        if (childCount > SYNC_THRESHOLD) {
            Database.executeBatch(new AccountCascadeBatch(changed), 200);
        } else {
            updateChildren(changed);
        }
    }
    public static void updateChildren(Set<Id> accountIds) {
        Map<Id, String> statusByAccount = new Map<Id, String>();
        for (Account a : [SELECT Id, Status__c FROM Account WHERE Id IN
:accountIds]) {
            statusByAccount.put(a.Id, a.Status__c);
        }
        List<Case> toUpdate = new List<Case>();
        for (Case c : [
            SELECT Id, AccountId, Account_Status__c
            FROM Case
            WHERE AccountId IN :accountIds AND IsClosed = false
        ]) {

String newStatus = statusByAccount.get(c.AccountId);
            if (c.Account_Status__c != newStatus) {
                c.Account_Status__c = newStatus;
                toUpdate.add(c);
            }
        }
        if (!toUpdate.isEmpty()) {
            Database.update(toUpdate, false);   // partial success; one bad
Case must not kill the cascade
        }
    }
}
public class AccountCascadeBatch implements Database.Batchable<SObject> {
    private Set<Id> accountIds;
    public AccountCascadeBatch(Set<Id> accountIds) { this.accountIds =
accountIds; }
    public Database.QueryLocator start(Database.BatchableContext bc) {
        return Database.getQueryLocator([
            SELECT Id, AccountId, Account_Status__c
            FROM Case WHERE AccountId IN :accountIds AND IsClosed = false
        ]);
    }
    public void execute(Database.BatchableContext bc, List<Case> scope) {
        // statics do not persist across scopes — requery per chunk
        Map<Id, Account> accounts = new Map<Id, Account>([
            SELECT Id, Status__c FROM Account WHERE Id IN :accountIds
        ]);
        for (Case c : scope) {
            c.Account_Status__c = accounts.get(c.AccountId)?.Status__c;
        }
        Database.update(scope, false);
    }
    public void finish(Database.BatchableContext bc) {}
}
```

The threshold branch is what separates a mid-level from a lead answer. Most candidates write only the synchronous half, and it works until an Account with 40,000 Cases arrives.

## How to practise

For each scenario, write it three times: once naively, once bulkified, once with the framework and tests. The gap between version one and version three is exactly the gap between a mid-level and a lead-level interview answer.

## Sources

The platform behaviours above (order of execution, governor limits, user-mode operations, Trigger Actions Framework) should be confirmed against Salesforce's current developer documentation and release notes for your org's version before you rely on a specific limit number in an interview. The framework patterns referenced are Kevin O'Hara's sfdc-trigger-framework , Mitch Spano's Trigger Actions Framework, and the Apex Enterprise Patterns (fflib) library — all public repositories worth reading directly.
