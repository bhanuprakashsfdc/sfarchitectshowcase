# 01 — Clinical Data Model & Integrated Care Management

## 1. Patient Identity, Households & Clinical Data Model

Salesforce Health Cloud's modern **Clinical Data Model** aligns 1:1 with **FHIR R4** and **USCDI** entities, replacing older managed-package `HealthCloudGA__*` custom objects.

```
Account (PersonAccount: Patient) ◄──► AccountContactRelation ◄──► Account (Household / Employer)
   │
   ├──► ClinicalEncounter (Admissions, Visits, Telehealth)
   ├──► HealthCondition (ICD-10 / SNOMED Diagnosis; OnsetDate, Severity)
   ├──► MedicationStatement / MedicationRequest (RxNorm Dosage & Adherence)
   ├──► CareObservation (LOINC Vitals, A1c, BP; Numeric/ValueQuantity)
   ├──► AllergyIntolerance (Criticality, Reaction)
   └──► CarePlan (Integrated Care Management)
           ├──► GoalAssignment (TargetValue, Priority)
           ├──► CarePlanActivity / Task (Follow-up Outreach)
           └──► CareBarrier (SDOH: Transportation, Food Insecurity, Housing)
```

### Legacy Care Plans vs. Integrated Care Management (ICM)

| Dimension | Legacy Health Cloud Care Plans | Integrated Care Management (ICM) |
| --- | --- | --- |
| **Underlying Object** | `Case` (`RecordType = CarePlan`) + `HealthCloudGA__*` | Native **`CarePlan`** + **`Case`** (linked) + core Clinical objects |
| **Terminology & FHIR** | Custom text fields | Native **`CodeSet`** / **`CodeSetBundle`** (`ICD-10`, `SNOMED`, `LOINC`) |
| **Care Gaps & Assessments** | Static templates | **Discovery Framework** + **OmniStudio** + Care Gap Rules Engine |
| **Recommendation** | Maintenance only for legacy orgs | **Mandatory standard** for all new Health Cloud implementations |

> 💡 **Principal Architect Rule:** Model **Provider Networks** cleanly using `HealthcareProvider`, `HealthcareFacility`, `HealthcarePractitionerFacility`, and `CareProviderAdverseAction` rather than overloading `Contact` picklists—essential for accurate **Provider Search** and **Referral Management** (`ClinicalServiceRequest`).

---

## 2. Social Determinants of Health (SDOH) & Assessments

Health Cloud captures non-clinical drivers of readmission (transportation, food access, caregiver strain) via:
1. **Discovery Framework (`Assessment` / `AssessmentQuestionResponse`):** Standardizes validated screeners (PHQ-9 depression, PRAPARE SDOH) with versioned audit history.
2. **OmniScript / FlexCards:** Guides care coordinators dynamically through branching intake questions while writing directly to `CareBarrier` and `CareInterventionType`.
3. **Care Program Management:** For Pharma/MedTech Patient Support Programs (PSP), link `CareProgram` → `CareProgramEnrollee` → `CareProgramProvider` to manage prior authorizations, copay cards, and nurse educator adherence outreach.

### Clinical Data Retention Boundary

| Data Category | Store in Health Cloud? | Rationale |
| --- | --- | --- |
| **Active Conditions, Allergies, Meds, Last 12m Encounters** | **Yes (Native Clinical Objects)** | Needed on Care Coordinator Timeline, Care Plans, and Agentforce summaries |
| **10-Year Historical Raw Lab Panels / DICOM Imaging** | **No (Keep in EHR / Data Cloud Zero-Copy)** | Prevents storage exhaustion and clinical staleness; surface via FHIR on-demand API or Imaging viewer link |
| **Remote Patient Monitoring (RPM) 5-min Telemetry** | **No (Ingest to Data Cloud Streaming Insights)** | Only escalate abnormal threshold breaches (`SpO2 < 90%`) as `CareObservation` + `Case` alerts |

> ⚠️ **Timeline Performance Trap:** Populating the **Patient Timeline** component with 15+ unindexed child objects or 50,000 raw historical vitals causes multi-second Lightning console timeouts. Index timeline date fields and scope Timeline filters to rolling **12–24 months** by default.
