# SOQL, SOSL, Aggregates and GraphQL — Query Guide

Querying is where most Salesforce performance problems begin and end. The three things that matter: retrieve only what you need, make the filter selective, and keep every query in one place you can change.

## SOQL anatomy

## Relationship queries

The two directions, and the rules that differ between them:

```apex
// CHILD TO PARENT (dot notation) — up to 5 levels
List<Contact> contacts = [
    SELECT Id, Name,
           Account.Name,
           Account.Owner.Email,
           Account.Parent.Owner.Manager.Name
    FROM Contact
```

];

```apex
// PARENT TO CHILD (subquery) — only 1 level
List<Account> accounts = [
    SELECT Id, Name,
           (SELECT Id, Email FROM Contacts WHERE Email != null ORDER BY
```

LastName), (SELECT Id, Amount FROM Opportunities WHERE IsClosed = false) FROM Account WHERE Industry = 'Technology' ]; Child → Parent Parent → Child Syntax Dot notation Subquery in SELECT Depth 5 levels 1 level Relationships per query 35 20 subqueries

The custom-object suffix trips people constantly: the field is Order__c , the relationship is Order__r . In a subquery you use the plural child relationship name defined on the lookup field.

## Polymorphic relationships

Fields like Task.WhatId  and Task.WhoId  can point at several object types. TYPEOF resolves them:

```apex
List<Task> tasks = [
    SELECT Id, Subject,
           TYPEOF What
               WHEN Account THEN Name, Industry, AnnualRevenue
               WHEN Opportunity THEN Name, Amount, StageName
               ELSE Name
           END
    FROM Task
    WHERE ActivityDate = THIS_MONTH
```

]; You can also filter on the underlying type without TYPEOF :

```apex
List<Task> accountTasks = [
    SELECT Id, Subject, What.Name
    FROM Task
    WHERE What.Type = 'Account'
```

]; Date literals Using literals rather than computed dates keeps queries readable and lets the optimiser reason about them. Child → Parent Parent → Child Name used Relationship name ( Account ) Child relationship name ( Contacts ) Custom objects Order__r Orders__r Literal Meaning TODAY , YESTERDAY , TOMORROW Single day THIS_WEEK , LAST_WEEK , NEXT_WEEK Calendar week

```apex
// Rolling 30 days, respecting the running user's timezone
List<Opportunity> recent = [
    SELECT Id, Name FROM Opportunity
    WHERE CloseDate = LAST_N_DAYS:30 AND IsWon = true
```

];

```apex
// Fiscal periods use the org's fiscal year settings, not the calendar
List<Opportunity> fiscal = [
    SELECT Id FROM Opportunity WHERE CloseDate = THIS_FISCAL_QUARTER
```

]; Date literals evaluate against the running user's timezone, which is a real source of "the report and the Apex disagree" bugs when users span regions.

## Locking clauses

```apex
// FOR UPDATE — takes a row lock for the transaction
List<Account> accounts = [
    SELECT Id, Balance__c FROM Account
    WHERE Id IN :accountIds
    FOR UPDATE
```

];

```apex
// safe read-modify-write; other transactions block until commit
```

Literal Meaning THIS_MONTH , LAST_MONTH Calendar month THIS_QUARTER , LAST_QUARTER Calendar quarter THIS_FISCAL_YEAR , LAST_FISCAL_YEAR Org fiscal settings LAST_N_DAYS:30 , NEXT_N_DAYS:7 Rolling window LAST_N_MONTHS:6 , LAST_N_QUARTERS:2 Rolling window LAST_90_DAYS Fixed rolling window Clause Effect FOR UPDATE Locks rows until the transaction ends — prevents lost updates FOR VIEW Updates LastViewedDate  (recently viewed list) FOR REFERENCE Updates LastReferencedDate

FOR UPDATE  is the correct answer to "how do you prevent two concurrent transactions overwriting each other's balance update" — but say the cost too: the lock is held for the whole transaction, so overuse converts a correctness fix into a contention problem. It also cannot be used with ORDER BY .

## Ordering and nulls

```apex
List<Account> accounts = [
    SELECT Id, Name, AnnualRevenue
    FROM Account
    ORDER BY AnnualRevenue DESC NULLS LAST, Name ASC
    LIMIT 100
    OFFSET 200
```

]; Default is NULLS FIRST  for ascending, which surprises people producing "top N" lists. OFFSET  caps at 2,000 and is a poor pagination strategy at volume — it re-scans. Prefer keyset pagination on an indexed field:

```apex
// Keyset pagination — scales where OFFSET does not
List<Account> page = [
    SELECT Id, Name FROM Account
    WHERE Id > :lastSeenId
    ORDER BY Id
    LIMIT 200
```

]; Semi-joins and anti-joins

```apex
// Semi-join — Accounts that HAVE an open Opportunity
List<Account> withOpen = [
    SELECT Id, Name FROM Account
    WHERE Id IN (SELECT AccountId FROM Opportunity WHERE IsClosed = false)
```

];

```apex
// Anti-join — Accounts with NO Contacts
List<Account> orphans = [
    SELECT Id, Name FROM Account
    WHERE Id NOT IN (SELECT AccountId FROM Contact WHERE AccountId != null)
```

]; Limits: 2 semi/anti-joins per query, and the inner query cannot itself use a semi-join. The AccountId != null  in the anti-join is not decoration — without it, null AccountId  values can make the whole NOT IN  return nothing.

