# Salesforce Enterprise Implementation Playbook

> Sales Cloud · Service Cloud · Experience Cloud · Knowledge · Data Cloud · Agentforce · CPQ · FSL · Omnichannel

## TABLE OF CONTENTS

1. Pre-Implementation — What to Do Before Writing a Single Line of Code
2. Licensing Breakdown & How to Engage Salesforce
3. Org & Environment Strategy (Dev → Production)
4. Sandbox Types, Limits & How to Get Them
5. Version Control — Git Branching Strategy
6. CI/CD & DevOps — Tool Selection, Setup & Pipelines
7. Back-Promotions & Environment Sync
8. MVP Definition & Phased Delivery
9. Go-Live Checklist
10. Post Go-Live Operations
11. Common Pitfalls & How to Avoid Them
## 1. Pre-Implementation — Before Writing A Single Line Of Code

### 1.1 Discovery & Requirements

Before anything technical, you need 4–8 weeks of structured discovery: Business Process Mapping: Sit with every stakeholder group (sales, service, field ops, partners) and document AS-IS processes. Then design TO-BE processes. Never automate a broken process. Data Assessment: Inventory every data source. Map entities to Salesforce objects. Identify data quality issues early — dirty data is the #1 killer of Salesforce projects. Plan your data model on paper before touching Setup. Integration Inventory: List every system Salesforce must talk to (ERP, billing, marketing automation, telephony/CTI, IoT for FSL, etc.). For each, document direction (inbound/outbound/bidirectional), volume, frequency, and latency requirements. User Persona Matrix: Define every user type, what cloud they touch, what license they need, and their access pattern. This directly drives your licensing cost.

### 1.2 Assemble the Right Team

For an implementation of this scale, you need:

**Role Count Why**

## Solution Architect 1 Overall technical design, cross-cloud dependencies

Sales Cloud Consultant 1 Lead management, opportunity management, forecasting Service Cloud Consultant 1 Case management, omnichannel, knowledge, entitlements CPQ Specialist 1 Product catalog, pricing rules, quote templates, approvals FSL Specialist 1 Work orders, scheduling, mobile, territories Experience Cloud Developer 1 Community/portal setup, theming, guest vs authenticated Data Cloud Specialist 1 Data streams, identity resolution, segments, activations Agentforce / AI Specialist 1 Agent builder, prompt templates, actions, guardrails DevOps Engineer 1 CI/CD pipelines, sandbox management, release orchestration Salesforce Developers 2–3 Apex, LWC, Flows, integrations QA Engineer 1–2 Manual + automated testing, regression suites Data Migration Lead 1 ETL, data mapping, validation, cutover Project Manager 1 Sprint planning, stakeholder reporting, risk management Change Management Lead 1 Training, adoption, communications You don't need all of them Day 1 — but plan for them across phases.

### 1.3 Key Decisions to Make Upfront

Single Org vs Multi-Org: For most companies, single Production org. Multi-org only if you have legally separate entities with zero data sharing. Start with single org. Development Model: Source-driven development (SFDX / Salesforce CLI with scratch orgs or sandboxes). Not the old change-set model. Period. This is non-negotiable for a project this size. Metadata vs Data: Be very clear about what's metadata (flows, classes, page layouts, profiles — goes through CI/CD) vs data (records, knowledge articles, CPQ product/price book data — needs data migration tooling). API-First or UI-First Integrations: Prefer API-first. Use Named Credentials and External Services where possible. Avoid point-and-click integrations that don't version control well.

## 2. Licensing Breakdown & How To Engage Salesforce

### 2.1 Understanding Salesforce Licensing

Salesforce licensing is complex. Here's the breakdown by cloud for your implementation:

Core User Licenses Cloud / Product License Type Approximate List Price (USD/user/month) Notes Sales Cloud Sales Cloud Enterprise or Unlimited $165–$330 Enterprise is the sweet spot for most Service Cloud Service Cloud Enterprise or Unlimited $165–$330 Includes Case Management, Omnichannel Sales + Service (combined) Sales & Service Cloud license Bundled pricing Cheaper than buying separately — always ask Experience Cloud Customer Community / Customer Community Plus / Partner Community $2–$10 (login-based) or $5–$35 (member- based) Login-based = pay per login, member-based = pay per named user. Choose based on expected usage patterns Knowledge Included with Service Cloud $0 (with Service Cloud) Included in Service Cloud. Lightning Knowledge is standard CPQ Salesforce CPQ (Steelbrick) $75/user/month (add- on) Add-on to Sales Cloud license. CPQ+ is more expensive Field Service (FSL) Field Service Dispatcher / Technician / Contractor $50–$150/user/month Dispatcher license is the most expensive. Technician/Contractor licenses are cheaper Data Cloud Data Cloud for Marketing / Sales / Service Varies — credit-based pricing Priced by data credits (ingestion, identity resolution, activation). Typically starts at ~$108K/year for base allocation Agentforce Agentforce Conversation-based pricing Priced per conversation. ~$2/conversation. Separate from user licenses Omnichannel Included with Service Cloud $0 Included. Digital Engagement add- on ($75/user/month) needed for chat, messaging, WhatsApp, etc.

