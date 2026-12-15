# 04 — Zero-Copy Federation, Multi-Org & Credit Governance

## 1. Zero-Copy Architecture (Bi-Directional Lakehouse Federation)

Traditional ETL pipelines duplicate petabytes of customer, transaction, and telemetry data between cloud warehouses and CRM, creating stale snapshots, high storage bills, and sync fragility. **Data Cloud Zero-Copy** eliminates physical replication using open table metadata (**Apache Iceberg / Delta Sharing**).

| Direction | Supported Platforms | Mechanism |
| --- | --- | --- |
| **Inbound Zero-Copy (Bring Your Own Lake)** | **Snowflake, Google BigQuery, Databricks, Amazon Redshift** | Data Cloud mounts external Iceberg/Delta tables as **External DLOs** queried on demand |
| **Outbound Zero-Copy (Data Share)** | **Snowflake, Databricks, BigQuery** | Data Cloud exposes `UnifiedIndividual`, `CalculatedInsights`, and Engagement DMOs as virtual shares with zero ETL |

### Zero-Copy vs. Physical Ingestion Decision Table

| Workload | Use Physical Ingestion | Use Zero-Copy Federation |
| --- | --- | --- |
| **Data Volume & Frequency** | Core CRM, SFMC, real-time Web SDK (<100M active profile rows) | Multi-billion-row order history, clickstreams, IoT logs already in Snowflake/Databricks |
| **Query Pattern** | Sub-100ms **Data Graphs** & **Streaming Insights** | Batch **Calculated Insights**, **Segments**, and **BI/ML training** |
| **Latency & Cost Control** |Predictable Data Cloud storage + IR compute | Must watch **query-time compute** in both Data Cloud and external warehouse (Snowflake virtual warehouse spin-ups) |

> ⚠️ **Performance & Cost Trap:** Building a **Real-Time Data Graph** or **high-frequency Segment** directly on top of a massive un-partitioned **Zero-Copy External DLO** triggers repeated cross-cloud Iceberg scans—spiking both **Data Cloud credits** and **Snowflake warehouse compute bills**. Materialize high-frequency lookup subsets via scheduled Data Transforms or cache warm attributes in Data Cloud.

---

## 2. Multi-Org Architecture & Data Cloud One

Global enterprises with multiple Core Salesforce orgs (e.g., NA Org, EMEA Org, APAC Org) face two topology choices:

1. **Hub Data Cloud Org + Companion Orgs (`Data Cloud One`):** One central enterprise org hosts Data Cloud, Identity Resolution, and global Data Graphs; secondary **Companion Orgs** connect seamlessly via **Data Cloud One** to view Unified Profiles, invoke Prompt Builder grounded on central Data Graphs, and trigger Data Actions without duplicating Data Cloud licenses.
2. **Regional Standalone Data Cloud Instances:** Required **only** when strict sovereign **Data Residency** laws (e.g., China PIPL, sovereign banking mandates) forbid cross-border processing even inside isolated Data Spaces.

---

## 3. Data Cloud Credit Governance (FinOps Playbook)

Data Cloud bills on **Data Services Credits** across Data Pipelines (ingestion/transforms), Identity Resolution, Calculated Insights, Segmentation, Zero-Copy queries, and Data Cloud Vector Search.

### Top 6 Credit Optimization Controls

| Optimization Lever | Impact | Implementation Detail |
| --- | --- | --- |
| **1. Incremental Everything** | Cuts pipeline credits 60–85% | Never schedule `Full Refresh` on large S3/CRM streams or Batch Data Transforms; use `Upsert` + watermark columns |
| **2. Filter Before Ingestion** | Cuts storage & IR credits | Filter out bot traffic, test users, and closed >5-year historical records at source or via Data Space Filters |
| **3. Right-Size IR Cadence** | Cuts IR compute 50%+ | Run Identity Resolution **Daily** (not hourly) unless real-time anonymous-to-known stitching is required |
| **4. Right-Size Segment Schedules** | Prevents wasted Spark runs | Run marketing segments aligned to campaign cadence (daily/weekly), not every 1 hour |
| **5. Vector Search Index Scope** | Controls RAG embedding cost | Index only `Published` Knowledge Articles (`Language = 'en_US'`) and curated PDF chunks—never raw HTML boilerplate |
| **6. Credit Usage Alerts** | Prevents billing surprises | Configure Digital Wallet threshold alerts at **50% / 75% / 90%** of monthly credit burn rate |

```json
{
  "dataCloudFinOpsPolicy": {
    "ingestionDefaultMode": "IncrementalUpsert",
    "identityResolutionSchedule": "Daily_0200_UTC",
    "maxDataGraphChildRows": 20,
    "zeroCopyWarehouse": {
      "autoSuspendSeconds": 60,
      "partitionKeys": ["event_date", "region_code"]
    },
    "digitalWalletAlertThresholdsPct": [50, 75, 90]
  }
}
```

> 💡 **Principal Architect Rule:** Treat Data Cloud **Digital Wallet** telemetry as an architecture KPI from Sprint 1. Run a 2-week **Representative Volume Soak Test** in a sandbox with production-proportioned data before turning on hourly Calculated Insights or Continuous Identity Resolution.
