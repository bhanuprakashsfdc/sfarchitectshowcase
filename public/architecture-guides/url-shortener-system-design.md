# Salesforce URL Shortener — System Design

A reusable service that mints a short, publicly resolvable link for any record of any object, callable from a trigger, a batch job, a Flow or an LWC, and resolving through a public Salesforce Site back into the record. Requirements What I would ask before designing Functional requirements

1. Mint a short link for any record of any object — no per-object configuration.
2. Bulk-first: one call handles 200 records with constant SOQL and DML.
3. Callable from a trigger, Batch, Queueable, Flow, LWC and an external system.
4. Idempotent — asking twice for the same record and purpose returns the same link. Question Why it changes the design Assumed here How many links minted per day? Decides whether minting is sync or async, and whether the object is LDV 50k/day, 10M lifetime How many clicks per day? Reads dominate; decides caching and whether a Salesforce Site can host it 500k/day, bursty One link per record, or many? Decides whether the token is deterministic or needs a discriminator Many — one per purpose Do links expire? Decides cleanup and whether resolution checks a date Optional expiry per link Must the click be tracked? Click counters on the link row cause lock contention Yes, counts and timestamps Does the recipient have a Salesforce login? Decides whether the redirect lands on the record or a login page Yes — internal users in Slack Can the link leak the record's existence? Decides salt, expiry and whether login is required first Acceptable; no PII in the token Custom domain available? links.acme.com/r/aB3dE9fGh  vs a long
## Site URL

## Yes

5. Publicly resolvable without a Salesforce session, redirecting to the record.
6. Encode and decode entirely within Salesforce — no third-party shortener.
7. Optional expiry and deactivation.
8. Click tracking that does not degrade the redirect.
## Non-functional requirements

## The key constraint to name early

The read path and the write path have completely different characteristics: minting is low-volume, transactional, and happens inside a Salesforce transaction; resolution is high- volume, public, read-only and latency-sensitive. Designing them as one component is the mistake. This design treats them as two systems that happen to share a table.

## Explicitly out of scope

Vanity or custom aliases (easy to add: a second unique field). Per-recipient tracking (needs a link per recipient, which multiplies row count). Link preview / unfurl metadata for Slack (a separate Open Graph concern).

**Requirement Target**

## Redirect latency Under 500 ms at p95

Mint throughput 200 records per transaction, no per-record SOQL or DML Token length 9 characters, URL-safe, case-sensitive Collision probability Under 1 in 10,000 at 10M links, and handled when it happens Availability of resolution Higher than minting — a broken mint is an inconvenience, a broken redirect is a visible outage Enumeration resistance Tokens must not be derivable from a record Id alone

## Architecture

## The two halves

```mermaid
flowchart TD
    subgraph MINT[Mint path - internal, transactional, low volume]
        T[Trigger] --> SVC
        B[Batch / Queueable] --> SVC
        F[Flow invocable] --> SVC
        L[LWC controller] --> SVC
        R[Apex REST] --> SVC
        SVC[ShortLinkService<br/>bulk-first API] --> TOK[TokenMinter<br/>SHA-
256 + Base62]
        SVC --> DB[(Short_Link__c<br/>Token__c unique, indexed)]
    end
    subgraph RESOLVE[Resolve path - public, read-only, high volume]
        U[User clicks in Slack] --> DOM[links.acme.com/r/aB3dE9fGh]
        DOM --> RW[Site.UrlRewriter]
        RW --> VF[Redirect VF page<br/>guest context]
        VF --> RES[ShortLinkResolver]
        RES --> CACHE[(Platform Cache<br/>org partition)]
```

RES -.cache miss.-> DB VF --> EV[Short_Link_Clicked__e] VF --> REDIR[302 to record page] end EV --> AGG[Async subscriber<br/>aggregates clicks] AGG --> CL[(Short_Link_Click_Daily__c)] Why this shape Decision Reason Rejected alternative Service layer, not a trigger Callable from six entry points; logic that only works via a trigger breaks the first time Bulk API writes Logic in the trigger handler Hash-based token No counter, so no lock contention under concurrency An auto-number counter in a Custom Setting Idempotency by query, not recomputation Survives collisions, races and salt rotation Recomputing the token to find the row Separate resolve path Public, cacheable, no business logic Resolving through the same service

## The mint sequence

```mermaid
sequenceDiagram
    participant C as Caller
    participant S as ShortLinkService
    participant M as TokenMinter
    participant D as Database
    C->>S: generate(recordIds, purpose, expiry)
    S->>D: 1 SOQL - existing active links for these records
    D-->>S: found links (idempotency)
    S->>M: mint tokens for the missing ones
    M-->>S: Base62 of SHA-256 digest
    S->>D: 1 DML - insert allOrNone false
    D-->>S: SaveResults
    S->>S: duplicate? re-query, then re-hash with attempt+1
    S-->>C: Map of recordId to token
```

Constant cost regardless of batch size: one SOQL, one DML, plus at most a couple of retries on the rare collision.

## Decision Reason Rejected alternative

Platform Cache on resolve Turns the common case into zero SOQL A SOQL query per click Clicks as events, not counter updates A viral link would serialise on one row Updating a click counter per click Site + URL rewriting Short, branded path; no session needed A long Visualforce URL with a query string

## The resolve sequence

```mermaid
sequenceDiagram
    participant U as Browser
    participant S as Salesforce Site guest
    participant P as Platform Cache
    participant D as Database
    U->>S: GET /r/aB3dE9fGh
    S->>P: get cached target url
    alt cache hit
        P-->>S: target URL
    else cache miss
        S->>D: SELECT by Token__c, indexed and selective
        D-->>S: Short_Link__c
        S->>P: put key, url, TTL 1h
    end
    S->>S: publish Short_Link_Clicked__e, fire and forget
    S-->>U: 302 to the Lightning record page
```

The security crux, worth saying out loud: the short link is public, the record is not. The redirect page reveals nothing about the record; Salesforce enforces access at the destination, and an unauthenticated visitor lands on a login screen with the record as the post-login target. Data model Short_Link__c Field Type Notes Token__c Text(12), External Id, Unique, Case Sensitive The lookup key. Indexed — this is what makes resolution selective Target_Record_Id__c Text(18) Polymorphic; deliberately not a lookup Target_Object__c Text(64) API name, needed to build the Lightning URL Target_Url__c Text(1300) Optional override for non- record destinations Purpose__c Text(40) slack , sms , email-campaign .

## Part of the uniqueness key

## Composite index needed: a Salesforce-created two-column custom index on

