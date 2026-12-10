# 03 — Field Service Scheduling, Optimization & Offline Architecture

## 1. Field Service Core Data Model & Territory Design

Salesforce Field Service (SFS) extends Service Cloud (`Case` / `Asset`) into physical dispatch using a strict relational chain:

```
ServiceTerritory (Region + OperatingHours + ParentTerritory)
   ├── ServiceTerritoryMember (ServiceResource + TerritoryType: Primary | Secondary | Relocation)
   └── WorkOrder / WorkOrderLineItem
          └── ServiceAppointment (EarliestStartTime, DueDate, Duration, Latitude/Longitude)
                 └── AssignedResource (Links ServiceAppointment <-> ServiceResource)
```

### Territory & Resource Design Rules

| Entity | Architect Design Rule |
| --- | --- |
| `ServiceTerritory` | Keep each leaf territory under **50–100 technicians** and **< 1,500 appointments/day** to ensure fast optimization convergence |
| `ServiceTerritoryMember` | Use `Primary` for home base and `Secondary` for overflow zones; avoid overlapping 10+ territories per tech |
| `OperatingHours` & `TimeSlot` | Define explicit shift boundaries and `Designated Work` slots (e.g., VIP-only morning windows) |
| `WorkType` | Standardize `EstimatedDuration`, `DurationType`, and required `SkillRequirement` templates |

---

## 2. Enhanced Scheduling & Optimization (ESO) Engine

**Enhanced Scheduling and Optimization (ESO)** replaces the legacy SFS optimization runtime with an elastic cloud microservice that evaluates **Work Rules** (hard constraints) and **Service Objectives** (weighted soft scoring).

### Work Rules vs. Service Objectives Matrix

| Layer | Examples | Behavior |
| --- | --- | --- |
| **Work Rules (Hard Filters)** | `Match Skills`, `Match Territory`, `Working Territories`, `Maximum Travel From Home`, `Required Crew Size` | A candidate resource failing **any** Work Rule is strictly excluded |
| **Service Objectives (0–100 Weighted Score)** | `Minimize Travel` (40%), `ASAP` (30%), `Preferred Resource` (20%), `Skill Level` (10%) | Ranks surviving candidates; total weights should reflect business KPIs (cost vs. SLA speed) |

### Scheduling Optimization Tier Selection

| Optimization Job | Scope | Cadence |
| --- | --- | --- |
| **Global Optimization** | Multi-day horizon across territories | Nightly batch (off-hours) |
| **In-Day Optimization** | Today + next 24h (`Pin` locked/dispatched jobs) | Every 30–60 min or triggered on cancellation |
| **Appointment Booking / Get Candidates** | Interactive slot selection in Experience Cloud / Dispatcher Console | Real-time synchronous API call |
| **Resource Schedule Optimization (RSO)** | Single technician's day after emergency delay | Event-driven via Platform Event / Flow |

> 💡 **Principal Architect Rule:** Always configure a **Pinned Status** (e.g., `Dispatched`, `In Progress`) in Optimization Settings so In-Day Optimization never rips an appointment away from a technician who is already driving to the customer's site.

> ⚠️ **Limit Warning:** Calling `FSL.ScheduleService.schedule()` inside a bulk loop triggers synchronous Apex CPU and callout limits. Always dispatch bulk scheduling requests asynchronously via **Apex `Queueable`** or **Scheduled Optimization Jobs**.

---

## 3. Mobile Offline Architecture & Briefcase Builder

Field technicians frequently work in sub-basements, rural telecom towers, or shielded manufacturing plants with zero cellular signal.

### Offline Priming & LWC Design Rules

1. **Briefcase Builder:** Define explicit priming rules (e.g., `ServiceAppointment` where `SchedStartTime = NEXT_N_DAYS:3`, linked `WorkOrder`, `Asset`, and last 5 `WorkOrder` history records) rather than syncing all org records. Keep total primed records **< 5,000 per technician** for fast cold-start sync.
2. **Offline-Capable LWCs:** Build custom technician flows using **Lightning Web Components for Field Service Mobile** backed exclusively by **Lightning Data Service (`getRecord`, `updateRecord`)** and **GraphQL Wire Adapter** (`@salesforce/wire-adapters/graphql`).
3. **Avoid Imperative Apex Offline:** Imperative `@AuraEnabled` Apex calls **fail offline**. Store local edits in the LDS draft queue so the Field Service Mobile App replays mutations automatically upon reconnect.

```javascript
// Offline-safe LWC GraphQL query pattern for Field Service Mobile
import { LightningElement, api, wire } from 'lwc';
import { gql, graphql } from 'lightning/uiGraphQLApi';

export default class AssetChecklistOffline extends LightningElement {
  @api recordId; // WorkOrder Id

  @wire(gql, {
    query: gql`
      query WorkOrderAsset($id: ID!) {
        uiapi {
          query {
            WorkOrder(where: { Id: { eq: $id } }) {
              edges {
                node {
                  Id
                  WorkOrderNumber { value }
                  Asset {
                    Id
                    Name { value }
                    SerialNumber { value }
                  }
                }
              }
            }
          }
        }
      }
    `,
    variables: '$variables'
  })
  workOrderData;

  get variables() {
    return { id: this.recordId };
  }
}
```
