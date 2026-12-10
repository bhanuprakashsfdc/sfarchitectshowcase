# R08: Testing, Mocking & Code Quality

> Apex test framework, data factories, callout and Stub API mocks, testing async/events/security, coverage strategy, and static analysis.

> **How to use this guide:** Senior interviews always ask "how do you test X" after every design answer — use this as the second half of every answer.

---

# 1. Test Framework Essentials

| Element | Purpose |
| --- | --- |
| @IsTest class / method | Test code; doesn't count toward org code size limit |
| @TestSetup | Runs once per class; each test method gets a fresh copy (rolled back between methods) |
| Test.startTest() / stopTest() | Fresh governor limits between them; async jobs queued inside run synchronously at stopTest() |
| System.runAs(user) | Execute as user (sharing + permission context); also avoids mixed DML |
| Assert class | Assert.areEqual, isTrue, isNull, fail, isInstanceOfType |
| @IsTest(SeeAllData=false) | Default — org data not visible (except setup objects like User, Profile, RecordType, CMDT) |
| Test.isRunningTest() | Branch behaviour — use sparingly |
| @TestVisible | Access private members in tests |
| Test.loadData(Account.sObjectType, 'staticResourceName') | CSV test data |
| Test.getStandardPricebookId() | Standard pricebook without SeeAllData |
| Test.setMock | HTTP/SOAP mocks |
| Test.createStub | Stub API mocks |
| Test.getEventBus().deliver() | Deliver published platform events immediately |
| Test.enableChangeDataCapture() | Generate CDC events in tests |
| Test.setFixedSearchResults | SOSL results |

> **⚠️ Gotcha:** Coverage: 75% org-wide to deploy to production, every trigger must have >0%. Aim for 85–90% with meaningful asserts — coverage without assertions is a red flag in code review. Tests run in parallel by default — can cause UNABLE_TO_LOCK_ROW on shared records (e.g. custom settings, standard pricebook). Use @IsTest(IsParallel=false) only where needed. Custom Metadata records are visible in tests — you can't insert them via DML. Inject mocks or use a wrapper to override metadata in tests.

# 2. Test Data Factory / Builder

```apex
@IsTest public class TestDataFactory  {
    public static Account account(Map<SObjectField, Object> overrides, Boolean doInsert)  {
        Account a = new Account(Name = 'Test ' + randomSuffix(), BillingCountry = 'US');
        applyOverrides(a, overrides);
        if (doInsert) insert a;
        return a;
    }
    public static List<Order> orders(Id accountId, Integer count)  {
        Id pb = Test.getStandardPricebookId();
        List<Order> out = new List<Order>();
        for (Integer i = 0; i < count; i++) out.add(new Order(AccountId = accountId, Pricebook2Id = pb, Status = 'Draft', EffectiveDate = Date.today()));
        return out;
    }
    private static void applyOverrides(SObject rec, Map<SObjectField, Object> o)  {
        if (o != null) for (SObjectField f : o.keySet()) rec.put(f, o.get(f));
    }
    private static String randomSuffix()  {
        return String.valueOf(Crypto.getRandomInteger()).right(6);
    }
}
// Fluent builder variant Account acc = new AccountBuilder().withName('Enterprise OMS Store 12').inRegion('EMEA').build(true);
```

> **💡 Remember:** Create bulk data (200+ records) in at least one test per trigger path to prove bulkification. Test positive, negative (validation errors), bulk, permission (runAs), and null/empty inputs.

# 3. Mocking HTTP Callouts

```apex
@IsTest public class MockHttp implements HttpCalloutMock  {
    private final Map<String, HttpResponse> byEndpointFragment = new Map<String, HttpResponse>();
    public MockHttp when(String endpointContains, Integer status, String body)  {
        HttpResponse r = new HttpResponse();
        r.setStatusCode(status);
        r.setBody(body);
        r.setHeader('Content-Type', 'application/json');
        byEndpointFragment.put(endpointContains, r);
        return this;
    }
    public HttpResponse respond(HttpRequest req)  {
        for (String k : byEndpointFragment.keySet()) if (req.getEndpoint().contains(k)) return byEndpointFragment.get(k);
        throw new CalloutException('Unexpected endpoint ' + req.getEndpoint());
        // fail loudly } }
        @IsTest static void fraudDeclineUpdatesStatus()  {
            Test.setMock(HttpCalloutMock.class, new MockHttp() .when('/checkouts', 200, '{"checkpointAction":"REJECT","score":120}') .when('/quotations', 200, '{"totalTax":12.5}'));
            OrderSummary os = TestOms.orderSummary();
            Test.startTest();
            OrderFraudService.evaluate(new Set<Id>{ os.Id });
            Test.stopTest();
            Assert.areEqual('Fraud Hold', [SELECT Status FROM OrderSummary WHERE Id = :os.Id].Status);
        }
```

| Mock type | Use |
| --- | --- |
| HttpCalloutMock | REST/HTTP; implement respond() |
| StaticResourceCalloutMock / MultiStaticResourceCalloutMock | Response bodies from static resources (per endpoint) |
| WebServiceMock | WSDL2Apex SOAP; implement doInvoke() |
| Continuation testing | Test.setContinuationResponse(label, response) + Test.invokeContinuationMethod(controller, request) |

> **⚠️ Gotcha:** DML before Test.setMock + callout in same test → "uncommitted work pending". Do data setup in @TestSetup or before Test.startTest() and call the callout code after startTest().

# 4. Stub API & Dependency Injection