Target_Record_Id__c  + Purpose__c , because the idempotency query filters on both. Without it, that query becomes non-selective once the object passes ~200,000 rows — which it will.

## Why Target_Record_Id__c  is Text, not a lookup

A lookup cannot be polymorphic across every object, and the requirement is explicitly "any object". A Text(18)  holds the Id. What this costs, and how it is handled: The alternative — a lookup per object — would mean a field per object and a config table, which fails the "any object, no configuration" requirement. Naming that trade-off is the point.

## Field Type Notes

Is_Active__c Checkbox, default true Soft delete; keeps the token burned Expires_At__c DateTime Null means never Created_By_Context__c Text(80) Which trigger, batch or user minted it Correlation_Id__c Text(50) Threads back to the originating transaction Last_Clicked_At__c DateTime Updated by the async aggregator, not per click Total_Clicks__c Number(9,0) Same — rolled up async Cost Mitigation No referential integrity Resolution handles "record not found" with a friendly page, not an error Orphaned links when a record is deleted A weekly batch deactivates links whose target no longer exists No roll-up from the target record Not needed; the link is looked up by token, not by parent Can hold a malformed Id Validated at mint time with Id.valueOf()

Short_Link_Clicked__e (Platform Event) Publish behaviour: Publish Immediately. A click is an observation, not a business transaction — if something later in the request fails, you still want the click recorded. (Contrast with the mint path, where After Commit would be correct.) Short_Link_Click_Daily__c (aggregate) One row per link per day rather than one per click. At 500k clicks/day across 50k active links that is 50k rows a day instead of 500k — and the upsert key means the aggregator can run repeatedly without double-counting. If per-click forensics are genuinely required, write raw clicks to a Big Object instead: billions of rows, cheap storage, no triggers, queried by a defined index. Name that as the option rather than putting 500k rows a day into a standard custom object. Short_Link_Config__mdt (Custom Metadata) Field Type Token__c Text(12) Clicked_At__c DateTime User_Agent__c Text(255) Referrer__c Text(255) Field Type Notes Short_Link__c Lookup(Short_Link__c) Here a real lookup is right — same object Click_Date__c Date Click_Count__c Number Unique_Key__c Text(50), External Id, Unique token + '-' + date , so the aggregator can upsert idempotently Field Purpose Salt__c Secret input to the hash, so tokens are not derivable from a record Id Lightning_Base_Url__c https://acme.lightning.force.com

Config in metadata rather than constants is what lets you rotate the salt, change the TTL or turn the feature off during an incident without a release. Use a protected Custom Metadata type so the salt is not readable by subscribers if this is ever packaged.

## Storage estimate

10 million links × roughly 400 bytes of used fields ≈ 4 GB, which is real data storage cost and worth flagging. Daily click aggregates at 50k rows/day is 18M rows a year — itself an LDV object within two years, so the aggregate table needs its own archive policy. This is the kind of arithmetic worth doing out loud in an interview. Token design Why not the obvious options Field Purpose Public_Base_Url__c https://links.acme.com/r/ Token_Length__c 9 Max_Mint_Attempts__c 3 Cache_Ttl_Seconds__c 3600 Default_Expiry_Days__c Null, or a number Is_Active__c Kill switch — disable minting without a deployment Approach Why rejected Auto-number, Base62 encoded The auto-number does not exist until after insert, so you would need a second DML. And a shared counter in a Custom Setting serialises every concurrent mint — a bulk load of 200 records would fight itself Encode the record Id directly An 18-character Id is already the thing you are shortening; Base62 of it is no shorter and leaks the object type and record Id to anyone who can decode it

## The chosen approach

token = Base62( first 48 bits of SHA-256( recordId : purpose : salt : attempt ) ) → left-padded to 9 characters If you want the collision probability negligible rather than small, take 64 bits instead of 48 and accept a 11-character token. The trade is two characters of URL length against roughly a 65,000× reduction in collision risk. Worth stating as a tunable rather than a fixed choice.

## The critical design point: idempotency comes from the query

This is the part most candidates get wrong. The hash is deterministic on attempt 0, so it is tempting to make lookup work by recomputing: "to find a record's link, hash it again." That breaks in three ways: Approach Why rejected Pure random token Works, but needs a collision check against the database on every mint, and it is not reproducible for debugging Sequential counter Leaks volume (competitors can count your links) and enumerable Property Value Alphabet 0-9A-Za-z , 62 characters, URL-safe, no encoding needed Length 9 characters Space 62⁹ ≈ 1.35 × 10¹⁶, though the 48-bit digest slice caps effective space at 2.81 × 10¹⁴ Collision probability at 10M links Birthday approximation n²/2N ≈ 10¹⁴ / 5.6 × 10¹⁴ ≈ 0.018% Enumerable? No — the salt is secret, so a record Id alone does not yield its token Deterministic? Yes on the first attempt, which makes debugging and testing straightforward

1. After a collision. The losing record's token was minted at attempt 1, so recomputing at attempt 0 finds the wrong row or nothing.
2. After a salt rotation. Every existing token becomes unrecoverable.
3. Under a race. Two transactions mint the same record concurrently; one gets a duplicate error and re-hashes, so the record now has a token that does not match its attempt-0 hash. So the rule: the hash generates a candidate token; the database is the source of truth.
## Every lookup goes through Target_Record_Id__c + Purpose__c , never through

recomputation. The hash exists only to produce a well-distributed, unguessable candidate without a counter.

## Collision handling

```mermaid
flowchart TD
    A[Mint token at attempt N] --> B[Insert with allOrNone false]
    B --> C{DUPLICATE_VALUE?}
    C -->|No| D[Done]
    C -->|Yes| E[Re-query by record + purpose]
    E --> F{Row exists now?}
    F -->|Yes| G[Another transaction won<br/>the race - use their token]
    F -->|No| H{Attempt < max?}
    H -->|Yes| I[attempt + 1, re-hash, retry]
    H -->|No| J[Log, dead-letter, surface the error]
    I --> B
```

The re-query step distinguishes the two causes of a duplicate: a genuine hash collision between different records, or a concurrent mint of the same record. Treating both as "re- hash" would produce two links for one record, which is a correctness bug rather than just waste.

## The Base62 codec