## Counting without retrieving

```apex
Integer total = [SELECT COUNT() FROM Contact WHERE AccountId = :accountId];
```

COUNT()  returns an Integer  directly and consumes one query but does not count rows against the 50,000 row limit the way a full retrieval does. This is the right way to branch on volume before choosing sync or async processing.

## Selectivity, indexes and large data volumes

## What "selective" means

A query is selective when its filter uses an index and that index returns few enough rows. On an object over roughly 200,000 records, a non-selective filter throws: System.QueryException: Non-selective query against large object type This error only appears in triggers and on large objects, which is why it tends to surface in production rather than in a sandbox with test data.

## The selectivity thresholds

The practical translation: a filter matching 5% of a 2-million-row object is fine on a custom index; a filter matching 40% is not selective no matter what you index. What is indexed Automatically indexed: Index type Selective if the filter returns Standard index Under 30% of the first million records, then 15% of the remainder, capped at 1 million Custom index Under 10% of records, capped at 333,333 Two-column custom index Similar, evaluated on the leading column Field Note Id Always Name Standard index

Indexed only if you ask: Fields marked External Id Fields marked Unique Custom indexes requested from Salesforce Support Never usefully indexed: formula fields that reference other objects, long text areas, multi-select picklists, and encrypted fields.

## Filters that defeat an index

```apex
// NOT selective — leading wildcard cannot use an index
WHERE Name LIKE '%Corp'
// Selective — trailing wildcard can
WHERE Name LIKE 'Acme%'
// NOT selective — negative operators
WHERE Status__c != 'Closed'
WHERE Status__c NOT IN ('A', 'B')
// Selective — positive enumeration of the values you want
WHERE Status__c IN ('Open', 'Pending', 'In Review')
// NOT selective — null checks on non-indexed fields
WHERE Custom_Field__c = null
// NOT selective — function applied to the field
WHERE CALENDAR_YEAR(CreatedDate) = 2026
// Selective — range on the indexed field itself
WHERE CreatedDate >= 2026-01-01T00:00:00Z AND CreatedDate < 2027-01-
```

01T00:00:00Z Field Note OwnerId CreatedDate , SystemModstamp RecordTypeId Lookup and master-detail fields The relationship field itself Division If enabled

The general rule: an index works on the raw field value. Anything that transforms the field, or asks for "everything except", forces a table scan.

## Reading a query plan

The Developer Console Query Plan tool shows each candidate plan with a cost figure. Cost below 1.0 means the optimiser will use an index; above 1.0 means a table scan. Worth knowing: the same query can be selective for an admin and non-selective for a user with restricted sharing, because the sharing table is consulted first. This is a genuinely common "works for me" production bug.

## Large data volume strategy

```apex
// 1. Always filter by indexed fields, and prefer Ids you already hold
List<Contact> contacts = [
    SELECT Id, Email FROM Contact WHERE AccountId IN :accountIds
```

];

```apex
// 2. Use a SOQL for-loop to stay inside heap on large result sets
for (List<Account> chunk : [SELECT Id, OwnerId FROM Account WHERE Industry =
'Retail']) {
    process(chunk);        // 200 at a time, heap released between chunks
}
// 3. Use QueryLocator in Batch for anything above 50,000
public Database.QueryLocator start(Database.BatchableContext bc) {
    return Database.getQueryLocator([SELECT Id FROM Order WHERE Processed__c
= false]);
}
// 4. Branch on volume before choosing an approach
Integer volume = [SELECT COUNT() FROM Order WHERE Processed__c = false];
```

Leading operation Meaning Index Using an index — what you want TableScan Reading every row — fix the filter Sharing Using the sharing table (private OWD, non-admin user) Other Usually an optimiser fallback

## Skinny tables and other platform tools

For objects with millions of records and reports that consistently time out, Salesforce Support can create a skinny table — a denormalised copy containing frequently used fields, kept in sync automatically, avoiding the join between the base table and the custom-field table. You cannot create one yourself, and it is a support conversation, not a design decision. Mentioning it shows awareness of the large-data-volume toolkit without overclaiming. Divisions partition very large orgs so queries scope to one division automatically. Rarely seen, but worth naming for completeness.

## Archiving as an architectural answer

The most durable fix for a slow object is often fewer records in it: move closed records older than N years to an archive object or Big Object, and keep the transactional object small. Big Objects handle billions of records with a defined index, queried through async SOQL or a limited synchronous syntax — but they have no triggers, no standard reports, and a fixed index you cannot change after creation, so the modelling has to be right first time.

## Aggregate queries

## The functions

The COUNT()  versus COUNT(field)  distinction is a standard interview question: the first counts rows and returns an Integer straight into a variable; the second counts non-null values of that field and comes back inside an AggregateResult . Function Returns Note COUNT() Integer  directly No AggregateResult COUNT(fieldName) Rows where the field is non- null Requires AggregateResult COUNT_DISTINCT(field) Distinct non-null values SUM(field) Numeric total Nulls treated as excluded AVG(field) Mean Excludes nulls from the divisor MIN(field)  / MAX(field) Extremes Works on dates and text too

## Basic grouping

