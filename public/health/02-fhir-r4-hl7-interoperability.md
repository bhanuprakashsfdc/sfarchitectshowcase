# 02 — FHIR R4, HL7 v2 & EHR Interoperability Architecture

## 1. Enterprise Healthcare Integration Topology

Hospitals and payers rarely expose pure FHIR R4 uniformly—legacy EHR modules emit **HL7 v2** pipe-delimited streams over MLLP, modern apps speak **FHIR R4 REST/JSON**, and payers exchange **X12 EDI (270/271/278/837)** transactions.

```
[EHR: Epic / Oracle Health]
   ├── HL7 v2 (ADT^A01, ORU^R01) ──► Integration Engine (Rhapsody/Mirth) ──► MuleSoft (System API)
   └── FHIR R4 APIs (Patient, Condition, Observation) ──► MuleSoft Process API
                                                                │
                                        ┌───────────────────────┴───────────────────────┐
                                        ▼                                               ▼
                        Health Cloud FHIR R4 / Composite API             Data Cloud (Longitudinal Analytics)
```

### Interoperability Standard Selection Matrix

| Standard | Transport & Format | Primary Health Cloud Pattern |
| --- | --- | --- |
| **HL7 v2 (`ADT`, `ORU`)** | MLLP / Pipe-delimited text | Real-time Admission/Discharge/Transfer triggers ("Patient discharged → launch 48h transitional care plan") translated by **MuleSoft** into Salesforce Platform Events / Clinical objects |
| **FHIR R4 (`Patient`, `Encounter`, `CarePlan`)** | HTTPS REST + JSON Bundles | Bidirectional clinical sync, **MuleSoft Accelerator for Healthcare**, and **Salesforce Health Cloud FHIR R4 APIs** |
| **SMART on FHIR (OAuth2 + OIDC)** | Embedded browser / Canvas / External Client App | Launches Health Cloud Care Plan UI inside Epic Hyperspace (or vice versa) with shared clinician SSO context |
| **Bulk FHIR (`$export` NDJSON)** | Async polling + NDJSON files | Population-health member roster & HEDIS care-gap ingestion into **Data Cloud** |

> 💡 **Principal Architect Rule:** Always enforce **Enterprise Master Patient Index (EMPI)** matching in **MuleSoft / Data Cloud** (`MedicalRecordNumber` + `AssigningAuthority` + `DOB` + `SSN_Last4`) *before* upserting to Health Cloud `PersonAccount` via `Identifier` (`PartyIdentification`). Blindly matching on `FirstName + LastName + DOB` creates dangerous clinical chart merges (e.g., twins or common names).

---

## 2. Canonical FHIR R4 to Health Cloud Object Mapping

| FHIR R4 Resource | Health Cloud Clinical Object | Key Reconciliation Fields |
| --- | --- | --- |
| `Patient` | `Account` (PersonAccount) + `Identifier` | `Identifier.IdValue` (MRN), `PersonBirthdate`, `PersonGender` |
| `Encounter` | `ClinicalEncounter` | `SourceSystemIdentifier`, `Category`, `Status`, `StartDate`, `EndDate` |
| `Condition` | `HealthCondition` | `ConditionCodeId` (`CodeSet`: ICD-10/SNOMED), `ClinicalStatus`, `Severity` |
| `Observation` | `CareObservation` | `CodeId` (`CodeSet`: LOINC), `ObservedValueNumerator`, `EffectiveDateTime` |
| `CarePlan` | `CarePlan` + `GoalAssignment` | `ParticipantId`, `Status`, `CarePlanTemplateId` |

### Sample Inbound FHIR R4 Bundle Transformation Target (JSON)

```json
{
  "resourceType": "Bundle",
  "type": "transaction",
  "entry": [
    {
      "resource": {
        "resourceType": "Condition",
        "id": "cond-ehr-99421",
        "clinicalStatus": {
          "coding": [{ "system": "http://terminology.hl7.org/CodeSystem/condition-clinical", "code": "active" }]
        },
        "code": {
          "coding": [{ "system": "http://hl7.org/fhir/sid/icd-10-cm", "code": "E11.9", "display": "Type 2 diabetes mellitus without complications" }]
        },
        "subject": { "reference": "Patient/MRN-448102" },
        "onsetDateTime": "2025-04-12"
      },
      "request": { "method": "PUT", "url": "Condition/cond-ehr-99421" }
    }
  ]
}
```

> ⚠️ **Bidirectional Loop Warning:** When Health Cloud syncs `CarePlan` updates back to the EHR and the EHR immediately emits an `ADT` or `FHIR` webhook back to MuleSoft, **echo loops** occur. Stamp every write with `SourceSystem` + `LastSyncHash` in MuleSoft to drop redundant self-originated events.