## Platform & Add-On Licenses

**Item Purpose Notes**

Salesforce Platform License For users who don't need full Sales/Service but need custom apps $25/user/month. Useful for back-office users Digital Engagement Chat, messaging channels, bots Required add-on for Service Cloud omnichannel messaging Einstein for Sales/Service AI features (lead scoring, case classification) Some Einstein features are included in UE; others are add-ons Salesforce Shield Event monitoring, platform encryption, field audit trail ~$25K+/year. Required if you have compliance/regulatory needs API Call Limits Varies by edition Enterprise = 100K API calls/24hrs per org. Unlimited = 500K. Plan for this with integrations Sandbox Entitlements by Edition

**Edition Full Copy Partial Copy Developer Developer Pro**

Enterprise 1 5 25 — Unlimited 1 5 100 1 Unlimited+ 1 5 100 More This is critical for your environment strategy (Section 4).

### 2.2 How to Engage Salesforce

Step 1 — Contact Your Account Executive (AE): If you don't have one, go to salesforce.com/form/contact/contactme or call their sales line. Tell them you're implementing a multi-cloud solution and need a formal quote. Step 2 — Request a Custom Quote: Never pay list price. Salesforce discounts range from 15–40% depending on deal size, contract length (multi-year = bigger discount), and timing (Salesforce fiscal year ends January 31 — Q4 deals starting November get the best discounts). Step 3 — Negotiate Strategically: Bundle clouds together (Sales + Service is cheaper than buying separately) Commit to multi-year (3 years) for maximum discount Ask for sandbox add-ons to be included (extra Full Copy sandboxes are expensive separately)

## Ask for Data Cloud credits to be bundled

Request "success plan" credits for Salesforce Professional Services or partner credits Ask about Premier Success Plan (faster support response, expert coaching) — often included free in large deals Step 4 — Get a Partner if Needed: Salesforce will often recommend an SI (System Integrator) partner. If you're doing this yourself, make it clear you want direct licensing without a partner markup on licenses. Step 5 — Provisioning: After contract signing, Salesforce provisions your Production org within 1–3 business days. You then create sandboxes from Production.

### 2.3 Rough Cost Estimate (Example: 100 Internal Users + Community)

**Line Item Quantity Monthly Annual**

Sales & Service Cloud Enterprise 50 users ~$200/user $120,000 Sales Cloud Enterprise (sales only users) 30 users ~$165/user $59,400 Service Cloud Enterprise (service only users) 20 users ~$165/user $39,600 CPQ Add-On 30 users ~$75/user $27,000 FSL Dispatcher 5 users ~$150/user $9,000 FSL Technician 20 users ~$50/user $12,000 Digital Engagement 20 users ~$75/user $18,000 Experience Cloud (login-based) 10K logins/month ~$2/login $24,000 Data Cloud Base allocation — $108,000 Agentforce ~5K conversations/month ~$2/conv $120,000 Approximate Total ~$537,000/year These are pre-negotiation list prices. Actual cost with discounts could be 30–40% lower. Always negotiate.

## 3. Org & Environment Strategy

### 3.1 Environment Landscape

