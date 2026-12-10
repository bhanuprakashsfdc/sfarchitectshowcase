# 03 — Omnichannel Inventory, Promotions & Flash-Sale Performance

## 1. Omnichannel Inventory (OCI) Architecture

Managing real-time stock across e-commerce, B2B portals, retail stores, and 3PL warehouses inside standard `Product2` custom fields fails immediately under concurrent checkout locks. **Salesforce Omnichannel Inventory (OCI)** solves this using an externalized high-throughput microservice.

```
ERP / WMS Stock Feeds ──► OCI Import API (Location / LocationGroup JSON)
                                 │
       ┌─────────────────────────┼─────────────────────────┐
       ▼                         ▼                         ▼
 PDP / Cart View          Checkout Flow             OMS Routing Flow
 (Future / OnHand)     (Temporary Reservation)   (Fulfillment Allocation)
```

### Key OCI Architectural Concepts

| Concept | Definition & Design Rule |
| --- | --- |
| **Location & LocationGroup** | Model each warehouse/store as a `Location`; group fulfillable nodes (e.g., `US_East_Web_Pool`) into a `LocationGroup` for fast single-call ATP (Available-To-Purchase) queries |
| **Safety Stock** | Buffer subtracted from `OnHand` to calculate `AvailableToOrder` (ATO)—prevents overselling during inventory feed lag |
| **Reservation TTL** | Reserve inventory during Checkout (`CreateReservation` with `expirationSeconds = 900`), then convert to **Fulfillment Transfer** in OMS; auto-expires abandoned checkouts |
| **Multi-Node Allocation** | OMS Routing evaluates `Distance`, `Min Splits`, and `Priority` to pick optimal `Location` without exposing warehouse topology to storefront |

> 💡 **Principal Architect Rule:** Query **LocationGroup ATP** on Category/PDP pages (cached 30–120s at CDN/Storefront layer) and enforce **strict per-SKU Reservation** only at the Checkout confirmation boundary to avoid phantom reservation exhaustion by bots.

---

## 2. Promotions Engine & Stacking Governance

Core Commerce supports **Tiered, Buy-X-Get-Y, Cart-Level, Shipping, and Coupon-Driven Promotions** (`Promotion`, `PromotionSegment`, `Coupon`).

### Promotion Design Limits & Guardrails

| Guardrail | Architectural Guidance |
| --- | --- |
| **Active Promotions per Store** | Keep active evaluated promotions **< 50 per Buyer Group**; evaluating hundreds of overlapping qualifiers inflates Cart calculation CPU |
| **Priority & Exclusivity** | Define explicit `Priority` numbers and `IsAutomatic` vs `Coupon` rules (`Class`: `Stackable` vs `Exclusive`) to prevent unintended "double-dipping" (e.g., VIP 20% + Flash 30%) |
| **High-Volume Personalized Coupons** | Generate unique single-use coupon codes asynchronously in batches via Commerce Promotions API—never expose sequential predictable codes (`SAVE10-001`, `SAVE10-002`) |

### Sample OCI Bulk Inventory Availability Request

```json
{
  "locationGroupIdentifiers": ["NA_ECOM_GROUP"],
  "stockKeepingUnits": ["SKU-PRO-1001", "SKU-ACC-2040"],
  "useCache": true
}
```

---

## 3. High-Concurrency Performance & Flash-Sale Resilience

To sustain **800+ Add-to-Cart/sec** or B2B **500-line CSV bulk orders** without hitting Salesforce governor limits:

1. **CDN & Edge Caching (Akamai / Cloudflare / Salesforce CDN):** Cache unauthenticated guest catalog/PDP HTML, CMS images, and `commerce/productApi` responses aggressively (`Cache-Control: public, max-age=300`) using **Surrogate Keys** for targeted cache invalidation on price drops.
2. **Async Cart Processing for B2B Bulk Orders:** For CSV Quick Orders exceeding **50–100 lines**, chunk into batches of **50 `CartItem`s** via asynchronous Queueable or LWC sequential batching—adding 500 items in a single synchronous Apex transaction hits CPU timeout (`10,000 ms`) during pricing/promotion calculation.
3. **Bot & Inventory-Hoarding Mitigation:** Enforce Cloudflare/WAF rate limiting + CAPTCHA/Turnstile on Guest `AddToCart` and `Coupon` redemption endpoints during limited-edition drops.
4. **Load Testing Before Launch:** Simulate realistic **authenticated + guest mixed traffic** (Browse 75%, Search 15%, Add-to-Cart 7%, Checkout 3%) in a **Full Copy Sandbox** with realistic `BuyerGroup` & `Promotion` volumes before Go-Live.

> ⚠️ **Governor Limit Warning:** Never write **Record-Triggered Flows** or synchronous triggers on `CartItem` that query parent `Account` or run cross-object DML. `CartItem` fires on every quantity change and checkout recalculation—keep `CartItem` triggers virtually empty and put business logic inside `CartExtension.CartCalculate`.
