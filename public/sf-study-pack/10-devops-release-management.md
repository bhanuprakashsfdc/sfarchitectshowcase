# R10: DevOps, Deployments & Release Management

> Salesforce CLI and source format, org strategy, branching, CI/CD pipelines (Azure DevOps, Copado, Jenkins, DevOps Center), packaging, deployment risks and hypercare.

> **How to use this guide:** Reference architecture: owned CI/CD in enterprise delivery, 10+ production releases with zero P1s across enterprise releases, deployment governance across multi-team enterprise programs.

---

# 1. Development Models

| Model | How | Fits |
| --- | --- | --- |
| Org development (change sets) | Build in sandbox, move with change sets | Small admin teams; no version control — avoid for dev teams |
| Source-driven (org-based) | Git is source of truth; deploy metadata with CLI/pipeline | Most enterprise projects (your projects) |
| Package development (unlocked / 2GP) | Modular packages with versions & dependencies, scratch orgs | Large orgs with modular domains, ISVs |
| DevOps Center | Salesforce-native UI over Git (work items, pipeline stages) | Mixed admin + dev teams moving off change sets |

# 2. Salesforce CLI Refresher (sf v2)

sf org login web --alias dev --instance-url https://test.salesforce.com sf org login jwt --client-id $CID --jwt-key-file server.key --username ci@corp.com --alias uat   # CI sf project generate --name oms-core --manifest sf project retrieve start --manifest manifest/package.xml --target-org dev sf project deploy start --source-dir force-app --target-org uat --test-level RunLocalTests sf project deploy validate --manifest manifest/package.xml --target-org prod --test-level RunSpecifiedTests --tests OrderServiceTest --tests PaymentAdapterTest sf project deploy quick --job-id 0Af... --target-org prod        # quick deploy a validated job (within 10 days) sf project deploy start --pre-destructive-changes destructiveChangesPre.xml --manifest package.xml sf apex run test --class-names OrderServiceTest --result-format human --code-coverage --target-org uat sf org create scratch --definition-file config/project-scratch-def.json --alias feature1 --duration-days 7 sf package version create --package "OMS Core" --installation-key-bypass --code-coverage --wait 30 sf code-analyzer run --workspace force-app

| Test level | Meaning |
| --- | --- |
| NoTestRun | Default in non-prod (not allowed for prod with Apex) |
| RunSpecifiedTests | Only listed tests; each class/trigger in the package needs 75% from those tests |
| RunLocalTests | All tests except managed package tests (prod default when Apex included) |
| RunAllTestsInOrg | Everything incl. managed packages |
| RunRelevantTests (newer) | Platform picks tests related to changed components — check availability in your release |

# 3. Sandbox & Org Strategy

| Sandbox | Refresh interval | Data | Use |
| --- | --- | --- | --- |
| Developer | 1 day | Metadata only, 200MB | Individual dev |
| Developer Pro | 1 day | Metadata, 1GB | Dev + larger test data |
| Partial Copy | 5 days | Sample data via template, 5GB | QA/SIT |
| Full | 29 days | Full copy | UAT, performance, staging/pre-prod |
| Scratch org | On demand, ≤30 days | Empty, config file | Feature dev in package model, CI tests |

Typical pipeline: Dev sandboxes / scratch → Integration (SIT) → QA → UAT (Partial/Full) → Staging/Pre-prod (Full) → Production. Hotfix path from prod-mirror sandbox.

# 4. Branching Strategy

| Branch | Purpose |
| --- | --- |
| main / master | Mirrors production |
| release/x.y | Stabilisation for a release; deployed to UAT/staging |
| develop / integration | Integration of features; deployed to SIT |
| feature/JIRA-123-description | One story; PR into develop with validation deploy + tests + code scan |
| hotfix/JIRA-999 | From main; merged back to main and develop |

> **💡 Remember:** Every PR: validation-only deploy to integration org + Apex tests + Code Analyzer + reviewer approval. Resolve metadata merge conflicts carefully in profiles, layouts, custom labels, translations — the usual pain points. Prefer permission sets (smaller, cleaner diffs).

> **🎯 In Practice:** Enterprise Delivery Pipeline: "Git branching and Azure DevOps pipelines across 5 sandboxes, 6-person team, bi-weekly cadence; up to 4 prod deployments/month without supervision". Reference CI/CD pipeline flow: PR → build validation (sf deploy validate + tests) → merge → auto-deploy to SIT → manual approval gate → UAT → release branch → prod validate early (e.g. 2 days before) → quick deploy in release window.

# 5. CI/CD Tools Compared