```apex
public class Base62 {
    private static final String ALPHABET =
        '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    private static final Long BASE = 62;
    private static final String HEX = '0123456789abcdef';
    public class Base62Exception extends Exception {}
    public static String encode(Long value) {
        if (value == null || value < 0) {

throw new Base62Exception('Base62 encodes non-negative values
only');
        }
        if (value == 0) return ALPHABET.substring(0, 1);
        String out = '';
        Long v = value;
        while (v > 0) {
            Integer idx = (Math.mod(v, BASE)).intValue();
            out = ALPHABET.substring(idx, idx + 1) + out;
            v = v / BASE;                       // Long division truncates
        }
        return out;
    }
    public static Long decode(String token) {
        if (String.isBlank(token)) {
            throw new Base62Exception('Token is blank');
        }
        Long result = 0;
        for (Integer i = 0; i < token.length(); i++) {
            Integer idx = ALPHABET.indexOf(token.substring(i, i + 1));
            if (idx < 0) {
                throw new Base62Exception('Invalid character in token: ' +
token);
            }
            result = result * BASE + idx;
        }
        return result;
    }
    public static String padLeft(String token, Integer length) {
        String t = token;
        while (t.length() < length) {
            t = ALPHABET.substring(0, 1) + t;   // pad with '0'
        }
        return t;
    }
    /** Parses a hex string into a Long. Caller must keep it under 15 hex
chars. */
    public static Long hexToLong(String hex) {
        Long result = 0;
        String h = hex.toLowerCase();
        for (Integer i = 0; i < h.length(); i++) {
            Integer d = HEX.indexOf(h.substring(i, i + 1));

if (d < 0) throw new Base62Exception('Invalid hex digit');
            result = result * 16 + d;
        }
        return result;
    }
}
```

Notes worth saying while writing this: Math.mod  is used rather than //  because Apex has no modulo operator for Long ; the alphabet is case-sensitive, which doubles the space over a case-insensitive scheme but means the token must be preserved exactly through Slack, email clients and any middleware; and decode  exists mainly for tests and diagnostics, since resolution goes through the indexed field rather than by decoding.

## The minter

```apex
public class ShortLinkTokenMinter {
    private static Short_Link_Config__mdt config {
        get {
            if (config == null) {
                config = Short_Link_Config__mdt.getInstance('Default');
            }
            return config;
        }
        set;
    }
    public static String mint(Id recordId, String purpose, Integer attempt) {
        String seed = String.join(new List<String>{
            String.valueOf(recordId),
            purpose,
            config.Salt__c,
            String.valueOf(attempt)
        }, ':');
        Blob digest = Crypto.generateDigest('SHA-256', Blob.valueOf(seed));
        String hex = EncodingUtil.convertToHex(digest).substring(0, 12);   //
48 bits
        Integer length = (Integer) (config.Token_Length__c ?? 9);
        return Base62.padLeft(Base62.encode(Base62.hexToLong(hex)), length);
    }
}
```

Crypto.generateDigest  is a platform method with no governor cost worth worrying about at these volumes, and SHA-256 gives a well-distributed output so tokens spread evenly across the index rather than clustering.

## The service layer

## API design

Bulk-first, with a single-record convenience overload. The primary signature takes a collection even though today's only caller might pass one — retrofitting bulk safety is far more expensive than building it.

```apex
public with sharing class ShortLinkService {
    private static final String DEFAULT_PURPOSE = 'general';
    public class ShortLinkException extends Exception {}
    // ---------- Public API ----------
    public static Map<Id, String> generate(Set<Id> recordIds) {
        return generate(recordIds, DEFAULT_PURPOSE, null);
    }
    public static String generate(Id recordId) {
        return generate(new Set<Id>{ recordId }).get(recordId);
    }
    public static Map<Id, String> generate(Set<Id> recordIds,
                                           String purpose,
                                           Datetime expiresAt) {
        Map<Id, String> tokensByRecord = new Map<Id, String>();
        if (recordIds == null || recordIds.isEmpty()) return tokensByRecord;
        Short_Link_Config__mdt cfg = ShortLinkConfig.current();
        if (!cfg.Is_Active__c) {
            throw new ShortLinkException('Short link minting is disabled');
        }
        if (recordIds.size() > 1000) {
            throw new ShortLinkException('Maximum 1000 records per call');
        }
        String p = String.isBlank(purpose) ? DEFAULT_PURPOSE : purpose;
        // 1. Reuse — idempotency by QUERY, never by recomputing the hash

tokensByRecord.putAll(findExisting(recordIds, p));
        // 2. Mint only what is missing
        List<Short_Link__c> toInsert = new List<Short_Link__c>();
        for (Id recordId : recordIds) {
            if (tokensByRecord.containsKey(recordId)) continue;
            toInsert.add(build(recordId, p, expiresAt, 0));
        }
        if (toInsert.isEmpty()) return tokensByRecord;
        insertWithRetry(toInsert, p, expiresAt, tokensByRecord);
        return tokensByRecord;
    }
    /** Full public URLs rather than bare tokens — what most callers actually
want. */
    public static Map<Id, String> generateUrls(Set<Id> recordIds, String
purpose) {
        String base = ShortLinkConfig.current().Public_Base_Url__c;
        Map<Id, String> urls = new Map<Id, String>();
        for (Id recordId : generate(recordIds, purpose, null).keySet()) {
            urls.put(recordId, base + generate(recordIds, purpose,
null).get(recordId));
        }
        return urls;
    }
}
```

That last method as written calls generate  twice — deliberately left visible here because it is exactly the kind of thing to catch in review. The corrected form:

```apex
public static Map<Id, String> generateUrls(Set<Id> recordIds, String purpose)
{
    String base = ShortLinkConfig.current().Public_Base_Url__c;
    Map<Id, String> tokens = generate(recordIds, purpose, null);   // ONE
call
    Map<Id, String> urls = new Map<Id, String>();
    for (Id recordId : tokens.keySet()) {
        urls.put(recordId, base + tokens.get(recordId));
    }
    return urls;
}
```

## The existing-link lookup

```apex
private static Map<Id, String> findExisting(Set<Id> recordIds, String
```