```text
┌─────────────────────────────────────────────────────────────────┐
│                     ENVIRONMENT PIPELINE                        │

│                                                                 │
│  Developer    Developer    Developer                            │
│  Sandbox 1    Sandbox 2    Sandbox 3    (Per developer)         │
│      │            │            │                                │
│      └────────────┼────────────┘                                │
│                   ▼                                             │
│           ┌──────────────┐                                      │
│           │   QA / SIT   │  Partial Copy Sandbox                │
│           │  (System     │  (Integration testing +              │
│           │   Integration│   QA validation)                     │
│           │   Testing)   │                                      │
│           └──────┬───────┘                                      │
│                  ▼                                              │
│           ┌──────────────┐                                      │
│           │     UAT      │  Partial Copy Sandbox                │
│           │  (User       │  (Business stakeholder               │
│           │   Acceptance │   testing with realistic data)       │
│           │   Testing)   │                                      │
│           └──────┬───────┘                                      │
│                  ▼                                              │
│           ┌──────────────┐                                      │
│           │   STAGING /  │  Full Copy Sandbox                   │
│           │   PRE-PROD   │  (Mirror of production,              │
│           │              │   final validation,                  │
│           │              │   performance testing)               │
│           └──────┬───────┘                                      │
│                  ▼                                              │
│           ┌──────────────┐                                      │
│           │  PRODUCTION  │  Your live org                       │
│           └──────────────┘                                      │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 Environment-to-Sandbox Mapping

Environment Sandbox Type Purpose Refresh Cycle DEV-01, DEV-02, DEV-03... Developer Sandbox Individual developer work. Metadata only, no data.

## As needed (daily

refresh available) QA / SIT Partial Copy QA testing, integration testing with sample data Every sprint/release (5-day refresh) UAT Partial Copy Business users validate features with realistic data Every release (5-day refresh) STAGING / Pre- Prod Full Copy Production mirror. Performance testing, dress rehearsal deployments, data migration dry runs Before each major release (29-day refresh) PRODUCTION — Live org —

### 3.3 What If You Don't Have Enough Sandboxes?

With Enterprise Edition, you get 1 Full Copy + 5 Partial Copy + 25 Developer sandboxes. That's usually enough for the above strategy. If not: Purchase additional sandboxes: Full Copy sandboxes are expensive (~$12K–$25K/year). Partial Copy are cheaper. Use Scratch Orgs: For development, scratch orgs (via SFDX) are free and unlimited. They're ephemeral (last 1–30 days) but perfect for feature development. Use them instead of Developer sandboxes for day-to-day coding. Consolidate QA + SIT: If sandbox count is tight, combine QA and SIT into one environment. Recommendation: Use scratch orgs for development, keep sandboxes for QA/UAT/Staging.

## 4. Sandbox Creation & Management

### 4.1 Pre-Steps (Before Creating Sandboxes)

1. Clean up Production first: Even before it's live, remove test data, unused metadata, and deactivate unneeded users. Sandboxes are copies of Production — garbage in, garbage out.
2. Define Sandbox Templates (for Partial Copy): Create sandbox templates that define which objects and sample data get copied. For QA, you might want Accounts, Contacts, Products, Price Books, Knowledge Articles — but not millions of Cases.
3. Set naming conventions: Use a consistent scheme like PROJ-DEV-01 , PROJ-QA , PROJ-UAT , PROJ-STAGING .
4. Document sandbox owners: Assign an owner for each sandbox who is responsible for refresh coordination.
### 4.2 Creating Sandboxes

Choose sandbox type (Developer, Partial Copy, Full Copy) Name it according to your convention For Partial Copy: select your sandbox template Click Create — wait for provisioning (minutes for Developer, hours for Partial/Full Copy)

### 4.3 Post-Creation Steps (EVERY time you create or refresh a sandbox)

This is a checklist you MUST follow. Many teams skip this and pay for it later:

1. Update Custom Settings & Custom Metadata: Sandbox-specific values (API endpoints, feature flags) need to be set for each environment. Use Custom Metadata Types (deployable) over Custom Settings (data) wherever possible.
2. Update Named Credentials & Auth Settings: Integration endpoints differ per environment (sandbox vs production APIs). Update OAuth URLs, endpoints, and credentials.
3. Update Remote Site Settings & CSP Trusted Sites: Add sandbox-specific URLs.
4. Deactivate Production Integrations: Outbound emails, outbound messages, scheduled jobs, callouts — anything that could trigger real actions in external systems. This is CRITICAL. A sandbox accidentally sending real emails or updating a production ERP is a disaster. Use a post-copy Apex class (SandboxPostCopy interface) to automate this.
5. Reset Email Deliverability: Set to "System email only" or "No access" to prevent test emails from reaching real customers.
6. Mask or Anonymize PII: If using Partial or Full Copy with real data, anonymize customer data for compliance (GDPR, CCPA, etc.).
7. Update Users: Sandbox usernames get .sandboxname  appended. Ensure developers and testers can log in. Deactivate irrelevant users to stay within license limits.
8. Deploy Latest Code: After refresh, the sandbox has Production metadata. Deploy your latest development branch to bring it current. Automating Post-Copy with SandboxPostCopy Production → Setup → Sandboxes → New Sandbox apex
```apex
global class PostCopySetup implements SandboxPostCopy {
    global void runApexClass(SandboxContext context) {
        // 1. Update Custom Settings for sandbox environment
        Environment_Config__c config = Environment_Config__c.getOrgDefaults();
        config.Is_Sandbox__c = true;
        config.API_Endpoint__c = 'https://api-sandbox.example.com';
        upsert config;
        // 2. Deactivate all scheduled Apex jobs
        for (CronTrigger ct : [SELECT Id FROM CronTrigger]) {
            System.abortJob(ct.Id);
        }
        // 3. Disable outbound email
        // (Note: Email deliverability must be set manually in Setup,
        //  but you can disable workflow email alerts programmatically)
        // 4. Deactivate integration users
        List<User> integrationUsers = [
            SELECT Id, IsActive FROM User
            WHERE Profile.Name = 'Integration User'
        ];
        for (User u : integrationUsers) {
            u.IsActive = false;
        }
        update integrationUsers;
        // 5. Anonymize PII (example)
        List<Contact> contacts = [SELECT Id, Email, Phone FROM Contact LIMIT 50000];
        for (Contact c : contacts) {
            c.Email = 'sandbox_' + c.Id + '@example.com';
            c.Phone = '000-000-0000';
        }
        update contacts;
    }
}
```

## 5. Version Control — Git Branching Strategy

### 5.1 Repository Structure

Use a monorepo for your Salesforce project. This is the SFDX project structure:

```text
salesforce-project/
├── sfdx-project.json
├── .forceignore
├── .gitignore
├── config/
│   └── project-scratch-def.json
├── force-app/
│   └── main/
│       └── default/
│           ├── classes/
│           ├── lwc/
│           ├── triggers/
│           ├── flows/
│           ├── objects/
│           ├── permissionsets/
│           ├── profiles/
│           ├── layouts/
│           ├── flexipages/
│           └── ... (all metadata types)
├── scripts/
│   ├── apex/
│   └── data/
├── datasets/                    # Sample data for scratch orgs
├── docs/                        # Architecture docs, runbooks
└── pipeline/                    # CI/CD pipeline configs
```

### 5.2 Branching Strategy — GitFlow Adapted for Salesforce

```text
    ├── Jenkinsfile / .github/workflows / .gitlab-ci.yml
    └── validate.sh
                    PRODUCTION (what's live)
                         │
                    ┌────┴────┐
                    │  main   │  ◄── Always matches Production
                    └────┬────┘
                         │
                    ┌────┴────┐
                    │ release │  ◄── Release candidate branch
                    └────┬────┘      (cut from develop when ready)
                         │
                    ┌────┴────┐
                    │ develop │  ◄── Integration branch
                    └────┬────┘      (all features merge here)
                         │
```

### 5.3 Branch Naming Convention

Branch Type Pattern Example Main (Production) main main Develop (Integration) develop develop Feature feature/JIRA-{ID}-{short-desc} feature/JIRA-101-lead-scoring Bugfix bugfix/JIRA-{ID}-{short-desc} bugfix/JIRA-205-email-template-fix Hotfix hotfix/JIRA-{ID}-{short-desc} hotfix/JIRA-999-critical-cpq-error Release release/{version} release/1.2.0

```text
            ┌────────────┼────────────┐
            │            │            │
     ┌──────┴──────┐ ┌──┴───────┐ ┌──┴───────┐
     │feature/     │ │feature/  │ │feature/  │
     │JIRA-101-    │ │JIRA-102- │ │JIRA-103- │
     │lead-scoring │ │cpq-rules │ │fsl-setup │
     └─────────────┘ └──────────┘ └──────────┘
     HOTFIX (branched from main, merged to main AND develop):
                    ┌────────┐
                    │  main  │
                    └───┬────┘
                        │
                  ┌─────┴──────┐
                  │ hotfix/    │
                  │ JIRA-999-  │
                  │ critical   │
                  └────────────┘
```

### 5.4 Branch Rules & Workflows

Feature Development (Per Ticket)

1. Developer creates branch from `develop`:
```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/JIRA-101-lead-scoring
```

2. Developer works in their scratch org or dev sandbox. Pulls metadata into their local branch using:
```bash
   sf project retrieve start --target-org DevSandbox
3. Commits frequently with meaningful messages:
   git add .
   git commit -m "JIRA-101: Add lead scoring flow and apex handler"
4. Pushes and creates Pull Request to `develop`:
   git push origin feature/JIRA-101-lead-scoring
```

→ Opens PR in GitHub/GitLab/Bitbucket

5. PR triggers CI pipeline:
- Validates deployment against QA sandbox
- Runs Apex tests
- Runs static analysis (PMD/Scanner)
- Peer code review required
6. After approval + green CI → Merge to `develop`
7. CI pipeline auto-deploys `develop` to QA sandbox

Release Process Hotfix Process

### 5.5 What Goes in Git and What Doesn't

IN Git (Metadata) Apex Classes, Triggers, LWC, Aura Components Flows (source format — use the decomposed XML) Custom Objects, Fields, Record Types Page Layouts, Lightning Pages (FlexiPages) Permission Sets (prefer over Profiles) Validation Rules, Formula Fields Custom Labels, Custom Metadata Types

1. When sprint features are done, cut a release branch:
```bash
   git checkout develop
   git checkout -b release/1.2.0
```

2. Deploy release branch to UAT sandbox → Business stakeholders test → Bug fixes go into the release branch (not develop)
3. After UAT sign-off, deploy to STAGING (pre-prod) → Final validation, performance testing
4. After staging approval: → Merge release branch to `main` → Tag the release: git tag -a v1.2.0 -m "Release 1.2.0" → Deploy `main` to PRODUCTION → Merge release branch back to `develop` (back-promotion)
1. Branch from `main`:
```bash
   git checkout main
   git checkout -b hotfix/JIRA-999-critical-fix
```

2. Fix the issue, test locally
3. Deploy hotfix to STAGING for validation
4. After validation: → Merge to `main` → Deploy to PRODUCTION → Merge to `develop` (so the fix isn't lost) → Tag: git tag -a v1.2.1 -m "Hotfix 1.2.1"

Named Credentials Omnichannel configurations Knowledge settings NOT in Git (Data or Manual Config) User records Knowledge Articles (content — these are data, use Data Loader) CPQ Product/Price Book entries (data — use data migration tools) Reports and Dashboards (optional — some teams version these, some don't) Experience Cloud site HTML/CSS assets (use Experience Builder for theming) Data Cloud data streams and segment data (the config is metadata, the data is not) 5.6 .forceignore (Important!) # .forceignore # Profiles are a nightmare — use Permission Sets instead **/profiles/** # Managed package metadata **/installed-packages/** # Admin-created reports and dashboards (unless versioned) **/reports/** **/dashboards/** # Standard objects you haven't customized **/objects/Account/fields/Standard* # Environment-specific **/settings/OrgPreference* **/connectedApps/**

## 6. Ci/Cd & Devops

### 6.1 Tool Selection — Recommendation

Most Cost-Effective: GitHub + GitHub Actions + Salesforce CLI Tool Purpose Cost GitHub (or GitLab/Bitbucket) Git repository hosting Free for teams up to 5, $4/user/month for Teams plan GitHub Actions CI/CD pipeline 2,000 free minutes/month, then $0.008/minute Salesforce CLI (sf) Deploy, retrieve, test, validate Free SFDX Scanner Static code analysis (PMD) Free (Salesforce open-source) Why GitHub Actions over other tools? Cheaper than Copado ($120K+/year), Gearset ($30K+/year), or AutoRABIT ($50K+/year) More flexible than Azure DevOps for Salesforce-specific workflows Native GitHub integration — no separate tool to maintain YAML-based pipelines are version controlled alongside your code Large marketplace of reusable Actions Note on Copado/Gearset/AutoRABIT: These are Salesforce-native DevOps tools with nice UIs, org comparison features, and admin-friendly deployments. If budget allows and your team includes non-developer admins who make declarative changes, Gearset (~$30K/year for a team) is a great middle ground. But for a developer-led team comfortable with CLI and YAML, GitHub Actions is vastly more cost-effective.

### 6.2 GitHub Actions — Pipeline Setup

Directory Structure

```text
.github/
└── workflows/
    ├── validate-pr.yml          # Runs on every PR
    ├── deploy-qa.yml            # Auto-deploy to QA on merge to develop
    ├── deploy-uat.yml           # Deploy to UAT on release branch push
    ├── deploy-staging.yml       # Deploy to staging (manual trigger)
    ├── deploy-production.yml    # Deploy to production (manual approval)
    └── quick-deploy-prod.yml    # Quick deploy using validated ID
```

Core Pipeline: PR Validation

```yaml
# .github/workflows/validate-pr.yml
name: Validate Pull Request
on:
  pull_request:
    branches: [develop, main]
    paths:
      - 'force-app/**'
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        with:
          fetch-depth: 0    # Needed for diff-based deployment
      - name: Install Salesforce CLI
        uses: salesforcecli/setup-sf-cli@v1
        with:
          version: latest
      - name: Install SFDX Scanner
        run: sf plugins install @salesforce/sfdx-scanner
      - name: Run Static Analysis
        run: |
          sf scanner run --target "force-app" --format table \
            --severity-threshold 2
      - name: Authenticate to QA Org
        run: |
          echo "${{ secrets.QA_SFDX_AUTH_URL }}" > auth.txt
          sf org login sfdx-url --sfdx-url-file auth.txt --alias qa-org
          rm auth.txt
      - name: Validate Deployment (Check-Only)
        run: |
          sf project deploy start \
            --target-org qa-org \
```

Deploy to QA (On Merge to Develop) --dry-run \ --test-level RunLocalTests \ --wait 30

- name: Check Apex Test Results run: | # Pipeline fails if any test fails or code coverage < 75%
```bash
          sf apex run test --target-org qa-org \
            --test-level RunLocalTests \
            --code-coverage \
            --result-format human \
            --wait 10
```

```yaml
# .github/workflows/deploy-qa.yml
name: Deploy to QA
on:
  push:
    branches: [develop]
    paths:
      - 'force-app/**'
jobs:
  deploy-qa:
    runs-on: ubuntu-latest
    environment: QA
    steps:
      - uses: actions/checkout@v4
      - uses: salesforcecli/setup-sf-cli@v1
      - name: Authenticate to QA
        run: |
          echo "${{ secrets.QA_SFDX_AUTH_URL }}" > auth.txt
          sf org login sfdx-url --sfdx-url-file auth.txt --alias qa-org
          rm auth.txt
      - name: Deploy to QA
        run: |
          sf project deploy start \
            --target-org qa-org \
```

Deploy to Production (Manual Approval) --test-level RunLocalTests \ --wait 30

- name: Notify Team if: always() uses: slackapi/slack-github-action@v1 with: payload: | { "text": "QA Deploy ${{ job.status }}: ${{ github.event.head_commit.message }}" } env: SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK }} yaml # .github/workflows/deploy-production.yml name: Deploy to Production on: push: branches: [main] paths:
- 'force-app/**' jobs: validate-production: runs-on: ubuntu-latest environment: Production-Validate outputs: deploy-id: ${{ steps.validate.outputs.deploy-id }} steps:
- uses: actions/checkout@v4
- uses: salesforcecli/setup-sf-cli@v1
- name: Authenticate to Production run: | echo "${{ secrets.PROD_SFDX_AUTH_URL }}" > auth.txt
```bash
          sf org login sfdx-url --sfdx-url-file auth.txt --alias prod-org
          rm auth.txt
      - name: Validate (Check-Only Deploy)
```

### 6.3 Authentication Setup

For CI/CD to deploy to sandboxes and production, you need to authenticate non-interactively. Use SFDX Auth URLs: id: validate run: | RESULT=$(sf project deploy start \ --target-org prod-org \ --dry-run \ --test-level RunLocalTests \ --wait 60 \ --json) DEPLOY_ID=$(echo $RESULT | jq -r '.result.id') echo "deploy-id=$DEPLOY_ID" >> $GITHUB_OUTPUT deploy-production: needs: validate-production runs-on: ubuntu-latest environment: Production    # Requires manual approval in GitHub steps:

- uses: salesforcecli/setup-sf-cli@v1
- name: Authenticate to Production run: | echo "${{ secrets.PROD_SFDX_AUTH_URL }}" > auth.txt
```bash
          sf org login sfdx-url --sfdx-url-file auth.txt --alias prod-org
          rm auth.txt
      - name: Quick Deploy (Using Validated ID)
        run: |
          sf project deploy quick \
            --job-id ${{ needs.validate-production.outputs.deploy-id }} \
            --target-org prod-org

Security Note: For Production, use a Connected App with JWT Bearer Flow instead of auth URLs.
This is more secure for production deployments:
```

### 6.4 Delta/Incremental Deployments

For large projects, deploying the entire force-app  every time is slow. Use SFDX-Git-Delta (sgd) to deploy only what changed:

```bash
# Step 1: Authenticate manually to each org
sf org login web --alias qa-org --instance-url https://test.salesforce.com
sf org login web --alias prod-org --instance-url https://login.salesforce.com
# Step 2: Generate the auth URL
sf org display --target-org qa-org --verbose
# Copy the "Sfdx Auth Url" value
# Step 3: Store in GitHub Secrets
# Go to GitHub Repo → Settings → Secrets → Actions
# Create secrets:
#   QA_SFDX_AUTH_URL
#   UAT_SFDX_AUTH_URL
#   STAGING_SFDX_AUTH_URL
#   PROD_SFDX_AUTH_URL
bash
# Create a Connected App in Production with:
# - Digital certificate (self-signed is fine for CI/CD)
# - OAuth scope: api, web, refresh_token
# - Pre-authorized profiles
# In GitHub Actions:
sf org login jwt \
  --client-id ${{ secrets.PROD_CONNECTED_APP_ID }} \
  --jwt-key-file server.key \
  --username ${{ secrets.PROD_USERNAME }} \
  --instance-url https://login.salesforce.com \
  --alias prod-org
```

This dramatically speeds up deployments — from 15–20 minutes to 2–5 minutes for typical changes.

## 7. Back-Promotions & Environment Sync

### 7.1 What is Back-Promotion?

When you fix something in a later environment (UAT or Production) that isn't in earlier environments (QA, develop), you need to "back-promote" that change so all environments stay in sync.

### 7.2 Back-Promotion Strategy

```yaml
# In your workflow:
- name: Install sfdx-git-delta
  run: |
    echo 'y' | sf plugins install sfdx-git-delta
- name: Generate delta package
  run: |
    sf sgd source delta \
      --from "origin/main" \
      --to "HEAD" \
      --output "changed-sources/" \
      --generate-delta
- name: Deploy only changed metadata
  run: |
    sf project deploy start \
      --manifest changed-sources/package/package.xml \
      --target-org qa-org \
      --test-level RunLocalTests
Production hotfix:
  main ──────────────────► deploy to PROD
    │
    ├──► merge to develop ──► auto-deploy to QA
    │
    └──► (UAT and STAGING get it on next refresh or next release deploy)
Release branch bugfix during UAT:
  release/1.2.0 ──────────► deploy to UAT
    │
    └──► merge to develop ──► auto-deploy to QA
```

Rules:

1. EVERY change to main  must be merged back to develop . No exceptions.
2. EVERY release branch bugfix must be merged back to develop  before the release branch is closed.
3. After merging to develop , CI auto-deploys to QA — so QA is always current.
4. UAT and STAGING are refreshed from Production and then have the release branch deployed — they catch up naturally.
### 7.3 Handling Declarative Changes (Admins Making Changes in Org)

This is the trickiest part. Admins make changes in the UI (flows, page layouts, validation rules, etc.) that don't go through Git. You MUST have a process: Option A — Source of Truth is Git (Recommended): ALL changes, even declarative, must be retrieved into a feature branch and submitted via PR. Admin makes change in a dev sandbox → retrieves it with sf project retrieve start  → commits → PR. Enforce by making sandboxes read-only after deployment (not practical, but principle matters). Option B — Regular Org Snapshotting: Use Gearset or a script to periodically compare org metadata against Git and flag drift. Address drift in weekly reviews. Never let changes exist only in an org. If it's not in Git, it doesn't exist.

## 8. Mvp Definition & Phased Delivery

### 8.1 Phase Strategy

Don't try to deliver everything at once. Break it into phases: Phase 1 — Foundation + Sales Cloud MVP (Weeks 1–12) Core data model (Accounts, Contacts, Leads, Opportunities) Sales process (Lead lifecycle, Opportunity stages, Forecasting) Basic security model (Roles, Profiles, Permission Sets, OWD) Core integrations (ERP, Identity Provider / SSO) DevOps pipeline fully operational Data migration (first pass — Accounts, Contacts, historical Opportunities) Go-Live: Sales Cloud Phase 2 — Service Cloud + Knowledge + Omnichannel (Weeks 10–20) Case management (Record types, assignment rules, escalation rules) Knowledge base (Article types, data categories, publishing workflow) Omnichannel routing (Skills-based, queue-based)

Digital Engagement channels (Chat, Email-to-Case, Web-to-Case) Service Console app configuration Entitlements and Milestones (if needed) CTI integration (if telephony is in scope) Go-Live: Service Cloud Phase 3 — CPQ + Experience Cloud (Weeks 18–28) Product catalog setup (Products, Price Books, Price Rules, Discount Schedules) CPQ configuration (Quote Templates, Approval processes, Contract generation) Experience Cloud portal (Customer or Partner community) Knowledge exposed in community Self-service case creation in community CPQ Quote-to-Cash flow Go-Live: CPQ + Community Portal Phase 4 — FSL (Weeks 26–34) Service Territory setup Work Order management Scheduling and Dispatch console FSL Mobile app configuration Inventory management (if applicable) Crew and contractor scheduling GPS tracking and optimization Go-Live: Field Service Phase 5 — Data Cloud + Agentforce (Weeks 32–40) Data Cloud data streams and connectors Identity resolution setup Calculated insights and segments Activations to Sales/Service Cloud Agentforce agents (Customer-facing and internal) Prompt templates and guardrails Testing and tuning AI responses Agent deployment in Experience Cloud Go-Live: Data Cloud + AI Agents Note: Phases overlap intentionally. Start Phase 2 discovery while Phase 1 is in build.

## 9. Go-Live Checklist

Pre-Go-Live (2 Weeks Before) All UAT test cases passed and sign-off received from business

## Full regression test completed in Staging/Pre-Prod

## Data migration dry run completed successfully in Staging

Performance testing completed (load test with realistic volumes) Security review completed (sharing rules, FLS, CRUD, profiles/permission sets) Integration testing completed end-to-end with production-equivalent external systems Rollback plan documented and tested Go-live runbook created (step-by-step deployment instructions) Communication plan sent to all users (downtime window, what to expect) Training completed for all user groups Support model defined (who to contact for issues in Week 1) Monitoring and alerting set up (Event Monitoring, error log alerts) Governor limit analysis completed (API limits, storage, data skew) Go-Live Day Freeze all development activity — code freeze in effect Take Production backup (export all critical data) Deploy release to Production using validated deployment (quick deploy) Run all Apex tests in Production — confirm 100% pass Execute data migration (if first go-live) or data load scripts Execute post-deployment scripts (permission set assignments, scheduled jobs, etc.) Run smoke tests (critical business scenarios, 10–15 test cases) Enable integrations one by one and validate Set email deliverability to "All Email" Activate Omnichannel routing Confirm Experience Cloud site is active and accessible Monitor error logs for the first 2 hours Send go-live confirmation to stakeholders Post-Go-Live (Hypercare — Weeks 1–2) Dedicated support team available for immediate issue resolution Daily triage meetings to review issues Monitor adoption metrics (login rates, feature usage) Collect feedback from users Address critical bugs as hotfixes Plan Sprint 1 post-go-live for enhancements and minor fixes

## 10. Post-Go-Live Operations

## Ongoing DevOps

## Sprint cadence: 2-week sprints for feature development

Release cadence: Monthly releases to Production (or bi-weekly if stable)

Sandbox refresh: QA refreshed every sprint, UAT refreshed before each release, Staging refreshed before major releases Technical debt sprints: Every 3rd sprint, allocate 30% capacity to technical debt, test coverage improvement, and performance optimization Monitoring Setup Audit Trail: Review admin changes weekly Event Monitoring (Shield): Track API usage, login patterns, report exports Error Logging: Use a custom object or platform events to capture Apex errors. Build a dashboard. Governor Limit Monitoring: Track API call usage, storage, async job queue depth Data Cloud: Monitor data freshness, ingestion failures, identity resolution match rates Agentforce: Monitor conversation logs, escalation rates, hallucination reports Org Health Run Salesforce Optimizer quarterly Review Security Health Check monthly Archive old data to stay within storage limits (or use Big Objects / External Objects) Review sharing rules quarterly — org-wide defaults and sharing groups evolve License reconciliation: Deactivate unused licenses, reassign as headcount changes

## 11. Common Pitfalls & How To Avoid Them

Pitfall 1 — Not investing in DevOps early Symptom: Change sets, manual deployments, "it works in my sandbox" syndrome. Fix: Set up Git + CI/CD in Week 1. Non-negotiable. Pitfall 2 — Ignoring data quality during migration Symptom: Duplicate accounts, missing relationships, broken lookups in Production. Fix: Deduplicate and cleanse data BEFORE migration. Run trial loads in Staging at least 3 times. Pitfall 3 — Over-customizing when configuration works Symptom: 200 Apex classes when Flows would have sufficed. Maintenance nightmare. Fix: Follow the "clicks before code" principle. Use code only when platform limits are hit. Pitfall 4 — Profiles instead of Permission Sets Symptom: 47 profiles that are almost identical and impossible to manage. Fix: Use Permission Sets and Permission Set Groups. Assign profiles only for record type defaults and page layout assignments (or use Permission Set assignments for these too with latest features). Pitfall 5 — Hardcoding IDs, URLs, and values in Apex Symptom: Code breaks when deployed to another org because Record Type IDs differ. Fix: Use Custom Metadata Types, Custom Labels, and Named Credentials. Never hardcode anything org-specific. Pitfall 6 — Ignoring governor limits until Production Symptom: "Too many SOQL queries" in Production with real data volumes. Fix: Design for scale from Day 1. Bulkify all triggers. Test with realistic data volumes in Staging. Pitfall 7 — No change management / training Symptom: Beautiful system, nobody uses it. Users go back to spreadsheets. Fix: Invest in training, documentation, in-app guidance (Salesforce In-

App Guidance feature), and executive sponsorship. Pitfall 8 — Building Agentforce agents without clean data and processes Symptom: AI agents give wrong answers, escalate everything, users lose trust. Fix: Implement Knowledge + clean data FIRST. Then layer AI on top. AI amplifies what's already there — including mess. Pitfall 9 — Not planning for Experience Cloud licensing costs Symptom: Budget overrun because community users cost more than expected. Fix: Model usage patterns carefully. Login- based pricing can be cheaper for low-frequency users. Consider guest user access for public knowledge articles. Pitfall 10 — Deploying CPQ without a clean product catalog Symptom: Quotes are wrong, pricing rules conflict, approvals loop infinitely. Fix: Spend 2–4 weeks designing the product catalog, pricing waterfall, and discount structures BEFORE configuring CPQ. Get finance/sales ops to sign off on the pricing model first.

## Appendix A: Quick Reference Commands

```bash
# --- SFDX / SF CLI Essentials ---
# Authenticate to org
sf org login web --alias my-org --instance-url https://test.salesforce.com
# Create scratch org
sf org create scratch --definition-file config/project-scratch-def.json \
  --alias my-scratch --duration-days 14
# Retrieve metadata from org
sf project retrieve start --target-org my-org
# Deploy to org
sf project deploy start --target-org my-org --test-level RunLocalTests
# Validate (check-only deploy)
sf project deploy start --target-org my-org --dry-run --test-level RunLocalTests
# Run Apex tests
sf apex run test --target-org my-org --test-level RunLocalTests \
  --code-coverage --result-format human
# List orgs
sf org list
# Open org in browser
sf org open --target-org my-org

# Generate package.xml from org
sf project retrieve start --target-org my-org --manifest manifest/package.xml
```

## Appendix B: Github Secrets Checklist

# --- Git Essentials --- # Start a feature

```bash
git checkout develop && git pull && git checkout -b feature/JIRA-101-description
# Rebase before PR (keep history clean)
git fetch origin && git rebase origin/develop
# Merge and clean up
git checkout develop && git merge --no-ff feature/JIRA-101-description
git branch -d feature/JIRA-101-description
```

## Repository → Settings → Secrets and variables → Actions

Required secrets:

```text
├── QA_SFDX_AUTH_URL           # Auth URL for QA sandbox
├── UAT_SFDX_AUTH_URL          # Auth URL for UAT sandbox
├── STAGING_SFDX_AUTH_URL      # Auth URL for Staging sandbox
├── PROD_SFDX_AUTH_URL         # Auth URL for Production (or JWT creds below)
├── PROD_CONNECTED_APP_ID      # Connected App Consumer Key (for JWT auth)
├── PROD_USERNAME               # Deployment user in Production
├── PROD_JWT_KEY               # Private key for JWT auth (base64 encoded)
├── SLACK_WEBHOOK              # Slack notification webhook URL
└── SCANNER_LICENSE            # If using paid scanner features (optional)
```

Required environments (with protection rules):

```text
├── QA                          # Auto-deploy allowed
├── UAT                         # Requires QA lead approval
├── Staging                     # Requires architect approval
└── Production                  # Requires 2 approvals + deployment window
```

## Appendix C: Tooling Cost Summary

**Tool Purpose Annual Cost**

GitHub Teams Git hosting + Actions CI/CD ~$48/user/year (or free tier for small teams) Salesforce CLI Deployment tooling Free SFDX Scanner / PMD Static analysis Free sfdx-git-delta Delta deployments Free (open source) VS Code + Salesforce Extensions IDE Free Data Loader Data migration Free (Salesforce provided) Total DevOps Tooling ~$500–$1,500/year Compare this to: Copado: $120,000+/year Gearset: $30,000+/year AutoRABIT: $50,000+/year Flosum: $24,000+/year The GitHub Actions approach gives you 95% of the capability at 1% of the cost. This playbook was designed for a multi-cloud Salesforce implementation. Adapt phase timelines, team sizes, and tooling choices to your specific project scope and budget.
