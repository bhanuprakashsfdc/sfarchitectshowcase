# 03 — Journey Orchestration, Transactional APIs & IP Warming

## 1. Journey Builder Entry Sources & Scale Patterns

Journey Builder orchestrates multi-step customer lifecycles across Email, SMS, Push, and Ad Studio, alongside CRM Activities (`Create Case`, `Update Contact`).

### Journey Entry Source Selection

| Entry Source | Latency | Throughput Ceiling | Best Use Case |
| --- | --- | --- | --- |
| **Automation Studio (SQL + Fire Event)** | Scheduled (hourly/daily) | Millions of rows per run | Batch onboarding, renewal reminders, win-back campaigns |
| **Data Cloud Activation** | Near-real-time / Scheduled | Millions via Unified Individual | Behavioral abandonment, cross-cloud churn-propensity journeys |
| **API Event (`/interaction/v1/events`)** | Sub-second to ~60s | Rate-limited; batch when >200 req/sec | Real-time post-purchase welcome, trial signup |
| **Salesforce Data Event** | Near-real-time (MC Connect trigger) | **Low** (avoid >2,000 records/batch) | Low-volume B2B rep handoffs; never use with Bulk Data Loader |

> ⚠️ **Journey Performance Trap:** Using **Journey Data** vs. **Contact Data** in Decision Splits is a classic architect error. **Journey Data** is an immutable snapshot captured at entry time; **Contact Data** queries live Data Extensions at the moment the contact hits the split. Always evaluate **Contact Data** for "Did customer already purchase or opt out since entering the journey?"

---

## 2. Transactional Messaging REST API vs. Journey Builder

For mission-critical, latency-sensitive messages (2FA codes, password resets, fraud alerts, payment receipts), **do not use Journey Builder**—Journey Builder optimizes for stateful multi-step orchestration rather than sub-5-second delivery.

| Requirement | Transactional Messaging API (`/messaging/v1/email/messages`) | Journey Builder |
| --- | --- | --- |
| **Delivery Latency (p95)** | **< 3–5 seconds** | 30 seconds to several minutes |
| **Event Telemetry** | Real-time **Event Notification Service (ENS)** webhooks (`Sent`, `NotSent`, `Bounced`) | Tracking extracts / Data Views (hourly) |
| **Suppression / Opt-Out** | Dedicated Transactional Send Classification | Commercial or Transactional |

### AMPscript Defensive Rendering Pattern

Malformed null data in a transactional or dynamic email causes **omitted sends (`Runtime Error`)** unless guarded in AMPscript:

```ampscript
%%[
VAR @firstName, @orderTotal, @safeName
SET @firstName = AttributeValue("FirstName")
SET @orderTotal = AttributeValue("OrderTotal")

IF EMPTY(@firstName) THEN
  SET @safeName = "Valued Customer"
ELSE
  SET @safeName = ProperCase(@firstName)
ENDIF

IF EMPTY(@orderTotal) THEN
  RaiseError("Missing OrderTotal for transactional receipt", true)
ENDIF
]%%
Hello %%=v(@safeName)=%%, your order total is $%%=FormatNumber(@orderTotal, "N2")=%%.
```

> 💡 **Principal Architect Rule:** Use `RaiseError(..., true)` (skip subscriber, continue job) strictly for corrupted individual rows—never omit the second parameter `true`, or a single bad contact row will abort the entire batch job for 500,000 subscribers!

---

## 3. Sender Authentication Package (SAP) & IP Warming Governance

Deliverability is infrastructure, not copywriting. Every Business Unit sending >100k emails/month requires a dedicated **Sender Authentication Package (SAP)** isolating brand domain reputation (`mail.brand.com`) and dedicated IPs.

### DNS & Authentication Baseline

| Control | Standard | Architectural Requirement |
| --- | --- | --- |
| **SPF & DKIM** | RFC 7208 / 6376 | 2048-bit DKIM signing delegated via SAP NS/CNAME records |
| **DMARC** | `p=reject` (post-rollout) | Enforce `rua`/`ruf` aggregate reporting to monitor spoofing across all subdomains |
| **Dedicated vs. Shared IP** | Volume threshold: **> 100k–250k emails/month** | Below 100k/mo, stay on Shared IP; dedicated IPs with low volume go "cold" and hit spam folders |
| **Commercial vs. Transactional IP Pool** | Physical IP separation | Never mix promotional blasts with password-reset/OTP IPs |

### 6-Week Enterprise IP Warming Schedule (Per Dedicated IP)

ISPs (Gmail, Microsoft/Outlook, Yahoo) throttle unknown IPs aggressively. Ramp volume strictly on **most-engaged subscribers first** (opened/clicked within 30 days):

| Week | Daily Volume Cap (Per IP) | Target Audience Segment |
| --- | --- | --- |
| **Week 1** | 5,000 → 15,000 / day | Hyper-engaged (0–15 day openers/clickers) |
| **Week 2** | 25,000 → 50,000 / day | Active engaged (0–30 day openers/clickers) |
| **Week 3** | 75,000 → 125,000 / day | 0–60 day engaged + new double opt-ins |
| **Week 4** | 150,000 → 250,000 / day | 0–90 day engaged |
| **Week 5–6** | 300,000 → 500,000+ / day | Full marketable base (excluding unengaged >180 days) |

> ⚠️ **Deliverability Rule:** Enforce an automated **Sunset Policy** in Automation Studio: suppress contacts with **0 opens and 0 clicks across 180 days** (accounting for Apple Mail Privacy Protection false-opens by weighting clicks & site visits). Continuing to email unengaged/spam-trap addresses destroys domain reputation across the entire enterprise.
