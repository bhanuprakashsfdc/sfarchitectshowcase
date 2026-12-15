const CATEGORY_GROUPS = {
  'Salesforce Fundamentals & Admin': [
    'Data Model & Objects',
    'Reports & Dashboards',
    'Salesforce Fundamentals'
  ],
  'Data & Analytics': [
    'Data and Migration',
    'Large Data Volumes',
    'Large Numbers of Users'
  ],
  'Apex & SOQL': [
    'Apex Architecture',
    'Apex, LWC, and Flow',
    'Asynchronous Apex',
    'Coding Round Drills',
    'OOP, SOLID & Testing',
    'SOQL'
  ],
  'Lightning & Flow': [
    'LWC Data & Communication',
    'LWC Fundamentals',
    'LWC Performance',
    'Practical LWC Scenarios',
    'Salesforce Flow'
  ],
  'Security & Governance': [
    'Integration Security & Authentication',
    'Salesforce Security',
    'Security'
  ],
  'Integrations & APIs': [
    'External Integrations',
    'Field Service Integration',
    'Integration Fundamentals',
    'Integration Reliability & Recovery',
    'MuleSoft & Middleware',
    'Platform Events & CDC',
    'Practical Integration Scenarios',
    'Salesforce APIs',
    'Salesforce Integration Patterns'
  ],
  'Sales Cloud & Revenue': [
    'Revenue Cloud',
    'Sales Cloud',
    'Sales, Service & Experience Cloud'
  ],
  'Service Cloud & Field Service': [
    'Email-to-Case',
    'Field Service Mobile',
    'Field Service Scheduling',
    'Salesforce Field Service',
    'Service Cloud',
    'Service Cloud Routing'
  ],
  'Experience & Knowledge': [
    'Experience Cloud',
    'Salesforce Knowledge'
  ],
  'Commerce & Marketing': [
    'Commerce Cloud',
    'Marketing Cloud'
  ],
  'Industry Clouds': [
    'Financial Services Cloud',
    'Health Cloud',
    'Life Sciences Cloud',
    'Manufacturing Cloud',
    'OMS, Service & NPSP'
  ],
  'Agentforce & Data Cloud': [
    'Agentforce',
    'Agentforce & Data Cloud',
    'AI Orchestration',
    'Data Cloud'
  ],
  'DevOps & Operations': [
    'DevOps',
    'Production Support',
    'Salesforce DevOps'
  ],
  'Architecture & Leadership': [
    'Architecture Governance',
    'Architecture Leadership',
    'Architecture Roles',
    'Behavioral',
    'Current Project',
    'Current Role',
    'Enterprise Architecture Experience',
    'Enterprise Architecture Scenarios',
    'Introduction',
    'Multi-Cloud Architecture',
    'Multiple Salesforce Orgs',
    'Project Experience',
    'Requirements & Solution Design',
    'Scenario Practice',
    'Solution Architecture',
    'AI-Assisted Development & Leadership'
  ]
}

const categoryGroupByName = new Map()

for (const [group, categories] of Object.entries(CATEGORY_GROUPS)) {
  categoryGroupByName.set(group, group)
  for (const category of categories) {
    categoryGroupByName.set(category, group)
  }
}

export const normalizeInterviewCategory = category =>
  categoryGroupByName.get(category) || category

export const INTERVIEW_CATEGORY_GROUPS = Object.keys(CATEGORY_GROUPS)