```apex
List<AggregateResult> results = [
    SELECT AccountId acctId,
           COUNT(Id) oppCount,
           SUM(Amount) totalValue,
           AVG(Amount) avgValue,
           MAX(CloseDate) latestClose
    FROM Opportunity
    WHERE IsClosed = true AND IsWon = true
    GROUP BY AccountId
    HAVING SUM(Amount) > 100000
    ORDER BY SUM(Amount) DESC
    LIMIT 100
```

];

```apex
Map<Id, Decimal> totalsByAccount = new Map<Id, Decimal>();
for (AggregateResult ar : results) {
    totalsByAccount.put(
        (Id) ar.get('acctId'),
        (Decimal) ar.get('totalValue')
    );
}
```

## Handling AggregateResult  correctly

Three rules that cause real bugs:

```apex
// 1. ALWAYS alias your aggregates. Without an alias you get expr0, expr1...
SELECT COUNT(Id) FROM Account GROUP BY Industry          // ar.get('expr0')
SELECT COUNT(Id) total FROM Account GROUP BY Industry    // ar.get('total') —
```

do this

```apex
// 2. Cast explicitly; get() returns Object
Decimal total = (Decimal) ar.get('totalValue');
Integer count = (Integer) ar.get('oppCount');
// 3. SUM returns null, not zero, when no rows match a group
Decimal safe = (Decimal) ar.get('totalValue') ?? 0;
```

And the structural one: groups with no matching rows do not appear in the result. An Account whose last Opportunity was deleted returns no row, so a naive rollup leaves a stale value forever.

```apex
// Correct rollup — iterate the parents, not the aggregate rows
Map<Id, Decimal> totals = new Map<Id, Decimal>();
for (AggregateResult ar : [
    SELECT AccountId acctId, SUM(Amount) total FROM Opportunity
    WHERE AccountId IN :accountIds AND IsWon = true
    GROUP BY AccountId
```

]) { totals.put((Id) ar.get('acctId'), (Decimal) ar.get('total')); }

```apex
List<Account> toUpdate = new List<Account>();
for (Account a : [SELECT Id, Total_Won__c FROM Account WHERE Id IN
:accountIds]) {
    Decimal newTotal = totals.get(a.Id) ?? 0;    // zero for the empty groups
    if (a.Total_Won__c != newTotal) {
        a.Total_Won__c = newTotal;
        toUpdate.add(a);
    }
}
```

## Grouping by date parts

```apex
List<AggregateResult> monthly = [
    SELECT CALENDAR_YEAR(CloseDate) yr,
           CALENDAR_MONTH(CloseDate) mth,
           SUM(Amount) total,
           COUNT(Id) deals
    FROM Opportunity
    WHERE IsWon = true AND CloseDate = LAST_N_MONTHS:12
    GROUP BY CALENDAR_YEAR(CloseDate), CALENDAR_MONTH(CloseDate)
    ORDER BY CALENDAR_YEAR(CloseDate), CALENDAR_MONTH(CloseDate)
```

]; Available functions: CALENDAR_YEAR , CALENDAR_MONTH , CALENDAR_QUARTER , DAY_IN_MONTH , DAY_IN_WEEK , DAY_IN_YEAR , WEEK_IN_MONTH , WEEK_IN_YEAR , HOUR_IN_DAY , plus the fiscal equivalents FISCAL_YEAR , FISCAL_QUARTER , FISCAL_MONTH . Note the tension with the previous section: grouping by CALENDAR_YEAR(CreatedDate) prevents index use in the WHERE  clause. Keep the date filter on the raw field and only group by the function.

## ROLLUP and CUBE

