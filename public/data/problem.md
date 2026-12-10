# Data Cloud — Customer 360, Identity Resolution & Zero-Copy Architecture Workbook

> Principal/Technical Architect blueprint for Salesforce Data Cloud: Ingestion streams (DLOs), canonical Data Model Objects (DMOs) & Data Spaces, Deterministic/Probabilistic Identity Resolution, real-time Data Graphs, Calculated & Streaming Insights, Activations, Zero-Copy Lake Federation, and Credit Governance.

---

## Architectural Premise

Salesforce Data Cloud is **not** a relational transactional database like Core CRM—it is a hyperscale **Lakehouse + Identity + Activation engine** built on Apache Iceberg/Parquet storage and distributed compute, billed on **consumption credits**:

1. **Lakehouse First, Schema via Canonical DMOs:** Raw ingested schemas (**Data Lake Objects / DLOs**) map into Salesforce's standardized **Customer 360 Data Model (DMOs)** (`Individual`, `ContactPointEmail`, `SalesOrder`, `EngagementSignal`) without forcing destructive ETL into Core CRM custom objects.
2. **Identity Resolution Creates the Unified Golden Record:** Match & Reconciliation rules link disparate CRM, Marketing, Commerce, and POS records into **`Unified Individual`** (`ssot__UnifiedIndividual__dlm`)—and **Data Graphs** pre-join those Unified profiles into sub-100ms JSON payloads for **Agentforce** and personalization.
3. **Consumption Credit Economics:** Poorly scoped streaming transforms, hourly full-table refreshes, overly broad Identity Resolution fuzzy rules, and chatty Zero-Copy queries rapidly burn millions of Data Cloud credits unless governed tightly.

> 💡 **Principal Architect Rule:** Never ingest raw 5-billion-row clickstream or IoT sensor streams directly into Data Cloud unless actively needed for real-time segmentation or Streaming Insights. Filter, aggregate, and deduplicate upstream in your Cloud Data Warehouse (Snowflake / BigQuery / Databricks) and expose curated gold tables via **Zero-Copy Data Federation**.

> ⚠️ **Cardinality Warning:** Including broad fuzzy match rules without blocking keys (e.g., matching on `LastName` alone or common corporate domains like `gmail.com` / shared family emails) causes **"Mega-Cluster" false merges** where thousands of unrelated individuals collapse into a single `UnifiedIndividual`—breaking GDPR isolation and Agentforce grounding.

---

## Workbook Chapters

| Chapter | File | Focus Areas |
| --- | --- | --- |
| **01** | [01-ingestion-dlo-dmo-and-data-spaces.md](./01-ingestion-dlo-dmo-and-data-spaces.md) | Connectors (CRM, SFMC, S3, Kafka, Web SDK), Data Streams, DLO → DMO mapping, Batch vs Streaming Transforms, Data Spaces |
| **02** | [02-identity-resolution-and-data-graphs.md](./02-identity-resolution-and-data-graphs.md) | Rulesets (Exact, Normalized, Fuzzy), Reconciliation Rules, `UnifiedIndividual` link tables, Data Graphs for `<100ms` Agentforce grounding |
| **03** | [03-calculated-streaming-insights-and-activation.md](./03-calculated-streaming-insights-and-activation.md) | Calculated Insights (SQL/Spark) vs Streaming Insights (sliding windows), Segmentation, Data Actions, Platform Events & SFMC Activations |
| **04** | [04-zero-copy-federation-and-credit-governance.md](./04-zero-copy-federation-and-credit-governance.md) | Zero-Copy Data Sharing (Snowflake, Databricks, BigQuery, Redshift), Data Cloud One multi-org, Credit optimization & FinOps guardrails |

---

## Target Enterprise Data Cloud Profile

| Dimension | Benchmark Target |
| --- | --- |
| **Total Unified Profiles** | 35M `UnifiedIndividual` profiles across 4 source systems |
| **Monthly Engagement Events** | 400M Web/App SDK + Email + POS events |
| **Data Spaces** | `Default` (Global Governance) + `NA_Retail`, `EMEA_GDPR`, `Commercial_B2B` |
| **Real-Time Grounding SLA** | `< 120ms` p95 Data Graph read for Agentforce & Service Console |
