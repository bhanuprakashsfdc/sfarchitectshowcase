# 01 — B2B vs. D2C Core LWR & Composable Storefront Architecture

## 1. Commerce Platform Selection Matrix

Architects must explicitly separate **Salesforce B2B/D2C Commerce (on Core LWR)** from **Salesforce B2C Commerce (formerly Demandware — SFRA / PWA Kit)**.

| Dimension | B2B Commerce (LWR on Core) | D2C Commerce (LWR on Core) | B2C Commerce (PWA Kit / SFRA) |
| --- | --- | --- | --- |
| **Runtime** | Core Platform + Experience Cloud LWR | Core Platform + Experience Cloud LWR | Dedicated B2C SaaS Cloud + Managed Runtime (Node/React) |
| **Buyer Identity** | `Account` + `Contact` + `BuyerAccount` + `User` | `PersonAccount` + Guest + Buyer Group | B2C Customer List (SCAPI / SLAS) |
| **Pricing & Catalog** | `BuyerGroup` → `Pricebook2` + `CommerceEntitlementPolicy` | Storefront Price Books + Guest Catalog | Native B2C Catalogs, Price Books & OCAPI/SCAPI |
| **Core Fit** | Contract pricing, Account hierarchies, PO checkout, Quick Order, Reorder | Mid-market D2C brands already standardized on Sales/Service/Data Cloud | High-velocity global retail (10,000+ orders/hr, flash drops) |
| **CRM Alignment** | Zero-ETL native `Order`, `Account`, `Case`, `Asset` | Zero-ETL native `PersonAccount`, `Order`, `Case` | Requires **B2C-CRM-Sync** or Data Cloud + MuleSoft |

> 💡 **Principal Architect Rule:** Choose **B2B Commerce on LWR** whenever buyers negotiate contract pricing, purchase on Purchase Orders (`Net-30/60`), share corporate buyer teams (`AccountTeam`/`BuyerGroup`), or expect seamless Sales Rep "Login-As" assisted ordering (`Order on Behalf Of`).

---

## 2. Core B2B / D2C Data Model & Catalog Entitlements

```
WebStore (Storefront Config, Default Currency, Languages)
   ├── WebStoreCatalog ──► ProductCatalog ──► ProductCategory ──► Product2 (Parent/Variation)
   ├── WebStoreBuyerGroup ──► BuyerGroup
   │      ├── BuyerGroupMember (AccountId / PersonAccountId)
   │      ├── BuyerGroupPricebook (Pricebook2 + Priority)
   │      └── CommerceEntitlementBuyerGroup ──► CommerceEntitlementPolicy ──► Product2
   └── CommerceSearchIndex (Full & Incremental Catalog Search Snapshots)
```

### Critical Catalog & Search Design Rules

1. **Variation Products (`ProductAttribute`):** Model apparel/hardware variants (Size, Color, Voltage) using **Variation Parent + Variation Child** products rather than flat SKUs. Store up to **~50–100 variations per parent** for optimal PDP selector performance.
2. **Entitlement Policies vs. Sharing Rules:** Do **not** use Apex Sharing Rules on `Product2` to hide SKUs by customer tier. Catalog visibility is strictly enforced by **Commerce Entitlement Policies** compiled into the **Commerce Search Index**.
3. **Search Index Limits & Rebuild Strategy:** Incremental index updates cover catalog deltas quickly, whereas adding new searchable attributes or restructuring Entitlement Policies requires a **Full Search Index Rebuild**—schedule full rebuilds off-peak to avoid stale PDP facets.

> ⚠️ **Anti-Pattern Warning:** Allowing B2B Guest Users to browse contract-only Price Books or proprietary part numbers without **Guest Buyer Profile** isolation leaks sensitive negotiated pricing to competitors. Always bind Guest sessions to a dedicated **Public/Guest Buyer Group** with List-only Price Books.

---

## 3. LWR Storefront Customizations & Commerce Wire Adapters

Custom LWR components on Core Commerce should consume `@salesforce/commerce/*` wire adapters (`commerce/cartApi`, `commerce/productApi`, `commerce/checkoutApi`) instead of writing custom SOQL Apex controllers, preserving **CDN edge caching** and Salesforce's Commerce API caching layer.

```javascript
// Standard LWR Commerce Wire Adapter usage (keeps storefront fast & cache-friendly)
import { LightningElement, api, wire } from 'lwc';
import { getProduct } from 'commerce/productApi';
import { addItemToCart } from 'commerce/cartApi';

export default class QuickReorderTile extends LightningElement {
  @api productId;
  @wire(getProduct, { productId: '$productId' })
  product;

  async handleQuickAdd() {
    if (!this.product?.data) return;
    await addItemToCart(this.product.data.id, 1);
  }
}
```
