# Commerce Cloud — B2B, D2C & Order Management Architecture Workbook

> Principal/Technical Architect blueprint for Salesforce Commerce Cloud: B2B & D2C LWR Storefront runtime architecture, Cart & Async Checkout orchestration, Salesforce Order Management (OMS) fulfillment, Omnichannel Inventory (OCI), Promotions, and flash-sale CDN performance.

---

## Architectural Premise

Salesforce Commerce architecture splits across **Core-Native Commerce (B2B Commerce & D2C Commerce on LWR)** and **B2C Commerce (Demandware/SFRA/Composable Storefront)**—and enterprise storefronts live or die by checkout latency, inventory accuracy, and post-order ERP orchestration:

1. **Core Commerce on LWR:** Built natively on Salesforce Core (`WebStore`, `Product2`, `BuyerGroup`, `WebCart`), sharing CRM accounts, entitlements, and Experience Cloud LWR—ideal when B2B account hierarchies, negotiated Price Books, and Service Cloud self-service share one Customer 360.
2. **Async Checkout & External Extensions:** Pricing, tax (Avalara/Vertex), shipping, and payment authorization run through **Salesforce Commerce Extension Points** (`CommerceCartCalculator`, `CommerceTaxExtension`, `CommerceShippingExtension`, `CommercePayments`) backed by **Named Credentials** and **CartAsyncOperation**.
3. **OMS + Omnichannel Inventory (OCI) Spine:** Never manage high-concurrency warehouse SKU reservation directly in Core `Product2` fields. Decouple inventory reservation into **OCI** (`LocationGroup`, `SafetyStock`) and post-purchase split shipments/returns into **Order Management (`OrderSummary`)**.

> 💡 **Principal Architect Rule:** For **B2B Commerce**, design **Buyer Groups** and **Entitlement Policies** around Account segments (e.g., Gold Distributors vs. Direct OEM) rather than per-account Price Books. Maintaining 5,000 individual Price Books causes search index rebuild bottlenecks and CPQ/Commerce sync drift.

> ⚠️ **Flash-Sale Warning:** Synchronous callouts to external ERP inventory systems on every Product Detail Page (PDP) view or Add-to-Cart action will collapse under peak traffic and exhaust Apex concurrent long-running callout limits (10 concurrent >5s callouts). Cache availability in **OCI** + **CDN/Edge** and reserve strictly at Checkout.

---

## Workbook Chapters

| Chapter | File | Focus Areas |
| --- | --- | --- |
| **01** | [01-b2b-vs-d2c-lwr-storefronts.md](./01-b2b-vs-d2c-lwr-storefronts.md) | B2B vs D2C Core LWR vs B2C Composable (SFRA/PWA Kit), `WebStore` & `BuyerGroup` data model, Search Indexing & SEO |
| **02** | [02-cart-checkout-and-oms-integration.md](./02-cart-checkout-and-oms-integration.md) | `WebCart` lifecycle, Checkout Flow & Extension Providers (`CartExtension`), PCI-compliant Payments, OMS `OrderSummary` & Fulfillment |
| **03** | [03-inventory-promotions-and-performance.md](./03-inventory-promotions-and-performance.md) | Omnichannel Inventory (OCI) reservations, Promotions stacking & coupon limits, CDN caching, Load Testing & Flash-Sale resilience |

---

## Target Commerce Scale Profile

| Dimension | Enterprise Target |
| --- | --- |
| **Catalog & SKUs** | 250,000 active SKUs across 12 regional catalogs & 8 currencies |
| **Peak Throughput** | 120 orders/minute sustained; 800 Add-to-Cart/sec during seasonal peaks |
| **Checkout Latency (p95)** | `< 2.5 seconds` end-to-end (Tax + Shipping + Inventory + Payment Auth) |
| **B2B Complexity** | Parent/Child national accounts, 500-line CSV Quick Order, Net-60 PO & Credit Limit check |
