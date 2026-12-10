# Health Cloud — Clinical Data Model, FHIR R4 & HIPAA Security Workbook

> Principal/Technical Architect blueprint for Salesforce Health Cloud: Integrated Care Management & USCDI/FHIR R4 Clinical Data Model (`CarePlan`, `HealthCondition`, `CareObservation`), EHR interoperability (HL7 v2 / FHIR R4 / MuleSoft Accelerator), HIPAA consent governance, Salesforce Shield encryption, and Break-the-Glass emergency access.

---

## Architectural Premise

Salesforce Health Cloud transforms CRM into a **Patient & Member System of Engagement** sitting alongside Electronic Health Records (Epic, Oracle Health/Cerner) and payer claims platforms—where clinical safety, interoperability standards, and HIPAA Minimum Necessary rules dictate every design choice:

1. **Standard Clinical Data Model Over Legacy Care Plan Cases:** Modern Health Cloud runs on **Integrated Care Management** (`CarePlan` + `ClinicalEncounter` + `HealthCondition` + `MedicationStatement` + `CareObservation` mapped directly to FHIR R4 resources) rather than legacy custom `Case` record types.
2. **EHR Coexistence via FHIR R4 & HL7 v2:** Salesforce is **never** the legal medical record (EHR). Use **MuleSoft Accelerator for Healthcare** to translate HL7 v2 (`ADT`, `ORU`, `ORM`) and **FHIR R4 Bundles** (`Patient`, `Encounter`, `Condition`, `Observation`) into Health Cloud without duplicating 20-year raw lab histories into transactional storage.
3. **HIPAA Minimum Necessary & Break-the-Glass:** Broad `Public Read/Write` sharing is a HIPAA violation. Combine `Private` OWD, **Compliant Data Sharing (CDS)** / **Care Team** access, **Shield Platform Encryption** (on PHI fields), **Event Monitoring**, and auditable **Break-the-Glass** elevation flows.

> 💡 **Principal Architect Rule:** Model patients as **Person Accounts** (`IsPersonAccount = true`) rather than standard Business Account + Contact pairs, and keep **Code Sets (`CodeSet` / `CodeSetBundle`)** standardized to **ICD-10, SNOMED CT, LOINC, and RxNorm** from Day 1 so FHIR API payloads map cleanly without brittle string translation tables.

> ⚠️ **HIPAA / PHI Warning:** Standard Salesforce Debug Logs, Email-to-Case auto-replies, Sandbox refreshes without **Data Mask**, and unmasked Prompt Builder/LLM calls can inadvertently exfiltrate **ePHI (Electronic Protected Health Information)**. Enforce **Einstein Trust Layer** PII masking, HIPAA BAA coverage, and automated **Salesforce Data Mask** on every non-production sandbox.

---

## Workbook Chapters

| Chapter | File | Focus Areas |
| --- | --- | --- |
| **01** | [01-clinical-data-model-and-care-plans.md](./01-clinical-data-model-and-care-plans.md) | Person Accounts & Households, Clinical Data Model (`HealthCondition`, `MedicationStatement`, `CareObservation`), Integrated Care Management (`CarePlan`, `GoalAssignment`, `CareBarrier`), Assessment & SDOH |
| **02** | [02-fhir-r4-hl7-interoperability.md](./02-fhir-r4-hl7-interoperability.md) | HL7 v2 vs FHIR R4 architecture, MuleSoft Accelerator for Healthcare, FHIR resource mapping, SMART on FHIR, Bulk FHIR & EHR sync boundaries |
| **03** | [03-hipaa-consent-and-break-glass-security.md](./03-hipaa-consent-and-break-glass-security.md) | HIPAA Security/Privacy Rule mapping, `AuthorizationFormConsent` & Part 2 behavioral health, Shield Platform Encryption, Event Monitoring & Break-the-Glass Apex pattern |

---

## Target Healthcare Enterprise Profile

| Dimension | Benchmark Target |
| --- | --- |
| **Patients / Members** | 4.5M Person Accounts across Payer & Provider networks |
| **Care Coordinators & Clinicians** | 6,000 internal care managers + 2,500 external referral providers |
| **EHR Integration** | Real-time Epic/Oracle Health ADT admission alerts (`< 15s` SLA) + FHIR R4 care-gap sync |
| **Compliance Baseline** | HIPAA, HITECH, 42 CFR Part 2, ONC 21st Century Cures Act (USCDI v3) |