```apex
// ROLLUP — subtotals plus a grand total row
List<AggregateResult> results = [
    SELECT Industry, Type, COUNT(Id) total
    FROM Account
    GROUP BY ROLLUP(Industry, Type)
```

]; ROLLUP(A, B)  produces rows grouped by (A,B), then by (A) alone with B null, then a grand total with both null. CUBE(A, B)  produces every combination including (B) alone. Detect subtotal rows by checking for null in the grouping field: for (AggregateResult ar : results) {

```apex
    String industry = (String) ar.get('Industry');
    String type = (String) ar.get('Type');
    if (industry == null)      { /* grand total row */ }
    else if (type == null)     { /* industry subtotal */ }
    else                       { /* detail row */ }
}
```

Maximum 3 grouping fields with ROLLUP, 2 with CUBE.

## Limits that matter

The 2,000-row ceiling is the one that bites: an aggregate over 500,000 Opportunities grouped by Account can exceed it silently in design and throw in production. When you may exceed it, move to Batch Apex and aggregate per chunk, or pre-aggregate into a summary object. The row-counting property is the big win: aggregating 5 million Opportunities into 800 groups costs 800 rows against your 50,000 limit, not 5 million. That is why an aggregate query is almost always the right answer to "count or sum related records in a trigger".

## Limit Value

## Rows returned by an aggregate query 2,000

Rows counted against the query-row limit Each AggregateResult  counts as one row Grouping fields 3 for ROLLUP, 2 for CUBE GROUP BY  on long text, multi-select, or encrypted fields Not allowed

## When an aggregate is the wrong tool

You need the underlying records as well — you cannot get both from one aggregate query. You need it in real time on every record view — a roll-up summary field or a formula is cheaper. You are grouping by a field with very high cardinality and will exceed 2,000 groups. The calculation must survive without a query — consider maintaining a counter field via trigger instead, accepting the write cost for the read benefit. SOSL The shape List<List<SObject>> results = [ FIND 'Acme*' IN NAME FIELDS RETURNING Account(Id, Name, Industry WHERE Industry = 'Technology' ORDER BY Name LIMIT 20), Contact(Id, Name, Email), Lead(Id, Company, Status) LIMIT 200 ];

```apex
List<Account> accounts = (List<Account>) results[0];
List<Contact> contacts = (List<Contact>) results[1];
List<Lead> leads      = (List<Lead>) results[2];
```

The return is a List<List<SObject>>  in the same order as the RETURNING clause, and each inner list is empty rather than absent when nothing matched.

## SOQL versus SOSL

## SOQL SOSL

Searches One object (plus relationships) Up to 20 objects at once Matching Exact field values, LIKE  patterns Full-text index, word-based Leading wildcard Defeats the index Supported and indexed Returns List<SObject> List<List<SObject>> Row limit 50,000 2,000 total

## The search groups

FIND 'smith' IN ALL FIELDS       // default — name, email, phone, text fields FIND 'smith' IN NAME FIELDS      // fastest when you know it is a name FIND 'smith' IN EMAIL FIELDS FIND 'smith' IN PHONE FIELDS FIND 'smith' IN SIDEBAR FIELDS   // what global search covers Narrowing the group is the cheapest performance win in SOSL — IN ALL FIELDS searches every indexed text field on every returned object. Search operators FIND 'acme OR globex'            // either term FIND 'acme AND corp'             // both terms FIND '"acme corporation"'        // exact phrase FIND 'acme*'                     // trailing wildcard FIND '*corp'                     // leading wildcard — allowed, unlike SOQL LIKE FIND 'ac?e'                      // single-character wildcard FIND 'acme AND NOT globex'       // exclusion Filtering and scoping within RETURNING List<List<SObject>> results = [ FIND :searchTerm IN ALL FIELDS RETURNING Account(Id, Name WHERE CreatedDate = LAST_N_DAYS:90 ORDER BY Name LIMIT 50), Case(Id, CaseNumber, Subject WHERE IsClosed = false) WITH DIVISION = 'Europe' WITH DATA CATEGORY Product__c AT Laptops__c LIMIT 200 ]; SOQL SOSL Per-transaction limit 100 queries 20 searches Aggregates Yes No Relationship traversal Yes No Best for Known filters, precise retrieval "Find this text somewhere"

The per-object WHERE , ORDER BY  and LIMIT  inside RETURNING  are what make SOSL practical — without them you get the platform's relevance ordering and no control.

## Binding a search term safely

```apex
// Static SOSL with a bind — safe
String term = userInput;
```

List<List<SObject>> results = [FIND :term IN NAME FIELDS RETURNING Account(Id, Name)];

```apex
// Dynamic SOSL — escape it
String escaped = String.escapeSingleQuotes(userInput);
String query = 'FIND \'' + escaped + '\' IN NAME FIELDS RETURNING Account(Id,
Name)';
```

List<List<SObject>> results = Search.query(query); Search.query()  is the dynamic equivalent of Database.query() . There is also Search.find()  which returns a Search.SearchResults  object carrying relevance metadata.

## The indexing delay

SOSL reads a search index, not the database. Newly created records are not immediately searchable — indexing is asynchronous and typically takes seconds but is not guaranteed. This has two practical consequences:

1. Tests fail non-deterministically unless you seed the index:
```apex
@IsTest
```

static void findsNewAccount() {

```apex
    Account a = new Account(Name = 'Findable Corp');
    insert a;
    // Tests return no SOSL results unless you tell the runtime what to
```

return

```apex
    Test.setFixedSearchResults(new List<Id>{ a.Id });
    List<List<SObject>> results =
        [FIND 'Findable' IN NAME FIELDS RETURNING Account(Id, Name)];
    Assert.areEqual(1, results[0].size());
}
```

Test.setFixedSearchResults  is mandatory for testing SOSL, and forgetting it is the single most common SOSL test failure.

2. Do not use SOSL immediately after insert in production logic — a trigger that inserts a record then searches for it will not find it.
## When to reach for SOSL

The honest summary: SOSL is a narrow tool. Most developers use it once or twice per org, for a search UI. Knowing when it is wrong is more valuable than memorising its syntax.

## Dynamic SOQL, binds and security

## Static versus dynamic

Static SOQL is compiled and validated at deploy time — a typo in a field name fails the deployment. Dynamic SOQL is a string, so the same typo fails at runtime in production. Prefer static unless the query genuinely varies in shape.

```apex
// Static — bind variables are ALWAYS safe, no escaping needed
String name = userInput;
List<Account> accounts = [SELECT Id FROM Account WHERE Name = :name];
// Dynamic — needed when fields, object, or filter structure vary
String soql = 'SELECT ' + String.join(fieldList, ', ') +
              ' FROM ' + objectName +
              ' WHERE ' + buildWhere(filters);
List<SObject> records = Database.query(soql);
```

Injection and how to close it The vulnerable form: Scenario Use Global search box across objects SOSL "Find any record mentioning this phone number" SOSL Duplicate detection on fuzzy name match SOSL Fetch Contacts for these Account Ids SOQL Anything needing aggregates or relationships SOQL Anything needing more than 2,000 results SOQL

```apex
// VULNERABLE — user input concatenated into the string
String soql = 'SELECT Id FROM Account WHERE Name = \'' + userInput + '\'';
// userInput = "x' OR Name != '"  returns every Account
```

Three defences, strongest first:

```apex
// 1. BEST — queryWithBinds: values never become part of the query string
Map<String, Object> binds = new Map<String, Object>{
    'name' => userInput,
    'minRevenue' => 1000000
};
List<Account> results = Database.queryWithBinds(
    'SELECT Id, Name FROM Account WHERE Name = :name AND AnnualRevenue >
:minRevenue',
    binds,
    AccessLevel.USER_MODE
```

);

```apex
// 2. Good — escape when you must concatenate a value
String safe = String.escapeSingleQuotes(userInput);
// 3. Required — whitelist anything structural
if (!Schema.getGlobalDescribe().containsKey(objectName)) {
    throw new SecurityException('Unknown object: ' + objectName);
}
```

The rule that matters: escapeSingleQuotes  protects values, not identifiers. A dynamically supplied field name, object name, ORDER BY  clause or operator cannot be escaped — it must be validated against schema describe or a fixed allow-list. This distinction is the difference between a passing and failing security review.

## Validating fields dynamically

```apex
public with sharing class SafeQueryBuilder {
    public static List<SObject> query(String objectName, List<String> fields,
Id recordId) {
        SObjectType sot = Schema.getGlobalDescribe().get(objectName);
        if (sot == null) throw new QueryBuilderException('Unknown object');
        Map<String, SObjectField> fieldMap =
sot.getDescribe().fields.getMap();
        List<String> validated = new List<String>();
        for (String f : fields) {

SObjectField sof = fieldMap.get(f.toLowerCase());
            if (sof == null) throw new QueryBuilderException('Unknown field:
' + f);
            if (!sof.getDescribe().isAccessible()) continue;    // silently
drop, or throw
            validated.add(sof.getDescribe().getName());          // canonical
name
        }
        return Database.queryWithBinds(
            'SELECT ' + String.join(validated, ', ') +
            ' FROM ' + sot.getDescribe().getName() +
            ' WHERE Id = :recordId',
            new Map<String, Object>{ 'recordId' => recordId },
            AccessLevel.USER_MODE
        );
    }
    public class QueryBuilderException extends Exception {}
}
```

Note that the canonical name from describe is used rather than the user's string — that closes case-variation tricks as well.

## Enforcing security on queries

Apex ignores the running user's object and field permissions by default. Three mechanisms:

```apex
// 1. USER_MODE — enforces CRUD, FLS and sharing in one keyword
List<Account> accts = [SELECT Id, Name, AnnualRevenue FROM Account WITH
```

USER_MODE];

