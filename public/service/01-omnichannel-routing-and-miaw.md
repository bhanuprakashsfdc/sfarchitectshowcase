# 01 — Omni-Channel Routing & Messaging for In-App and Web (MIAW)

## 1. Enhanced Omni-Channel Architecture & Object Lifecycle

Omni-Channel unifies work distribution across asynchronous Cases, MIAW Messaging Sessions, and real-time Voice Calls using a single state machine:

```
Work Item (Case / MessagingSession / VoiceCall)
   │
   ▼ (Omni-Channel Flow / Routing Config)
PendingServiceRouting (PSR) ──► SkillRequirement (if Skills-Based)
   │
   ▼ (Capacity & Priority Match)
AgentWork (Assigned → Opened → Closed)
   │
   └──► UserServicePresence (Status: Available_All / Busy_Voice / Offline)
```

### Routing Model Selection Matrix

| Routing Strategy | Best Fit | Capacity & Limit Trade-offs |
| --- | --- | --- |
| **Queue-Based Routing** | Tier-1 uniform queues (Billing, General Support) | Simplest setup; poor fit when 1 agent holds multiple language/product combinations (causes queue explosion) |
| **Skills-Based Routing (SBR)** | Multi-lingual, multi-product technical support | Dynamic `SkillRequirement` via Omni-Channel Flow; avoids queue sprawl; supports skill-level proficiency (1–10) |
| **External Routing (BYOR)** | Organizations keeping routing logic in Genesys / NICE CXone | Partner middleware manages `PendingServiceRouting` via Partner Telephony / Streaming API; higher latency & split reporting |

> 💡 **Principal Architect Rule:** Enable **Enhanced Omni-Channel** and **Status-Based Capacity** (vs. Tab-Based Capacity) for asynchronous channels like Cases and MIAW. In Tab-Based Capacity, closing a browser tab prematurely frees agent capacity even though the Case remains active in `Working` status.

---

## 2. MIAW (Messaging for In-App and Web) Deep Dive

Unlike legacy Live Agent, MIAW persists conversation threads in Salesforce's hyper-scale **Conversation Service** (`Conversation` + `ConversationEntry`), allowing customers to close a browser tab and resume hours later on mobile.

### Legacy Chat vs. MIAW Architecture

| Dimension | Legacy Live Agent Chat | MIAW (Enhanced Messaging) |
| --- | --- | --- |
| **Session Persistence** | Ephemeral; drops on network/tab close | Asynchronous & persistent across web and native mobile SDK |
| **AI & Bot Integration** | Einstein Bot (`LiveChatTranscript`) | **Agentforce Service Agent** with seamless Topic-to-Omni-Flow escalation |
| **Authentication** | Unverified pre-chat form | **Verified User Identity** via signed RS256 **JWT (JSON Web Token)** |
| **Attachments & Rich UI** | Limited | Rich cards, file uploads, custom LWC pre-chat & messaging components |

### MIAW Verified Customer Identity Flow (JWT)

1. Authenticated portal/app calls your IdP or backend token endpoint.
2. Backend mints a short-lived (`exp <= 5 min`) **RS256 JWT** containing `sub` (immutable customer key) and verified claims (`email`, `customerTier`).
3. Client passes JWT via `embeddedservice_bootstrap.userVerificationAPI.setIdentityToken({ identityTokenType: 'JWT', identityToken })`.
4. Salesforce validates the signature against the configured **JWKS URL** in Setup → **User Verification** and links `MessagingEndUser` safely—preventing pre-chat account takeover spoofing.

> ⚠️ **Security Warning:** Never pass `AccountId`, `ContactId`, or `Email` via unverified Pre-Chat Hidden Fields for authenticated actions (refunds, password resets, PII lookups). Without JWT User Verification, an attacker can edit the browser payload and impersonate any customer.

---

## 3. Production Apex: Dynamic Skill & Priority Enrichment Invocable

When an Omni-Channel Flow handles an escalated MIAW `MessagingSession` or `Case`, an Invocable Apex action can compute composite routing priority and skills from SLA tier and product entitlements without hitting SOQL loops.

```apex
public with sharing class OmniSkillResolverAction {
    public class RoutingRequest {
        @InvocableVariable(required=true) public Id accountId;
        @InvocableVariable(required=true) public String productLine;
        @InvocableVariable(required=false) public String preferredLanguage;
    }

    public class RoutingOutput {
        @InvocableVariable public Integer routingPriority;
        @InvocableVariable public List<String> skillDeveloperNames;
    }

    @InvocableMethod(label='Resolve Omni Skills and Priority')
    public static List<RoutingOutput> resolve(List<RoutingRequest> requests) {
        Set<Id> accountIds = new Set<Id>();
        for (RoutingRequest req : requests) {
            if (req.accountId != null) accountIds.add(req.accountId);
        }

        Map<Id, Account> accounts = new Map<Id, Account>([
            SELECT Id, SLA__c, AnnualRevenue
            FROM Account
            WHERE Id IN :accountIds
            WITH USER_MODE
        ]);

        List<RoutingOutput> outputs = new List<RoutingOutput>();
        for (RoutingRequest req : requests) {
            RoutingOutput out = new RoutingOutput();
            out.skillDeveloperNames = new List<String>();
            Account acc = accounts.get(req.accountId);

            // Lower RoutingPriority number = higher urgency in Omni-Channel
            out.routingPriority = (acc != null && acc.SLA__c == 'Platinum') ? 1 : 5;

            if (String.isNotBlank(req.productLine)) {
                out.skillDeveloperNames.add('Product_' + req.productLine.replaceAll('[^a-zA-Z0-9]', '_'));
            }
            if (String.isNotBlank(req.preferredLanguage)) {
                out.skillDeveloperNames.add('Lang_' + req.preferredLanguage);
            }
            outputs.add(out);
        }
        return outputs;
    }
}
```