| Tool | Strengths | Notes |
| --- | --- | --- |
| Azure DevOps | YAML pipelines, boards, approvals, works with sf CLI in agents | Store JWT key as secure file |
| Jenkins | Flexible, self-hosted, plugins | More maintenance |
| GitHub Actions / Bitbucket Pipelines | Close to code, simple YAML | Great for PR validation |
| Copado | Salesforce-native, user stories, promotions, back-promotions, quality gates, conflict resolution, data deploy | Common in large enterprise SIs |
| AutoRABIT, Gearset, Flosum | Metadata comparison, rollback snapshots, data seeding, org monitoring | Gearset strong on comparisons |
| DevOps Center | Free native, Git-backed | Fewer advanced features |

# azure-pipelines.yml (PR validation stage – simplified) trigger: none pr: [develop] pool: { vmImage: ubuntu-latest } steps: - script: npm install --global @salesforce/cli - task: DownloadSecureFile@1 name: jwtKey inputs: { secureFile: server.key } - script: sf org login jwt --client-id $(SF_CLIENT_ID) --jwt-key-file $(jwtKey.secureFilePath) --username $(SF_USER) --instance-url https://test.salesforce.com --alias sit - script: sf project deploy validate --source-dir force-app --target-org sit --test-level RunLocalTests --wait 60 - script: sf code-analyzer run --workspace force-app --severity-threshold 2

# 6. Packaging

| Package | Namespace | Upgradeable | Use |
| --- | --- | --- | --- |
| Unmanaged | No | No | Samples, one-time distribution |
| Unlocked | Optional | Yes (versions) | Internal modular apps; metadata still editable in org |
| Managed 2GP | Required | Yes, IP protected | ISVs/AppExchange |
| Org-dependent unlocked | Optional | Yes | Modules depending on org metadata without full dependency graph |

# 7. Deployment Risks & How to Avoid Them

| Risk | Mitigation |
| --- | --- |
| Missing dependencies (fields referenced by Apex/Flow) | Manifest review, deploy full feature, validate against prod early |
| Profile overwrites (FLS lost) | Use permission sets; deploy profiles partially with care |
| Flow versions | Deploy flow as active or have activation step; Flow definitions and versions |
| Scheduled Apex locking classes | Unschedule/reschedule scripts, or enable deploy-with-jobs setting |
| Destructive changes | destructiveChangesPre/Post.xml; delete fields referenced nowhere first |
| Data dependencies (CMDT, custom settings, record types, queues) | CMDT deploys as metadata; custom settings & reference data need data scripts |
| Test failures only in prod (data/config) | Tests with no SeeAllData, avoid hard-coded Ids, validate early |
| Long test runs blocking window | Validate ahead + quick deploy; RunSpecifiedTests where approved |
| Integration endpoint mismatch | Named Credentials per environment (post-deploy steps / environment-specific config) |
| Rollback | No native rollback — keep prior version in Git, backup metadata snapshot, feature flags (Custom Permissions/CMDT) to switch off |

# 8. Release Governance & Hypercare

Release readiness checklist: stories done & UAT signed, deployment manifest reviewed, pre/post steps documented (manual config, data loads, permission assignments), rollback plan.

Deployment review (tech lead): code scan results, test coverage, tech debt items, security review of new @AuraEnabled/REST endpoints, FLS for new fields.

Validate in prod 1–3 days before; quick deploy in window.

Smoke tests after deploy (key user journeys, integrations heartbeat).

Hypercare (e.g. 48h): monitoring dashboards, error logs, integration failure queues, Splunk/Event Monitoring, war room channel, triage matrix (P1–P4).

Retrospective: record incidents, update checklist.

> **🎯 In Practice:** Enterprise Release Governance: "10+ production releases, go-live validation and 48-hour hypercare with zero critical P1 incidents attributed to release process". Global Life Sciences Enterprise: monitored production via Splunk, triaged exceptions to teams.

# 9. Environment-Specific Configuration

| Item | Approach |
| --- | --- |
| Endpoints/credentials | Named/External Credentials created per org (not in repo secrets); post-deploy config |
| Feature flags | CMDT with per-environment records or Custom Permissions assigned per env |
| Email deliverability | Sandboxes default to "System email only" |
| Integration users | Separate users per env; JWT certs per env |
| Data masking | Data Mask after sandbox refresh |
| Post-refresh automation | SandboxPostCopy Apex interface to fix emails, endpoints, schedule jobs |

```apex
global class PostRefresh implements SandboxPostCopy  {
    global void runApexClass(SandboxContext ctx)  {
        System.enqueueJob(new MaskEmailsJob());
        // e.g. append .invalid
        System.schedule('Nightly Sync', '0 0 2 * * ?', new NightlyScheduler());
    }
}
```