```apex
// Dynamic equivalent
Database.query(soql, AccessLevel.USER_MODE);
Database.queryWithBinds(soql, binds, AccessLevel.USER_MODE);
// 2. stripInaccessible — sanitise a result set queried in system mode
```

SObjectAccessDecision decision = Security.stripInaccessible(AccessType.READABLE, records);

```apex
List<Account> safe = (List<Account>) decision.getRecords();
System.debug('Fields removed: ' + decision.getRemovedFields());
// 3. Describe checks — for conditional logic, not bulk enforcement
if (Schema.sObjectType.Account.fields.AnnualRevenue.isAccessible()) { ... }
```

The distinction between WITH SECURITY_ENFORCED  and WITH USER_MODE  is worth knowing: SECURITY_ENFORCED  throws an exception when the user lacks access to any queried field, which means one restricted field breaks the whole page. USER_MODE  also enforces sharing, and is the current recommendation.

## A defensible default

The lead-level framing: system mode in automation is usually correct, because the platform is acting on the org's behalf rather than the user's. But it must be a decision you can defend, not the default nobody chose.

## GraphQL

## What problem it solves

In LWC, fetching related data across objects traditionally means either a custom Apex controller or a waterfall of @wire  calls where each depends on the previous one's result. GraphQL fetches an arbitrary graph in one round trip, with no Apex at all — which means no Apex to test, no Apex to secure, and no Apex to maintain.

```mermaid
flowchart LR
    A[LWC needs Account<br/>+ Contacts<br/>+ Opportunities] --> B{Approach}
    B --> C[3 wire adapters<br/>waterfall, 3 round trips]
    B --> D[Custom Apex controller<br/>1 trip, code to maintain]
    B --> E[GraphQL<br/>1 trip, no Apex]
```

## The wire adapter in LWC

