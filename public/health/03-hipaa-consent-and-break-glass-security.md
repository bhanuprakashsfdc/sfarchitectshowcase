# 03 — HIPAA Consent, Shield Encryption & Break-the-Glass Security

## 1. HIPAA Security & Privacy Rule Mapping on Health Cloud

Healthcare architects must prove **Administrative, Physical, and Technical Safeguards** across every ePHI touchpoint:

| HIPAA Requirement | Salesforce Control & Configuration |
| --- | --- |
| **Minimum Necessary Access** | Set `Account`, `Case`, `ClinicalEncounter`, `HealthCondition`, and `CarePlan` OWD to **`Private`**; grant access strictly via **Care Team / Case Team**, **Compliant Data Sharing (CDS)**, or Territory/Sharing Rules |
| **Encryption at Rest** | **Salesforce Shield Platform Encryption** (BYOK / Cache-Only Key Service) on PHI fields (`PersonBirthdate`, `SSN__c`, `HealthCondition.Detail`, `CareObservation` notes, Files/Attachments) |
| **Audit Controls & Non-Repudiation** | **Shield Event Monitoring** (Real-Time Event Monitoring streaming `ApiEvent`, `ReportEvent`, `UriEvent` to SIEM/Splunk) + **Field Audit Trail** (10-year retention) |
| **Consent & Sensitive Conditions** | **`AuthorizationFormConsent`** + **`DataUsePurpose`** + **42 CFR Part 2** segmentation for behavioral health / substance use records |

> ⚠️ **Shield Encryption Constraint:** Enabling **Probabilistic Encryption** on a field prevents SOQL `WHERE` filtering, `ORDER BY`, and formula references on that field. Use **Deterministic Encryption** (Case-Insensitive) on lookup identifiers like `MRN__c` or `Email`, and keep free-text clinical notes **Probabilistic**.

---

## 2. Consent Management & Sensitive Record Segregation (42 CFR Part 2)

Standard HIPAA TPO (Treatment, Payment, Operations) permits care coordination, whereas **42 CFR Part 2** (substance use disorder), HIV status, or behavioral health requires explicit, revocable patient consent before sharing with external or non-treating staff:

1. **Consent Data Model:** Track signed digital HIPAA Notices and Part 2 consents via `AuthorizationForm` → `AuthorizationFormText` → `AuthorizationFormConsent` (`Status = 'Signed'`, `ConsentCapturedDateTime`, `ConsentGiverId`).
2. **Record-Level Isolation:** Tag sensitive `HealthCondition` / `CarePlan` records (`Is_Sensitive_Part2__c = true`), restrict standard sharing rules from opening them, and grant access strictly via explicit **Consent-Triggered Apex Sharing** (`HealthCondition__Share` / `CarePlanShare`).
3. **Consent Revocation:** When `AuthorizationFormConsent.Status` flips to `Revoked`, a Flow/Apex handler immediately deletes the corresponding manual/Apex share rows and emits an event to MuleSoft/Data Cloud to suppress outreach.

---

## 3. Auditable "Break-the-Glass" Emergency Access Pattern

In Emergency Departments or Crisis Hotlines, a clinician not on the patient's Care Team may urgently need read access to allergies, medications, and active conditions—**with mandatory justification and security alerting**.

### Break-the-Glass Flow & Apex Pattern

```
Unassigned Clinician opens Restricted Patient Page
   │
   ▼ (LWC detects No Care Team / Insufficient Share)
Displays "Emergency Break-the-Glass Access" Modal
   │  (Inputs: Reason Code [ED_Trauma | Life_Safety], Clinical Justification, 4-hr TTL)
   ▼
Apex Service (without sharing + strict Permission Set check):
   1. Validates Permission Set: `Can_Break_Glass_Access`
   2. Logs immutable `PHI_Break_Glass_Audit__c` + publishes `Security_Alert__e` to SIEM
   3. Inserts temporary `AccountShare` (Read-Only, RowCause = 'Break_Glass__c')
   4. Scheduled Flow / Batch revokes `AccountShare` after 4 hours
```

```apex
public with sharing class BreakGlassAccessService {
    @AuraEnabled
    public static void requestEmergencyAccess(Id patientAccountId, String reasonCode, String justification) {
        if (!FeatureManagement.checkPermission('Can_Break_Glass_Access')) {
            throw new AuraHandledException('User is not authorized for Break-the-Glass access.');
        }
        if (String.isBlank(justification) || justification.length() < 15) {
            throw new AuraHandledException('Detailed clinical justification is required.');
        }

        // 1. Write immutable HIPAA audit trail first
        PHI_Break_Glass_Audit__c audit = new PHI_Break_Glass_Audit__c(
            Patient_Account__c = patientAccountId,
            Accessed_By__c = UserInfo.getUserId(),
            Reason_Code__c = reasonCode,
            Justification__c = justification,
            Granted_At__c = System.now(),
            Expires_At__c = System.now().addHours(4)
        );
        Database.insert(audit, AccessLevel.USER_MODE);

        // 2. Publish Real-Time SIEM alert Platform Event
        EventBus.publish(new Security_Break_Glass__e(
            PatientId__c = patientAccountId,
            UserId__c = UserInfo.getUserId(),
            ReasonCode__c = reasonCode
        ));

        // 3. Delegate temporary share grant to dedicated narrow privilege helper
        BreakGlassShareGrantor.grantTemporaryRead(patientAccountId, UserInfo.getUserId());
    }
}
```

> 💡 **Principal Architect Rule:** Isolate the `without sharing` DML inside a tiny, single-purpose helper (`BreakGlassShareGrantor`) that **only** inserts `AccountShare` with `AccessLevel = 'Read'` after the `with sharing` service validates `FeatureManagement.checkPermission(...)` and persists the audit record. Every Break-the-Glass event must trigger a 24-hour Privacy Officer review queue.
