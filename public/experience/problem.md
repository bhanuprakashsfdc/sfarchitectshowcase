# Experience Cloud — Development & Architecture Workbook

> End-to-end technical guide to Experience Cloud architecture: LWR vs Aura runtimes, external user licensing and role constraints, Sharing Sets vs Share Groups, guest user hardening, self-registration & SSO, SEO, performance caching, and real-world architecture scenarios.

---

## Architectural Premise

Experience Cloud runs on the core Salesforce platform with external identities attached — and that single difference reshapes almost every technical decision:

1. **Roleless external licences:** High-volume `Customer Community` users have **no role**, meaning role hierarchies and owner-based sharing rules do not apply; access relies on **Sharing Sets** and **Share Groups**.
2. **Unauthenticated public surface:** `Guest User` sessions represent anonymous internet traffic; anything reachable by a guest profile or public `@AuraEnabled` method without server-side checks is exposed publicly.
3. **Shared org boundary:** External users live inside the same org as internal users, making misconfigured OWD or `without sharing` Apex a direct external data-leakage risk.

---

## Workbook Chapters

| Chapter | File | Focus Areas |
| --- | --- | --- |
| **01** | [01-fundamentals-licensing-and-site-setup.md](./01-fundamentals-licensing-and-site-setup.md) | LWR vs Aura runtime trade-offs, licence matrix (`Customer Community`, `Plus`, `Partner`, `External Identity`, `Guest`), Account/Contact/User model, LWC `targetConfigs`, Theme Layouts, `--dxp-*` branding, CMS |
| **02** | [02-security-sharing-and-identity.md](./02-security-sharing-and-identity.md) | External OWD (`Private` posture), Sharing Sets & Share Groups, Guest User security hardening, self-registration Apex patterns, SSO (`Auth.SamlJitHandler`), login flows, MFA & session policies |
| **03** | [03-navigation-routing-and-personalization.md](./03-navigation-routing-and-personalization.md) | `NavigationMixin` in communities, URL parameters, custom domains, sitemaps & LWR SSR for SEO, Audiences & targeting, multi-language translation, search |
| **04** | [04-performance-deployment-and-scenarios.md](./04-performance-deployment-and-scenarios.md) | Guest page & CDN caching, `@AuraEnabled(cacheable=true)` + `WITH USER_MODE`, `ExperienceBundle` deployment matrix, Apex `runAs` guest testing, common pitfalls & 4-tier architecture scenarios |
