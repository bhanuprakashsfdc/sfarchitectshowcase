# 01 — Ingestion, DLO-to-DMO Modeling & Data Spaces

## 1. Ingestion Topology & Data Stream Patterns

Data Cloud ingests both **Profile** (slowly changing dimensions), **Engagement** (immutable timestamped events), and **Other** (reference catalogs/stores) datasets into **Data Lake Objects (DLOs)**.

```
Sources: [Core CRM] [SFMC] [Web/Mobile SDK] [S3/GCS] [Ingestion API / Kafka]
             │
             ▼ (Data Streams: Full Refresh | Upsert | Streaming)
       Data Lake Objects (DLOs) + Formula Fields / Streaming Data Transforms
             │
             ▼ (Semantic Mapping)
       Data Model Objects (DMOs) ──► Segregated via Data Spaces
```

### Connector & Refresh Strategy Matrix

| Source Type | Refresh Mode | Latency | Architect Guidance |
| --- | --- | --- | --- |
| **Salesforce CRM Connector** | CDC Incremental + Periodic Sync | ~10–15 min | Use Data Space filters to exclude sandbox/test records; avoid syncing unused history objects |
| **Web / Mobile Engagement SDK** | Real-Time Streaming | Seconds | Enforce strict `EventType` schema; map to `WebsiteEngagement` / `ProductBrowseEngagement` DMOs |
| **Ingestion API (REST / Bulk)** | Streaming (`/events`) or Micro-batch (`/jobs`) | Seconds–Minutes | Ideal for MuleSoft / Kafka event bridges; requires explicit **YAML OpenAPI schema** upload |
| **AWS S3 / Azure Blob / GCS** | Incremental (`Upsert` by `LastModifiedDate` + Primary Key) | 15 min – Daily | **Never** run daily `Full Refresh` on >10M row S3 drops—use incremental delta files to control credit burn |

> 💡 **Principal Architect Rule:** Always assign an immutable **`Data Source`** and **`Data Source Object`** naming convention per upstream system (`SFDC_NA`, `ERP_SAP`, `WEB_PROD`) and define **Primary Key** + **Event Time Field** carefully—missing or mutable primary keys cause silent DLO duplicate rows that corrupt downstream LTV sums.

---

## 2. Canonical DMO Mapping & Data Transforms

Data Cloud standardizes profiles around the **Party** model (`Individual` + `ContactPointEmail` + `ContactPointPhone` + `ContactPointAddress` + `PartyIdentification`).

### Batch vs. Streaming Data Transforms

| Feature | Streaming Data Transform | Batch Data Transform (Spark SQL) |
| --- | --- | --- |
| **Execution** | Row-by-row continuously on ingestion | Scheduled full or incremental table joins |
| **Capabilities** | `SELECT`, `WHERE`, `CASE`, JSON flattening, string normalization | Multi-DLO `JOIN`, `UNION`, window functions, deduplication |
| **Use Case** | Normalizing incoming Kafka/Ingestion API JSON payloads into flat DLOs | Merging 3 legacy ERP customer tables into 1 clean Customer DLO before DMO mapping |
| **Cost Profile** | Low per-event cost when stateless | Higher compute credits—enable **Incremental Refresh** whenever possible |

### Sample OpenAPI Ingestion API Schema (YAML)

```yaml
openapi: 3.0.3
components:
  schemas:
    OrderCompletedEvent:
      type: object
      required: [eventId, customerId, eventTime, orderTotal, currency]
      properties:
        eventId:
          type: string
        customerId:
          type: string
        eventTime:
          type: string
          format: date-time
        orderTotal:
          type: number
        currency:
          type: string
```

---

## 3. Data Spaces Governance & Isolation

**Data Spaces** provide logical multi-brand, regional, and compliance segmentation inside a single Data Cloud instance without buying separate Data Cloud orgs.

| Pattern | How It Works | Example Use Case |
| --- | --- | --- |
| **Regional Privacy Isolation** | Filter CRM/S3 DLOs at the Data Space boundary (`Country IN ('DE','FR','UK')`) | Keep `EMEA_GDPR` profiles isolated from `NA_Retail` marketing teams |
| **Independent Identity Rulesets** | Each Data Space runs its own Identity Resolution, Segments, and Calculated Insights | Ensure B2B Commercial accounts never merge into B2C Retail households |
| **Permission Set Scoping** | Users/Agents only see DMOs, Segments, and Data Graphs inside assigned Data Spaces | Enforces least-privilege access for regional analysts and Agentforce agents |

> ⚠️ **Design Constraint:** A single DMO can be shared across Data Spaces via **Data Space Filters**, but **Unified Individuals (`UnifiedIndividual`) are scoped per Data Space**. Plan your Data Space boundaries early—splitting a global Data Space later requires rebuilding downstream Segments, Calculated Insights, and Activations.