```javascript
import { LightningElement, wire } from 'lwc';
import { gql, graphql } from 'lightning/uiGraphQLApi';
export default class AccountOverview extends LightningElement {
Context Mode
@AuraEnabled  controller USER_MODE  — always
Apex REST endpoint for a user-facing app USER_MODE
Trigger handler / platform automation System mode, deliberately, documented
Batch running as a system integration System mode, documented
Anything you cannot explain in a security review USER_MODE

accounts;
    errors;
    @wire(graphql, {
        query: gql`
            query accountsWithContacts($industry: String) {
                uiapi {
                    query {
                        Account(where: { Industry: { eq: $industry } },
first: 20) {
                            edges {
                                node {
                                    Id
                                    Name { value }
                                    AnnualRevenue { value displayValue }
                                    Contacts(first: 5) {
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
        `,
        variables: '$variables'
    })
    graphqlQueryResult({ data, errors }) {
        if (data) {
            this.accounts = data.uiapi.query.Account.edges.map(edge => ({
                id: edge.node.Id,
                name: edge.node.Name.value,
                revenue: edge.node.AnnualRevenue?.displayValue,
                contacts: edge.node.Contacts?.edges.map(c => c.node) ?? []
            }));
        }
        this.errors = errors;
    }

get variables() {
        return { industry: this.selectedIndustry };
    }
}
```

## The shape that catches everyone

Every scalar field comes back as an object with value  and displayValue , not a bare value:

```javascript
// Wrong
const name = edge.node.Name;             // { value: 'Acme', displayValue:
null }
// Right
const name = edge.node.Name.value;
const revenue = edge.node.AnnualRevenue.displayValue;   // '$1,000,000' —
```

formatted displayValue  gives you the locale-formatted, user-facing string for currencies, dates and picklists, which is a genuine advantage over raw Apex results. The edges / node  nesting is the Relay connection pattern — verbose, but it is what carries pagination cursors.

Filtering, sorting, pagination Account( where: { and: [ { Industry: { eq: "Technology" } } { AnnualRevenue: { gt: 1000000 } } { or: [ { Type: { eq: "Customer" } } { Type: { eq: "Partner" } } ]} ] } orderBy: { AnnualRevenue: { order: DESC, nulls: LAST } } first: 50 after: "cursor-from-previous-page" ) { edges { node { Id Name { value } } } pageInfo { hasNextPage endCursor } totalCount } Cursor-based pagination via pageInfo.endCursor  is better than SOQL OFFSET  at volume, for the same reason keyset pagination is: no re-scan.

## From Apex or an external system

The GraphQL API is also a REST endpoint, so external systems can use it:

```apex
HttpRequest req = new HttpRequest();
```

req.setEndpoint('callout:My_Org/services/data/v62.0/graphql'); req.setMethod('POST'); req.setHeader('Content-Type', 'application/json'); req.setBody(JSON.serialize(new Map<String, Object>{ 'query' => 'query { uiapi { query { Account(first: 10) { edges { node { Id Name { value } } } } } } }' }));

```apex
HttpResponse res = new Http().send(req);
```

For an integration partner, one GraphQL endpoint replaces a set of bespoke Apex REST endpoints — they ask for exactly the graph they need and you stop shipping a new endpoint per consumer.

## GraphQL versus SOQL

## When to choose which

Use GraphQL when: an LWC needs read-only related data, security enforcement should be automatic, you want locale-formatted values for display, or an external consumer wants flexible reads. Use Apex + SOQL when: you need business logic, aggregates, DML, callouts, or transactional behaviour; you need more than the UI API's row limits; or the data shape needs transformation the client should not be doing. The honest caveat for an interview: GraphQL on the platform is newer and narrower than SOQL. It removes Apex for read-only display cases, which is genuinely valuable, but it is not a replacement for the query layer of an application. Positioning it as "one more tool, best for read-heavy LWC" is more credible than presenting it as the future of everything. Limits, common issues and prevention The limits SOQL GraphQL Where it runs Apex, server-side Client (LWC) or REST Requires Apex Yes for LWC No Security You enforce it UI API enforces CRUD, FLS, sharing automatically Related data Relationships, 5 up / 1 down Nested graph Aggregates Full support Narrower support Formatted values You format them displayValue  built in Caching You manage it Wire adapter caches and refreshes Complex logic Full Apex available None — it is a query language only Limit Sync Async SOQL queries 100 200

Note what async does not raise: query rows stays at 50,000. Async buys you more queries, not more data per query.

## The recurring issues

1. SOQL inside a loop. The classic. 200 records, 200 queries, limit blown at 100.
```apex
// Wrong
for (Contact c : contacts) {
    Account a = [SELECT Id, Name FROM Account WHERE Id = :c.AccountId];
}
// Right — one query, then a map lookup
Set<Id> accountIds = new Set<Id>();
for (Contact c : contacts) if (c.AccountId != null)
```

accountIds.add(c.AccountId);

```apex
Map<Id, Account> accounts = new Map<Id, Account>([
    SELECT Id, Name FROM Account WHERE Id IN :accountIds
```

]); for (Contact c : contacts) {

```apex
    Account a = accounts.get(c.AccountId);
}
```

2. Querying fields you do not use. Every field costs heap, and 50 fields × 10,000 rows will exceed 6 MB. Limit Sync Async Query rows returned 50,000 50,000 SOSL searches 20 20 SOSL rows 2,000 2,000 Aggregate result rows 2,000 2,000 Relationships per query 35 35 Parent-to-child subqueries 20 20 Child-to-parent depth 5 5
## Semi/anti-joins per query 2 2

## OFFSET  maximum 2,000 2,000

3. Field not queried. Accessing a field you did not select throws SObjectException: SObject row was retrieved via SOQL without querying the requested field  — a distinct error from a null, and the message tells you exactly what to fix.
4. Single-row assignment on an empty result. Throws QueryException  rather than returning null.
```apex
// Fragile
Account a = [SELECT Id FROM Account WHERE Name = :name];      // throws on 0
```

or 2+

```apex
// Safe
List<Account> results = [SELECT Id FROM Account WHERE Name = :name LIMIT 1];
Account a = results.isEmpty() ? null : results[0];
```

5. Non-selective query in a trigger. Only appears on objects above ~200,000 records, so it reaches production undetected.
6. Id type confusion. A 15-character Id compared as a String  will not match its 18- character form. Type Id variables as Id , not String , and the platform handles it.
7. Aggregate returning fewer groups than expected. Empty groups are absent, not zero. Iterate the parents, not the aggregate rows.
8. Timezone drift on date literals. TODAY  is the running user's today. For deterministic behaviour across regions, filter on explicit Datetime  values in UTC.
9. Querying in a trigger without filtering to the triggering records. WHERE Status__c = 'Open'  on a large object is non-selective; WHERE Id IN :Trigger.newMap.keySet()  is always selective.
10. Multiple queries for the same data in one transaction. A cached selector or a transaction-scoped map solves it; without one, five handlers each query the same parent Accounts.
## The structural fix: a selector layer

Most of the above stop being possible when every query lives in one class per object.

```apex
public inherited sharing class AccountSelector {
    // Transaction-scoped cache — five callers, one query
    private static Map<Id, Account> cache = new Map<Id, Account>();
    public List<Account> selectById(Set<Id> ids) {
        Set<Id> missing = new Set<Id>();
        for (Id recordId : ids) {

if (!cache.containsKey(recordId)) missing.add(recordId);
        }
        if (!missing.isEmpty()) {
            cache.putAll(new Map<Id, Account>([
                SELECT Id, Name, Industry, AnnualRevenue, OwnerId
                FROM Account
                WHERE Id IN :missing
                WITH USER_MODE
            ]));
        }
        List<Account> result = new List<Account>();
        for (Id recordId : ids) {
            if (cache.containsKey(recordId)) result.add(cache.get(recordId));
        }
        return result;
    }
    public Map<Id, Decimal> sumWonOpportunities(Set<Id> accountIds) {
        Map<Id, Decimal> totals = new Map<Id, Decimal>();
        for (AggregateResult ar : [
            SELECT AccountId acctId, SUM(Amount) total
            FROM Opportunity
            WHERE AccountId IN :accountIds AND IsWon = true
            GROUP BY AccountId
        ]) {
            totals.put((Id) ar.get('acctId'), (Decimal) ar.get('total'));
        }
        // Caller fills zeros for missing groups
        return totals;
    }
    @TestVisible
    private static void clearCache() { cache.clear(); }
}
```

The cache is legitimate static state — scoped to one transaction, populated once, read many times. Contrast with a static recursion flag, which breaks across trigger chunks. Same mechanism, opposite outcomes, and being able to articulate that distinction is a strong signal.

A query review checklist Questions and practice scenarios Tier 1 — fundamentals Q. SOQL versus SOSL? SOQL queries one object with precise filters and returns up to 50,000 rows; SOSL text-searches up to 20 objects via a search index and returns up to 2,000. Use SOSL when you do not know which object holds the match. Q. How deep can relationship queries go? Five levels child-to-parent with dot notation; one level parent-to-child via subquery. Q. COUNT()  versus COUNT(fieldName) ? COUNT()  returns an Integer directly and counts rows. COUNT(field)  counts non-null values of that field and comes back inside an AggregateResult . Q. What happens when you assign a query returning zero rows to a single SObject? QueryException . Query into a List  and check isEmpty() . Q. Why does WHERE Name LIKE '%Corp'  perform badly? A leading wildcard cannot use an index, forcing a full table scan. Q. How many rows does an aggregate query count against the 50,000 limit? One per returned group, not per underlying record. That is why aggregates are the right tool for rollups. Check Why No SOQL in a loop Governor limits Filters use indexed fields Selectivity No leading wildcards or !=  on large objects Defeats the index Only the fields actually used Heap Single-row assignments guarded or use List QueryException Aggregates aliased and cast expr0  bugs Aggregate rollups handle empty groups Stale values USER_MODE  on anything user-facing Security Dynamic SOQL uses binds; identifiers validated Injection Bulk test with 200+ records Chunking and limits

Q. What is FOR UPDATE  for? Taking a row lock for the transaction so a read-modify-write cannot be clobbered by a concurrent transaction. Cost: the lock is held until commit, so it can create contention.

## Tier 2 — applied

Q. A query works in a sandbox and throws "non-selective query" in production. Why? The object has passed the large-object threshold and the filter is not selective. Sandboxes usually have far less data. Fix by filtering on an indexed field, narrowing the match percentage, or requesting a custom index. Q. The same query is selective for an admin and non-selective for a sales user. Explain. With private OWD, the optimiser consults the sharing table first for non-admin users. If the user has access to many records, that path is not selective. This is a real production- only bug class. Q. Your rollup leaves stale totals on some Accounts. What is wrong? The aggregate returns no row for Accounts whose matching children all disappeared, so your loop never touches them. Iterate the parent records and default missing groups to zero. Q. How do you paginate 100,000 records for a UI? Not with OFFSET  — it caps at 2,000 and re-scans. Use keyset pagination on an indexed field ( WHERE Id > :lastSeenId ORDER BY Id LIMIT 200 ), or GraphQL's cursor-based pageInfo . Q. Your SOSL test passes locally and fails in CI. Why? Missing Test.setFixedSearchResults . SOSL reads a search index that is not populated in test context, so it returns nothing unless you fix the results. Q. How do you make dynamic SOQL safe when the field list comes from user 6configuration? Bind values with Database.queryWithBinds ; validate identifiers against

```apex
Schema.getGlobalDescribe()  and use the canonical names from describe rather than
```

the supplied strings. escapeSingleQuotes  does not protect identifiers. Q. A trigger queries related records and blows the row limit on a bulk load. Diagnose. The query filters on a business field rather than on Trigger.newMap.keySet() , so it retrieves far more than the transaction needs. Filter by the Ids you already hold.

## Tier 3 — design

Q. An object has 8 million rows and every query against it is slow. Walk me through your options in order. Measure first with the Query Plan tool to confirm it is selectivity rather than volume. Then: filter on indexed fields; request a custom index for the genuinely selective business field; consider a two-column index if queries always pair the same fields; evaluate a skinny table with Support for reporting paths; and finally address the

data itself — archive closed records older than N years to a Big Object so the transactional object stays small. The answer that fails is jumping straight to "ask Support for an index". Q. When would you deliberately maintain a counter field via trigger instead of using an aggregate query? When the value is read far more often than it changes — a count shown on every record page, in list views, and in reports. The aggregate is cheaper to write and more accurate; the counter is cheaper to read and can drift. Name the drift risk and the reconciliation job you would add. Q. Your team wants to replace Apex controllers with GraphQL across the board. Argue both sides. For: no Apex to test or secure, automatic CRUD/FLS/sharing enforcement, formatted display values, fewer round trips, and fewer bespoke endpoints for integration partners. Against: no business logic, narrower aggregate support, UI API row limits, a newer surface with less community knowledge, and a team skill gap. The defensible position is GraphQL for read-only display, Apex where logic or transactions are involved. Q. How would you design a query layer for an org with 40 developers? One selector per object, all SOQL inside it, transaction-scoped caching for hot parents, USER_MODE  by default with system mode as a documented exception, and a PMD rule in CI failing any SOQL outside a selector class. The enforcement mechanism is the part that matters — a convention nobody checks is not a design.

## Practice scenarios with code

Scenario A — Top 5 Accounts by won revenue this quarter, with their owner's email.

```apex
List<AggregateResult> top = [
    SELECT AccountId acctId, SUM(Amount) total
    FROM Opportunity
    WHERE IsWon = true AND CloseDate = THIS_FISCAL_QUARTER AND AccountId !=
null
    GROUP BY AccountId
    ORDER BY SUM(Amount) DESC
    LIMIT 5
```

];

```apex
Set<Id> accountIds = new Set<Id>();
Map<Id, Decimal> totals = new Map<Id, Decimal>();
for (AggregateResult ar : top) {
    Id acctId = (Id) ar.get('acctId');
    accountIds.add(acctId);
    totals.put(acctId, (Decimal) ar.get('total'));
}

// Second query for the fields the aggregate cannot return
for (Account a : [SELECT Id, Name, Owner.Email FROM Account WHERE Id IN
:accountIds]) {
    System.debug(a.Name + ' | ' + a.Owner.Email + ' | ' + totals.get(a.Id));
}
```

The trap: an aggregate query cannot also return the parent's related fields. Two queries is the correct answer, not a workaround. Scenario B — Accounts with no Contacts created in the last year.

```apex
List<Account> dormant = [
    SELECT Id, Name
    FROM Account
    WHERE CreatedDate = LAST_N_DAYS:365
      AND Id NOT IN (SELECT AccountId FROM Contact WHERE AccountId != null)
    LIMIT 1000
```

]; The trap: omitting AccountId != null  in the anti-join, which can silently return nothing. Scenario C — Count open Cases per Account for exactly the Accounts in a trigger, defaulting to zero.

```apex
public static Map<Id, Integer> openCaseCounts(Set<Id> accountIds) {
    Map<Id, Integer> counts = new Map<Id, Integer>();
    for (Id acctId : accountIds) counts.put(acctId, 0);      // seed zeros
first
    for (AggregateResult ar : [
        SELECT AccountId acctId, COUNT(Id) total
        FROM Case
        WHERE AccountId IN :accountIds AND IsClosed = false
        GROUP BY AccountId
    ]) {
        counts.put((Id) ar.get('acctId'), (Integer) ar.get('total'));
    }
    return counts;
}
```

Seeding the map with zeros before the aggregate is the clean way to handle absent groups, and it reads better than ?? 0  scattered at every call site. Scenario D — A search box that looks across Accounts, Contacts and Cases.

```apex
@AuraEnabled(cacheable=true)
public static SearchResults search(String term) {
    if (String.isBlank(term) || term.length() < 2) return new
SearchResults();
    String wrapped = '*' + String.escapeSingleQuotes(term) + '*';
    List<List<SObject>> found = [
        FIND :wrapped IN ALL FIELDS
        RETURNING
            Account(Id, Name WHERE IsDeleted = false LIMIT 10),
            Contact(Id, Name, Email LIMIT 10),
            Case(Id, CaseNumber, Subject WHERE IsClosed = false LIMIT 10)
        LIMIT 30
    ];
    return new SearchResults(
        (List<Account>) found[0],
        (List<Contact>) found[1],
        (List<Case>) found[2]
    );
}
```

The minimum-length guard matters: a one-character wildcard search is expensive and useless.