```apex
@IsTest public class StubErp implements System.StubProvider  {
    public List<Object> calls = new List<Object>();
    public Object handleMethodCall(Object stubbedObject, String methodName, Type returnType, List<Type> paramTypes, List<String> paramNames, List<Object> args)  {
        calls.add(methodName);
        if (methodName == 'sendOrder') return true;
        return null;
    }
}
@IsTest static void releasesOnlyReadyOrders()  {
    StubErp provider = new StubErp();
    IErpClient erp = (IErpClient) Test.createStub(IErpClient.class, provider);
    IOrderSelector sel = (IOrderSelector) Test.createStub(IOrderSelector.class, new StubSelector(fakeOrders()));
    // no DML needed new OrderService(erp, sel).release(new
    Set<Id> {
        fakeId()
    }
    );
    Assert.areEqual(2, provider.calls.size());
}
```

| Stub API rules | Detail |
| --- | --- |
| Can stub | Interfaces, virtual/abstract classes (non-private, non-static methods) |
| Can't stub | Static methods, private methods, constructors, System classes, sObjects |
| Fake Ids | fflib_IDGenerator.generate(Account.SObjectType) or build 18-char with key prefix |
| Frameworks | ApexMocks (fflib, Mockito-style), Amoss, UniversalMocker |

## Faking read-only fields & relationships without DML

```apex
// Build records with formula/system/relationship fields for pure unit tests OrderSummary os = (OrderSummary) JSON.deserialize( '{"attributes":{"type":"OrderSummary"},"Id":"1Os000000000001AAA","Status":"Approved","GrandTotalAmount":199.99}', OrderSummary.class);
```

# 5. Testing Async, Events & Scheduling

| Code under test | How to test |
| --- | --- |
| @future / Queueable | Enqueue between startTest/stopTest; assert after stopTest() |
| Chained Queueables | Only first job runs in test; test each job class separately |
| Finalizer | Test by calling finalizer.execute() with a mocked context wrapper, or enqueue failing job in test |
| Batch | Database.executeBatch(new X(), 200) in start/stop; insert ≤ scope records (one execute runs) |
| Schedulable | System.schedule(...) in start/stop; assert CronTrigger exists; test the job the scheduler launches separately |
| Platform event publish | Test.startTest(); EventBus.publish(e); Test.stopTest(); → subscribers run; or Test.getEventBus().deliver() mid-test |
| PE trigger retry | Throw RetryableException, then Test.getEventBus().deliver() again; assert retries |
| Publish failures | Test.getEventBus().fail() to simulate failure callback |
| CDC | Test.enableChangeDataCapture(); DML → Test.getEventBus().deliver() → change event trigger fires |
| Flow invoked from Apex | Run the Apex; assert outcome records (Flow runs in test context) |

# 6. Testing Security

```apex
System.runAs(user) with permission sets assigned in test (calculate PSGs with Test.calculatePermissionSetGroup).
```

Assert WITH USER_MODE queries throw QueryException / return nothing for users lacking access.

Assert Security.stripInaccessible removes restricted fields.

Test guest/external user paths if you expose Experience Cloud Apex.

# 7. Code Quality & Static Analysis

| Tool | What it catches |
| --- | --- |
| Salesforce Code Analyzer (sf code-analyzer) | PMD rules, ESLint for LWC, RetireJS, Graph Engine (data-flow: CRUD/FLS violations, null derefs), Flow Scanner |
| PMD Apex rules | SOQL/DML in loops, missing asserts, empty catch, cyclomatic complexity, ApexCRUDViolation, ApexSharingViolations, AvoidHardcodingId |
| ESLint (@salesforce/eslint-config-lwc) | LWC anti-patterns, API misuse |
| SonarQube / Clayton / Copado Quality Gates | Pipeline quality gates, tech debt tracking |
| Apex Replay Debugger / Log Analyzer (VS Code) | Execution path & limit profiling |
| Checkmarx (AppExchange security review) | Security scanning |

> **🎯 In Practice:** Reference architecture: "led deployment reviews identifying and resolving 20+/40+ technical debt items pre-launch" and "code quality analysis → refactor roadmaps". Good concrete debt categories to cite: SOQL in loops, hard-coded Ids/endpoints, missing FLS enforcement in @AuraEnabled methods, triggers without framework, test classes using SeeAllData=true, low-assert tests, duplicated Flow + trigger logic on the same object, unused fields/classes, missing bypass for data loads, catch-all exceptions swallowing errors.

# 8. Code Review Checklist (Apex)

Bulk-safe: no SOQL/DML in loops, handles 200+ records.

Selective queries; only needed fields; limits considered for LDV.

Security: sharing keyword explicit; USER_MODE for user-facing reads/writes; no hard-coded Ids/credentials.

Error handling: specific catches, logs with context, user-friendly messages, no swallowed exceptions.

Separation: trigger → handler → service → selector.

Config over code: CMDT/Custom Labels, no magic strings.

Async: idempotent, re-queries fresh data, respects context restrictions.

Tests: bulk + negative + permission tests, asserts with messages, mocks for callouts, no SeeAllData.

Naming & readability: intention-revealing names, small methods, comments explain why.

Deployment: no destructive side effects, feature flags for risky features, backward compatible APIs.

# 9. Debugging Toolkit

| Tool | Tip |
| --- | --- |
| Debug logs & trace flags | Set Apex Code = FINEST only for the category needed; logs cap 20 MB |
| Developer Console → Execution Overview / Timeline | Find slow SOQL/DML and CPU hotspots |
| VS Code Apex Replay Debugger | Step through a downloaded log with breakpoints |
| Apex Log Analyzer (Certinia VS Code extension) | Flame chart of CPU, SOQL, DML per method |
| Limits class | Log Limits.getCpuTime() at checkpoints |
| Flow debug & Flow error emails | Fault paths → log object |
| Splunk / Event Monitoring | Production observability — enterprise Splunk / Event Monitoring telemetry |
