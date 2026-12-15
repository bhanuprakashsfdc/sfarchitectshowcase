# 02 — Cart, Checkout Extensions & OMS Integration

## 1. WebCart Lifecycle & Commerce Extension Points (`CartExtension`)

Salesforce Core Commerce executes checkout through a stateful **`WebCart`** (`Active` → `Checkout` → `PendingDelete` / `Closed`) paired with **Checkout Flow** and **Salesforce Commerce Extension Providers** (`CartExtension` namespace in Apex).

```
Add to Cart ──► WebCart (CartItem, CartDeliveryGroup)
                   │
                   ▼ (CartExtension.CartCalculateExecutor)
       Pricing / Promotions / Inventory / Tax / Shipping Extensions
                   │
                   ▼ (Checkout Flow + CartCheckoutSession)
       Payment Authorization (CommercePayments.PaymentGatewayAdapter)
                   │
                   ▼ (Order Activation)
       Order + OrderItem ──► OrderSummary (Salesforce OMS) ──► ERP / WMS
```

### Cart Extension Architecture (`CartExtension.CartCalculate`)

Instead of legacy synchronous Integration Classes (`sfdc_checkout.*`), modern Core Commerce uses **`CartExtension.CartCalculate`** orchestrating modular calculators:
- `CartExtension.PricingCalculator` (override for ERP real-time contract pricing)
- `CartExtension.PromotionsCalculator`
- `CartExtension.InventoryCalculator` (connects to **OCI** or external ERP)
- `CartExtension.ShippingCalculator` (FedEx / UPS / LTL freight rate API)
- `CartExtension.TaxCalculator` (Avalara / Vertex / OneSource)

> 💡 **Principal Architect Rule:** Run external ERP pricing, tax, and freight rate calls **only during Checkout or explicit "Calculate Cart" transitions**—not on every `+1` quantity click on the Product List Page. Debounce cart updates and return cached/tier pricing during browsing to cut checkout latency and external API costs by 70%+.

### Production Apex: Custom Tax Extension (`CartExtension.TaxCartCalculator`)

```apex
public with sharing class ExternalTaxCalculatorExtension extends CartExtension.TaxCartCalculator {
    public override void calculate(CartExtension.TaxCalculatorRequest request) {
        CartExtension.Cart cart = request.getCart();
        CartExtension.CartDeliveryGroupList deliveryGroups = cart.getCartDeliveryGroups();

        if (deliveryGroups.isEmpty()) return;

        // Build compact tax payload for Named Credential callout to Tax Engine (Avalara/Vertex)
        List<Map<String, Object>> linePayloads = new List<Map<String, Object>>();
        Iterator<CartExtension.CartItem> itemIt = cart.getCartItems().iterator();
        while (itemIt.hasNext()) {
            CartExtension.CartItem item = itemIt.next();
            if (item.getType() == CartExtension.SalesItemTypeEnum.PRODUCT) {
                linePayloads.add(new Map<String, Object>{
                    'cartItemId' => item.getId(),
                    'sku' => item.getSku(),
                    'amount' => item.getTotalPriceAfterAllAdjustments()
                });
            }
        }

        // Call external tax engine via Named Credential (callout:TaxEngine_API)
        // Populate CartTax records via cartItem.getCartTaxes().add(...)
        // On timeout/failure, append CartValidationOutput with level ERROR to halt checkout safely
    }
}
```

---

## 2. PCI-Compliant Payment Architecture & Async Checkout

1. **Zero Cardholder Data on Salesforce:** Use **Commerce Payments** (`PaymentGatewayAdapter`) with **tokenized client-side SDKs** (Stripe Elements, Adyen Drop-in, CyberSource Microform). Raw PAN/CVV must never touch Apex, `WebCart`, or Debug Logs.
2. **Authorize at Checkout, Capture at Shipment:** For physical goods, perform **Auth-Only** during checkout and trigger **Capture** asynchronously inside **Salesforce Order Management (OMS)** when the warehouse confirms shipment (`FulfillmentOrder.Status = 'Fulfilled'`), avoiding regulatory settlement violations and refund fees on backordered splits.
3. **B2B Purchase Order & Credit Limit Gate:** For Net-30/60 PO orders, validate `Account.Available_Credit__c` via real-time ERP check (with circuit-breaker fallback to cached CRM credit balance) inside Checkout Flow before activating the `Order`.

> ⚠️ **Security & Compliance Warning:** Never log HTTP request/response bodies containing payment tokens, billing addresses, or API secrets inside custom `Integration_Log__c` objects or `System.debug()`. Mask sensitive fields and rely on **Named Credentials (External Credentials + OAuth 2.0 / mTLS)**.

---

## 3. Salesforce Order Management (OMS) Post-Order Spine

Once Checkout activates an `Order`, **OMS** generates an **`OrderSummary`** (immutable financial ledger view) and orchestrates:

| OMS Object / Concept | Purpose |
| --- | --- |
| **`OrderSummary`** | Master post-order record decoupling storefront checkout from warehouse fulfillment |
| **`OrderDeliveryGroupSummary`** | Supports **split shipments** across multiple warehouses or ship-to addresses |
| **`FulfillmentOrder`** | Work package sent to WMS/3PL/Store for Pick-Pack-Ship or **BOPIS** (Buy Online Pick Up In Store) |
| **`ReturnOrder` & `CreditMemo`** | Self-service RMA returns, restocking fee calculation, and partial payment refunds |
| **`OrderPaymentSummary`** | Tracks multi-tender states (`Authorized`, `Captured`, `Refunded`) per fulfillment |