purpose) {

```apex
    Map<Id, String> found = new Map<Id, String>();
    Set<String> idStrings = new Set<String>();
    for (Id recordId : recordIds) idStrings.add(String.valueOf(recordId));
    for (Short_Link__c link : [
        SELECT Token__c, Target_Record_Id__c
        FROM Short_Link__c
        WHERE Target_Record_Id__c IN :idStrings
          AND Purpose__c = :purpose
          AND Is_Active__c = true
          AND (Expires_At__c = null OR Expires_At__c > :System.now())
    ]) {
        found.put((Id) link.Target_Record_Id__c, link.Token__c);
    }
    return found;
}
```

One query for the whole batch. The Id -to- String  conversion matters: Target_Record_Id__c  is Text, and binding a Set<Id>  against a Text field works but comparing 15 versus 18 character forms does not — converting through String.valueOf(Id)  always yields the 18-character form, which is what was stored.

## Building a row

```apex
private static Short_Link__c build(Id recordId, String purpose,
                                   Datetime expiresAt, Integer attempt) {
    Short_Link_Config__mdt cfg = ShortLinkConfig.current();
    Datetime expiry = expiresAt;
    if (expiry == null && cfg.Default_Expiry_Days__c != null) {
        expiry = System.now().addDays((Integer) cfg.Default_Expiry_Days__c);
    }
    return new Short_Link__c(
        Token__c              = ShortLinkTokenMinter.mint(recordId, purpose,
attempt),
        Target_Record_Id__c   = String.valueOf(recordId),
        Target_Object__c      =
recordId.getSObjectType().getDescribe().getName(),
        Purpose__c            = purpose,

Is_Active__c          = true,
        Expires_At__c         = expiry,
        Created_By_Context__c = currentContext(),
        Correlation_Id__c     = Logger.correlationId()
    );
}
private static String currentContext() {
    if (System.isBatch())    return 'batch';
    if (System.isQueueable()) return 'queueable';
    if (System.isFuture())    return 'future';
    if (System.isScheduled()) return 'scheduled';
    if (Trigger.isExecuting)  return 'trigger:' +
        Trigger.new?.get(0)?.getSObjectType()?.getDescribe()?.getName();
    return 'sync';
}
```

recordId.getSObjectType()  resolves the object from the Id prefix with no describe query and no configuration — this is what delivers the "any object" requirement in one line.

## Insert with collision retry

```apex
private static void insertWithRetry(List<Short_Link__c> links,
                                    String purpose,
                                    Datetime expiresAt,
                                    Map<Id, String> tokensByRecord) {
    Integer maxAttempts = (Integer)
(ShortLinkConfig.current().Max_Mint_Attempts__c ?? 3);
    List<Short_Link__c> pending = links;
    Integer attempt = 0;
    while (!pending.isEmpty() && attempt < maxAttempts) {
        List<Database.SaveResult> results = Database.insert(pending, false);
        List<Short_Link__c> collided = new List<Short_Link__c>();
        Set<Id> collidedRecordIds = new Set<Id>();
        for (Integer i = 0; i < results.size(); i++) {
            Short_Link__c link = pending[i];
            Id recordId = (Id) link.Target_Record_Id__c;
            if (results[i].isSuccess()) {
                tokensByRecord.put(recordId, link.Token__c);
                continue;

}
            Boolean isDuplicate = false;
            for (Database.Error err : results[i].getErrors()) {
                if (err.getStatusCode() == StatusCode.DUPLICATE_VALUE)
isDuplicate = true;
            }
            if (isDuplicate) {
                collided.add(link);
                collidedRecordIds.add(recordId);
            } else {
                Logger.error('Short link insert failed for ' + recordId,
                             results[i].getErrors()[0].getMessage());
            }
        }
        if (collided.isEmpty()) return;
        // Distinguish the two causes of a duplicate:
        //   (a) another transaction minted this record concurrently -> use
theirs
        //   (b) a genuine hash collision with a different record    -> re-
hash
        Map<Id, String> wonByOthers = findExisting(collidedRecordIds,
purpose);
        tokensByRecord.putAll(wonByOthers);
        List<Short_Link__c> retry = new List<Short_Link__c>();
        for (Short_Link__c link : collided) {
            Id recordId = (Id) link.Target_Record_Id__c;
            if (wonByOthers.containsKey(recordId)) continue;          //
race, resolved
            retry.add(build(recordId, purpose, expiresAt, attempt + 1));
        }
        pending = retry;
        attempt++;
    }
    if (!pending.isEmpty()) {
        for (Short_Link__c link : pending) {
            Logger.error('Could not mint a unique token after ' + maxAttempts
+
                         ' attempts for ' + link.Target_Record_Id__c, null);
        }

throw new ShortLinkException(
            'Token collision could not be resolved for ' + pending.size() + '
records');
    }
}
```

The loop is bounded, each iteration strictly shrinks the pending set, and the re-query step is what keeps a race from producing two links for one record. Worth narrating: the retry costs one extra SOQL and one extra DML only in the collision case, which at 0.018% is statistically never.

## Cost per call

Calling this from a trigger on 200 records adds one query and one DML to the transaction. That is the number to quote when someone asks whether it is safe to call from a trigger.

## Entry points

Every entry point is a thin adapter over the same service. None of them contains logic.

## Batch size SOQL DML Notes

1 record, link exists 1 0 Pure cache hit on the database 200 records, none exist 1 1 The design target 200 records, 1 collision 2 2 Statistically rare 1,000 records 1 1 Still constant — DML row limit is the ceiling, not statement count

## From a trigger

```apex
public with sharing class CaseTriggerHandler extends TriggerHandler {
    protected override void afterInsert() {
        // Filter FIRST — never mint for records that do not need it
        Set<Id> needLinks = new Set<Id>();
        for (Case c : (List<Case>) Trigger.new) {
            if (c.Origin == 'Web' && c.Priority == 'High')
needLinks.add(c.Id);
        }
        if (needLinks.isEmpty()) return;
        Map<Id, String> urls = ShortLinkService.generateUrls(needLinks,
'slack');
        SlackNotifier.enqueue(urls);     // async — no callout from the
trigger
    }
}
```

Two things to narrate: filter before calling, so a 200-record insert where two qualify mints two links rather than 200; and the Slack callout goes to a Queueable, because a callout is illegal in trigger context. One caveat worth raising unprompted: minting inside the triggering transaction means a failed mint rolls back the record save. If the link is a nice-to-have rather than essential, mint asynchronously instead so a shortener problem cannot block case creation:

```apex
protected override void afterInsert() {
    if (!needLinks.isEmpty()) {
        System.enqueueJob(new ShortLinkMintJob(needLinks, 'slack'));
    }
}
```

That choice — inline versus deferred — is a business decision about whether the link is part of the transaction or a side effect. Ask, do not assume.

## From Batch Apex

```apex
public class CaseDigestBatch implements Database.Batchable<SObject>,
Database.Stateful {
    public Database.QueryLocator start(Database.BatchableContext bc) {
        return Database.getQueryLocator([
            SELECT Id, Subject FROM Case WHERE IsClosed = false AND Priority
= 'High'
        ]);
    }
    public void execute(Database.BatchableContext bc, List<Case> scope) {
        Map<Id, Case> byId = new Map<Id, Case>(scope);
        // One call for the whole chunk: 1 SOQL, 1 DML
        Map<Id, String> urls = ShortLinkService.generateUrls(byId.keySet(),
'digest');
        DigestBuilder.append(byId, urls);
    }
    public void finish(Database.BatchableContext bc) { DigestBuilder.send();
}
}
```

At scope 200 this adds one query and one DML per chunk. A batch over 1 million cases is 5,000 chunks and therefore 5,000 queries and 5,000 DML statements — each within its own transaction's limits, so it works, but it is worth flagging that the shortener doubles the DML footprint of the job.

## From a Queueable

```apex
public class ShortLinkMintJob implements Queueable, Finalizer {
    private Set<Id> recordIds;
    private String purpose;
    private Integer attempt;
    public ShortLinkMintJob(Set<Id> recordIds, String purpose) {
        this(recordIds, purpose, 1);
    }
    private ShortLinkMintJob(Set<Id> recordIds, String purpose, Integer
attempt) {
        this.recordIds = recordIds;

this.purpose = purpose;
        this.attempt = attempt;
    }
    public void execute(QueueableContext ctx) {
        System.attachFinalizer(this);
        Map<Id, String> urls = ShortLinkService.generateUrls(recordIds,
purpose);
        SlackNotifier.send(urls);
    }
    public void execute(FinalizerContext ctx) {
        if (ctx.getResult() == ParentJobResult.SUCCESS) { Logger.flush();
return; }
        if (attempt < 3) {
            System.enqueueJob(new ShortLinkMintJob(recordIds, purpose,
attempt + 1),
                              (Integer) Math.min(Math.pow(2, attempt), 10));
        } else {
            DeadLetterService.record(recordIds, ctx.getException(), attempt);
        }
        Logger.flush();
    }
}
```

Because minting is idempotent, a retry is always safe — the second attempt finds the links the first one created and returns them rather than duplicating. That is the payoff for building idempotency in from the start.

## From Flow

```apex
public with sharing class GenerateShortLinkAction {
    @InvocableMethod(
        label='Generate Short Link'
        description='Creates or returns a public short link for each record'
        category='Short Links')
    public static List<Result> execute(List<Request> requests) {
        // The platform passes ALL rows in ONE call — collect, then do one
batch
        Set<Id> allIds = new Set<Id>();
        for (Request r : requests) {
            if (r.recordId != null) allIds.add(r.recordId);
        }

Map<Id, String> urls = ShortLinkService.generateUrls(
            allIds, String.isBlank(requests[0].purpose) ? 'flow' :
requests[0].purpose);
        // Response list MUST align with the request list by index
        List<Result> results = new List<Result>();
        for (Request r : requests) {
            Result res = new Result();
            res.shortUrl = urls.get(r.recordId);
            res.success = res.shortUrl != null;
            results.add(res);
        }
        return results;
    }
    public class Request {
        @InvocableVariable(label='Record Id' required=true) public Id
recordId;
        @InvocableVariable(label='Purpose') public String purpose;
    }
    public class Result {
        @InvocableVariable(label='Short URL') public String shortUrl;
        @InvocableVariable(label='Success') public Boolean success;
    }
}
```

The two invocable rules that matter: one call handles every row, so collecting the Ids and making one service call is the whole point; and the response list must align with the request list by index, which is why the result loop iterates requests  rather than the map.

## From LWC

```apex
public with sharing class ShortLinkController {
    @AuraEnabled
    public static String generateForRecord(Id recordId, String purpose) {
        if (recordId == null) {
            throw new AuraHandledException('A record Id is required');
        }
        // Confirm the USER can see the record before minting a public link
to it
        if (!ShortLinkAccess.canAccess(recordId)) {
            throw new AuraHandledException('You do not have access to this
record');

}
        try {
            return ShortLinkService.generateUrls(
                new Set<Id>{ recordId },
                String.isBlank(purpose) ? 'manual' : purpose
            ).get(recordId);
        } catch (Exception e) {
            Logger.error('Short link generation failed', e);
            throw new AuraHandledException('Could not create a link.
Reference: '
                                           + Logger.correlationId());
        }
    }
}
```

The access check is the security-relevant line. An @AuraEnabled  method is a public API — any authenticated user can call it directly with any record Id. Without the check, a user could mint a shareable link to a record they cannot see. It does not grant them access to the record itself, but it lets them hand a working link to someone who does have access, which is an information-disclosure path worth closing.

```apex
public with sharing class ShortLinkAccess {
    public static Boolean canAccess(Id recordId) {
        String objectName =
recordId.getSObjectType().getDescribe().getName();
        List<SObject> found = Database.queryWithBinds(
            'SELECT Id FROM ' + objectName + ' WHERE Id = :recordId LIMIT 1',
            new Map<String, Object>{ 'recordId' => recordId },
            AccessLevel.USER_MODE            // sharing + FLS enforced
        );
        return !found.isEmpty();
    }
}
```

The object name comes from the Id prefix rather than user input, so there is no injection surface; the bind handles the value.

## From an external system

```apex
@RestResource(urlMapping='/v1/short-links/*')
global with sharing class ShortLinkRestService {
    @HttpPost
    global static ResponseDto create(List<LinkRequest> requests) {
        if (requests == null || requests.isEmpty()) {

RestContext.response.statusCode = 400;
            return ResponseDto.error('No requests supplied');
        }
        if (requests.size() > 200) {
            RestContext.response.statusCode = 413;
            return ResponseDto.error('Maximum 200 per request');
        }
        Set<Id> ids = new Set<Id>();
        for (LinkRequest r : requests) {
            try {
                ids.add(Id.valueOf(r.recordId));
            } catch (Exception e) {
                // malformed Id — report per record rather than failing the
batch
            }
        }
        Map<Id, String> urls = ShortLinkService.generateUrls(ids,
requests[0].purpose);
        RestContext.response.statusCode = 200;
        return ResponseDto.from(requests, urls);
    }
    global class LinkRequest {
        global String recordId;
        global String purpose;
    }
}
```

List-based, size-capped, per-record results, and idempotent by construction — so the caller's retry is free. The public redirect Hosting choice Option Verdict Salesforce Site (Visualforce) Chosen — lightest path, server-side redirect, no page render, guest context Experience Cloud LWR page Works, but heavier: it renders a full page before redirecting, doubling latency for no benefit

A Visualforce page that returns a PageReference  from its action method never renders — Salesforce issues the redirect before building the view. That makes it the fastest thing the platform can do here. The URL shape https://links.acme.com/r/aB3dE9fGh |             |   +-- 9-char Base62 token |             +------ rewritten path +-------------------- custom domain on the Site URL rewriting

```apex
global with sharing class ShortLinkUrlRewriter implements Site.UrlRewriter {
    private static final String PREFIX = '/r/';
    global PageReference mapRequestUrl(PageReference friendlyUrl) {
        String path = friendlyUrl.getUrl();
        if (!path.startsWith(PREFIX)) return null;
        String token = path.substring(PREFIX.length());
        Integer q = token.indexOf('?');
        if (q > -1) token = token.substring(0, q);
        // Whitelist the character set before it reaches Apex
        if (String.isBlank(token) || !Pattern.matches('^[0-9A-Za-z]{1,12}$',
token)) {
            return new PageReference('/ShortLinkNotFound');
        }
        PageReference target = Page.ShortLinkRedirect;
        target.getParameters().put('t', token);
        return target;
    }
    global List<PageReference> generateUrlFor(List<PageReference>
Option Verdict
Apex REST endpoint Requires authentication, which defeats the
purpose
External redirector + Salesforce as
registry
The right answer above a certain click volume —
see the scale section

salesforceUrls) {
        return null;   // outbound rewriting not needed
    }
}
```

The regex whitelist is the first line of defence: anything that is not a plausible token never reaches a SOQL bind.

## The redirect page and controller

<apex:page controller='ShortLinkRedirectController' action='{!resolve}' showHeader='false' sidebar='false' standardStylesheets='false' cache='false'>

```html
    <!-- Never renders on the happy path; the action returns a redirect first
```

--> <apex:outputText value='{!message}'/> </apex:page>

```apex
public without sharing class ShortLinkRedirectController {
    public String message { get; private set; }
    public PageReference resolve() {
        String token = ApexPages.currentPage().getParameters().get('t');
        if (String.isBlank(token) || !Pattern.matches('^[0-9A-Za-z]{1,12}$',
token)) {
            return notFound('That link is not valid.');
        }
        ShortLinkResolver.Resolution r = ShortLinkResolver.resolve(token);
        if (r == null)   return notFound('That link was not found.');
        if (r.isExpired) return notFound('That link has expired.');
        if (!r.isActive) return notFound('That link is no longer active.');
        ShortLinkClickPublisher.record(token);     // fire and forget
        PageReference pr = new PageReference(r.targetUrl);
        pr.setRedirect(true);                      // 302, not a server-side
forward
        return pr;
    }

private PageReference notFound(String friendly) {
        this.message = friendly;                   // no detail, no record
data
        ApexPages.currentPage().getHeaders().put('Status', '404 Not Found');
        return null;                               // render the page with
the message
    }
}
```

## Why without sharing , and why that is defensible

The guest user needs to read Short_Link__c  to resolve a token. Two ways to allow it: The without sharing  choice is defensible because of what the class returns: a redirect URL, never record data. It reads one row of one object, checks three flags, and emits a Location  header. It exposes no field of the target record and offers no query surface a caller can influence beyond a whitelisted 12-character token. The discipline that makes it safe: The class does exactly one thing and has one public method. It never returns an SObject or any field of the target record. The token is whitelisted by regex before the query. It cannot be reached except through the Site page. Say this trade-off out loud rather than reaching for without sharing  silently — that is the difference between a considered elevation and a security finding.

## The resolver, with caching

```apex
public without sharing class ShortLinkResolver {
    private static final String PARTITION = 'local.ShortLinks';
    public class Resolution {
Approach Trade-off
Guest sharing rule on Short_Link__c Purely declarative, but guest sharing rules are
Read Only and criteria-based rules on a high-
volume object add recalculation cost
Narrow without sharing  controller One class, no sharing rules to maintain, but
requires discipline

public String targetUrl;
        public Boolean isActive;
        public Boolean isExpired;
    }
    public static Resolution resolve(String token) {
        String key = 'sl' + token;                       // alphanumeric,
cache-safe
        Cache.OrgPartition part = safePartition();
        if (part != null) {
            Object cached = part.get(key);
            if (cached != null) return fromCache((String) cached);
        }
        List<Short_Link__c> links = [
            SELECT Token__c, Target_Record_Id__c, Target_Object__c,
                   Target_Url__c, Is_Active__c, Expires_At__c
            FROM Short_Link__c
            WHERE Token__c = :token                      // indexed,
selective
            LIMIT 1
        ];
        if (links.isEmpty()) return null;
        Short_Link__c link = links[0];
        Resolution r = new Resolution();
        r.isActive  = link.Is_Active__c;
        r.isExpired = link.Expires_At__c != null && link.Expires_At__c <
System.now();
        r.targetUrl = buildUrl(link);
        // Only cache links that are stable and long-lived
        if (part != null && r.isActive && !r.isExpired && link.Expires_At__c
== null) {
            part.put(key, r.targetUrl,
                     (Integer)
ShortLinkConfig.current().Cache_Ttl_Seconds__c);
        }
        return r;
    }
    private static String buildUrl(Short_Link__c link) {
        if (String.isNotBlank(link.Target_Url__c)) return link.Target_Url__c;

return ShortLinkConfig.current().Lightning_Base_Url__c
             + '/lightning/r/' + link.Target_Object__c
             + '/' + link.Target_Record_Id__c + '/view';
    }
    private static Cache.OrgPartition safePartition() {
        try {
            return Cache.Org.getPartition(PARTITION);
        } catch (Exception e) {
            return null;        // partition missing or full — degrade to
SOQL
        }
    }
}
```

Three points worth narrating:

1. Only non-expiring, active links are cached. Caching an expiring link means it keeps working past its expiry until the TTL lapses — a correctness bug.
2. The cache degrades gracefully. If the partition is missing or full, resolution still works via SOQL. The cache is an optimisation, never a dependency.
3. Deactivating a link must evict the cache, or a revoked link keeps redirecting for up to an hour.
```apex
trigger ShortLinkTrigger on Short_Link__c (after update) {
    List<String> keys = new List<String>();
    for (Short_Link__c link : Trigger.new) {
        Short_Link__c old = Trigger.oldMap.get(link.Id);
        if (old.Is_Active__c && !link.Is_Active__c) keys.add('sl' +
link.Token__c);
    }
    if (!keys.isEmpty()) ShortLinkResolver.evict(keys);
}
```

## Unauthenticated visitors

A recipient without a Salesforce session hits the Lightning URL and lands on a login page. Salesforce carries the original destination as the post-login target, so after authenticating they arrive at the record. Nothing extra is needed — but say it explicitly, because interviewers often ask "what if the person is not logged in?" expecting you to have thought about it. If the audience is genuinely external and should never reach Lightning, the Target_Url__c  override points at a public Experience Cloud page instead — same token, different destination, no change to the minting path.

## Scale

## The read/write asymmetry

They scale differently and should be reasoned about separately.

## Click tracking without contention

The naive design updates a counter on the link row per click:

```apex
// WRONG — every click on a popular link serialises on one row
```

link.Total_Clicks__c = link.Total_Clicks__c + 1; update link; One link shared in a busy Slack channel gets 500 clicks in a minute, and every one of those transactions contends for the same row. You get UNABLE_TO_LOCK_ROW , and the redirect fails for a reason that has nothing to do with redirecting. The fix — publish an event, aggregate asynchronously: Mint Resolve Volume 50k/day 500k/day, bursty Latency budget Inside an existing transaction Under 500 ms, user-facing Context Internal, authenticated Public, guest Cost per operation 1 SOQL + 1 DML per batch 0 SOQL on a cache hit Failure impact A link is missing A visible broken link

```apex
public without sharing class ShortLinkClickPublisher {
    public static void record(String token) {
        // Never let click tracking break the redirect
        try {
            EventBus.publish(new Short_Link_Clicked__e(
                Token__c      = token,
                Clicked_At__c = System.now()
            ));
        } catch (Exception e) {
            // Swallow deliberately: a lost click statistic is not worth a
failed redirect.
            // This is the one place a silent catch is the correct choice.
        }
    }
}
trigger ShortLinkClickedTrigger on Short_Link_Clicked__e (after insert) {
    // Collapse the batch in memory: 2,000 events become a handful of upserts
    Map<String, Integer> countsByKey = new Map<String, Integer>();
    Map<String, Date> dateByKey = new Map<String, Date>();
    for (Short_Link_Clicked__e e : Trigger.new) {
        Date d = e.Clicked_At__c.date();
        String key = e.Token__c + '-' + String.valueOf(d);
        countsByKey.put(key, (countsByKey.get(key) ?? 0) + 1);
        dateByKey.put(key, d);
    }
    // Existing rows for today
    Map<String, Short_Link_Click_Daily__c> existing =
        new Map<String, Short_Link_Click_Daily__c>();
    for (Short_Link_Click_Daily__c row : [
        SELECT Unique_Key__c, Click_Count__c
        FROM Short_Link_Click_Daily__c
        WHERE Unique_Key__c IN :countsByKey.keySet()
    ]) {
        existing.put(row.Unique_Key__c, row);
    }
    List<Short_Link_Click_Daily__c> toUpsert = new
List<Short_Link_Click_Daily__c>();
    for (String key : countsByKey.keySet()) {
        Short_Link_Click_Daily__c row = existing.get(key);

if (row == null) {
            row = new Short_Link_Click_Daily__c(
                Unique_Key__c = key,
                Click_Date__c = dateByKey.get(key),
                Click_Count__c = 0
            );
        }
        row.Click_Count__c = (row.Click_Count__c ?? 0) +
countsByKey.get(key);
        toUpsert.add(row);
    }
    Database.upsert(toUpsert,
Short_Link_Click_Daily__c.Unique_Key__c.getDescribe()
                                  .getSObjectField(), false);
}
```

The collapse in memory is the point: 2,000 click events become a handful of DML rows, because a busy link's clicks all land on the same daily row. Contention drops from per-click to per-batch, and the batch is already serialised by the event bus.

## Caching

At a 90% hit rate, 500k clicks/day becomes 50k SOQL queries/day against an indexed field. That is comfortable.

## The honest ceiling

This is the part that distinguishes a good answer.

## Aspect Choice

Partition Org cache, not session (guest users have no meaningful session) TTL 1 hour, configurable Key sl  + token — alphanumeric, well under the 50- character limit What is cached Only active, non-expiring links Eviction On deactivation, via trigger Fallback SOQL, always — the cache is never load-bearing

A Salesforce Site is not a CDN. Sites have per-org limits on bandwidth and page views per rolling 24-hour period, scaled by licence. At 500k clicks/day the design is fine. At 50 million clicks/day it is not, and no amount of Apex optimisation changes that — the constraint is the hosting tier, not the code. When the volume outgrows the platform, the architecture that survives:

```mermaid
flowchart LR
    U[User clicks] --> CDN[Edge redirector<br/>Cloudflare Worker / Lambda]
    CDN --> KV[(Edge KV store<br/>token to URL)]
    CDN --> R[302 redirect]
    SF[Salesforce<br/>system of record] -->|CDC or Platform Event<br/>on
```

mint/deactivate| SYNC[Sync worker] SYNC --> KV CDN -.click events.-> Q[(Queue)] Q --> SF Salesforce stays the registry and the system of record; the edge handles the redirect at a latency and cost Salesforce cannot match. Mints replicate outward via CDC or a Platform Event; clicks flow back in batches. The migration is not disruptive because the token scheme, the data model and the minting API are unchanged — only the resolver moves. Designing the resolve path as a separate component from the start is what makes that true, which is why the two-halves split in the architecture section matters beyond tidiness. Data volume Concern At 10M links Mitigation Short_Link__c selectivity LDV territory Token__c  is External Id + Unique, so indexed; the idempotency query needs the two-column custom index Storage ~4 GB Archive expired and deactivated links to a Big Object after N months Click aggregates 18M rows/year Roll up to monthly after 90 days; archive the rest Reporting Slow on the base object A skinny table if reporting becomes a real use case — a Support conversation, not something you create

## Failure of the cache or the event bus

The resolve path has no hard dependency on anything except the one table. That is deliberate, and it is the property to point at when asked about availability. Failure, security, testing and operations Failure modes Component fails Behaviour Platform Cache unavailable Every resolve does one indexed SOQL — slower, still correct Event bus allocation exhausted Clicks are not recorded; redirects continue unaffected Short_Link__c  unreadable Redirects return a friendly 404 — the only true outage path Minting fails New links are missing; existing links keep resolving Failure Behaviour Mitigation Token collision Insert rejected by the unique index Re-query, then re-hash with attempt+1, bounded Concurrent mint of one record Duplicate error on the second Re-query resolves it to the winner's token Target record deleted Redirect lands on a deleted- record page Weekly batch deactivates orphaned links Link expired Friendly 404 Checked at resolve; expiring links are never cached Cache holds a revoked link Would keep redirecting Trigger evicts the key on deactivation Cache partition full Silent eviction Resolution degrades to SOQL and still works Event bus allocation exhausted Clicks unrecorded Publisher swallows the error; redirect unaffected Config record missing Every mint fails Validation test asserts the config exists; alert on it

## Security review

The open-redirect row deserves attention. Target_Url__c  lets a link point anywhere, which turns your trusted domain into a redirector an attacker could use for phishing. The control: Failure Behaviour Mitigation Salt rotated Old tokens still resolve Lookup is by the stored token, never by recomputation Site bandwidth limit hit Redirects fail org-wide Monitor usage; the edge architecture is the escape hatch Concern Control Token enumeration 9 characters of a salted hash; 2.8 × 10¹⁴ space; monitor 404 rates for scanning Token derivable from a record Id Secret salt in protected Custom Metadata Public link leaks data The redirect page returns no record data; Salesforce auth guards the destination Link to a record the minter cannot see ShortLinkAccess.canAccess  with USER_MODE before minting from the UI SOQL injection at the public endpoint Regex whitelist plus a bound variable; the object name comes from the Id prefix, not input Guest profile over-permissioned Read on Short_Link__c  only, FLS limited to the resolve fields; nothing else Open-redirect via Target_Url__c Validate the override against an allow-list of domains at mint time PII in the token Impossible — the token is a hash, not an encoding of anything Link shared beyond its audience Expiry, deactivation, and click monitoring for anomalous volume

```apex
private static void validateTargetUrl(String url) {
    if (String.isBlank(url)) return;
    String host = new Url(url).getHost().toLowerCase();
    Set<String> allowed = ShortLinkConfig.allowedHosts();   // from Custom
Metadata
    Boolean permitted = false;
    for (String a : allowed) {
        if (host == a || host.endsWith('.' + a)) permitted = true;
    }
    if (!permitted) {
        throw new ShortLinkService.ShortLinkException('Target host not
allowed: ' + host);
    }
}
```

## Testing

```apex
@IsTest
private class ShortLinkServiceTest {
    @TestSetup
    static void setup() {
        insert TestDataFactory.accounts(200);
    }
    @IsTest
    static void mintsOneLinkPerRecordInOneQueryAndOneDml() {
        Set<Id> ids = new Map<Id, Account>([SELECT Id FROM
Account]).keySet();
        Test.startTest();
        Map<Id, String> tokens = ShortLinkService.generate(ids, 'test',
null);
        Integer queries = Limits.getQueries();
        Integer dml = Limits.getDmlStatements();
        Test.stopTest();
        Assert.areEqual(200, tokens.size());
        Assert.areEqual(1, queries, 'Should be exactly one SOQL for the
batch');
        Assert.areEqual(1, dml, 'Should be exactly one DML for the batch');
    }

@IsTest
    static void isIdempotentAcrossCalls() {
        Set<Id> ids = new Map<Id, Account>([SELECT Id FROM Account LIMIT
10]).keySet();
        Map<Id, String> first  = ShortLinkService.generate(ids, 'test',
null);
        Map<Id, String> second = ShortLinkService.generate(ids, 'test',
null);
        Assert.areEqual(first, second, 'Second call must return the same
tokens');
        Assert.areEqual(10, [SELECT COUNT() FROM Short_Link__c],
                        'No duplicate rows should be created');
    }
    @IsTest
    static void differentPurposesGetDifferentLinks() {
        Id accountId = [SELECT Id FROM Account LIMIT 1].Id;
        String slack = ShortLinkService.generate(new Set<Id>{ accountId },
'slack', null)
                                       .get(accountId);
        String email = ShortLinkService.generate(new Set<Id>{ accountId },
'email', null)
                                       .get(accountId);
        Assert.areNotEqual(slack, email);
    }
    @IsTest
    static void handlesCollisionByRehashing() {
        Id accountId = [SELECT Id FROM Account LIMIT 1].Id;
        // Pre-insert a row occupying the attempt-0 token for this record
        insert new Short_Link__c(
            Token__c            = ShortLinkTokenMinter.mint(accountId,
'collide', 0),
            Target_Record_Id__c = '001000000000999AAA',      // a DIFFERENT
record
            Target_Object__c    = 'Account',
            Purpose__c          = 'collide',
            Is_Active__c        = true
        );
        String token = ShortLinkService.generate(new Set<Id>{ accountId },

'collide', null)
                                       .get(accountId);
        Assert.isNotNull(token, 'Should have minted despite the collision');
        Assert.areNotEqual(ShortLinkTokenMinter.mint(accountId, 'collide',
0), token,
                           'Should have used a later attempt');
    }
    @IsTest
    static void expiredLinkDoesNotResolve() { /* ... */ }
    @IsTest
    static void base62RoundTrips() {
        for (Long v : new List<Long>{ 0, 1, 61, 62, 3843, 281474976710655L })
{
            Assert.areEqual(v, Base62.decode(Base62.encode(v)));
        }
    }
}
```

The first test is the one worth writing deliberately: asserting the query and DML counts locks in bulk safety, so a future change that introduces a per-record query fails the build rather than production. For the Site, add a test as the guest user:

```apex
@IsTest
```

static void guestCanResolveButSeesNoRecordData() {

```apex
    User guest = [SELECT Id FROM User
                  WHERE UserType = 'Guest' AND IsActive = true LIMIT 1];
    System.runAs(guest) {
        ShortLinkResolver.Resolution r =
ShortLinkResolver.resolve(knownToken);
        Assert.isNotNull(r.targetUrl);
    }
}
```

## Operations

## Job Cadence Purpose

Orphan cleanup Weekly Deactivate links whose target record no longer exists

## What to monitor

404 rate — a spike means either a broken integration or someone scanning the token space. Mint failure rate — collisions exceeding statistical expectation means the token space is too small. Cache hit rate — below ~80% means the TTL or partition size needs tuning. p95 redirect latency — the user-facing number. Site bandwidth against the org limit — the ceiling that ends this architecture.

## The summary to give at the end

"One service, bulk-first, callable from six entry points. Tokens are a salted SHA-256 truncated to 48 bits and Base62-encoded to nine characters — no counter, so no contention. Idempotency comes from a query on record plus purpose, not from recomputing the hash, which is what makes it survive collisions, races and salt rotation. Resolution is a separate, cacheable, public path with no dependency beyond one indexed table. Clicks are events aggregated asynchronously so a viral link cannot serialise on a counter. And it runs on a Salesforce Site until roughly a few million clicks a day, at which point the resolver moves to the edge with Salesforce still as the registry — a migration the design already allows for because the two halves were never coupled." Job Cadence Purpose Expiry sweep Nightly Deactivate links past Expires_At__c ; evict their cache keys Archive Monthly Move deactivated links older than N months to a Big Object Click rollup Monthly Collapse daily rows to monthly beyond 90 days Health check Hourly Alert on 404 rate, mint failure rate, cache hit rate, Site bandwidth
