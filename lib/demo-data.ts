import { PipelineStage } from "@prisma/client";

export const DEMO_COMPANIES = [
  { name: "Microsoft", industry: "Technology", website: "https://microsoft.com", location: "Redmond, WA", employeeCount: "221,000+", painPoints: ["Legacy system integration", "Cloud migration complexity", "Sales cycle length"] },
  { name: "Google", industry: "Technology", website: "https://google.com", location: "Mountain View, CA", employeeCount: "182,000+", painPoints: ["Data privacy compliance", "Multi-product cross-sell", "Enterprise adoption"] },
  { name: "HubSpot", industry: "SaaS", website: "https://hubspot.com", location: "Cambridge, MA", employeeCount: "7,000+", painPoints: ["Inbound lead quality", "Customer churn", "Scaling outbound"] },
  { name: "Salesforce", industry: "SaaS", website: "https://salesforce.com", location: "San Francisco, CA", employeeCount: "79,000+", painPoints: ["CRM customization", "User adoption", "Integration costs"] },
  { name: "Adobe", industry: "Software", website: "https://adobe.com", location: "San Jose, CA", employeeCount: "29,000+", painPoints: ["Subscription fatigue", "Creative workflow gaps", "Enterprise licensing"] },
  { name: "Oracle", industry: "Enterprise Software", website: "https://oracle.com", location: "Austin, TX", employeeCount: "164,000+", painPoints: ["Cloud transition", "Legacy database costs", "Competitive displacement"] },
  { name: "Shopify", industry: "E-commerce", website: "https://shopify.com", location: "Ottawa, Canada", employeeCount: "11,000+", painPoints: ["Merchant retention", "Payment processing", "International expansion"] },
  { name: "Stripe", industry: "Fintech", website: "https://stripe.com", location: "San Francisco, CA", employeeCount: "8,000+", painPoints: ["Fraud prevention", "Global compliance", "Developer experience"] },
  { name: "Atlassian", industry: "SaaS", website: "https://atlassian.com", location: "Sydney, Australia", employeeCount: "10,000+", painPoints: ["Tool sprawl", "Remote collaboration", "License optimization"] },
  { name: "Zoom", industry: "Communications", website: "https://zoom.us", location: "San Jose, CA", employeeCount: "8,000+", painPoints: ["Meeting fatigue", "Security concerns", "Competition from Teams"] },
  { name: "Slack", industry: "SaaS", website: "https://slack.com", location: "San Francisco, CA", employeeCount: "3,000+", painPoints: ["Notification overload", "Search limitations", "Enterprise governance"] },
  { name: "Notion", industry: "Productivity", website: "https://notion.so", location: "San Francisco, CA", employeeCount: "500+", painPoints: ["Enterprise security", "Template adoption", "Scaling workflows"] },
  { name: "Figma", industry: "Design", website: "https://figma.com", location: "San Francisco, CA", employeeCount: "1,500+", painPoints: ["Design-dev handoff", "Version control", "Enterprise procurement"] },
  { name: "Datadog", industry: "DevOps", website: "https://datadoghq.com", location: "New York, NY", employeeCount: "5,000+", painPoints: ["Alert fatigue", "Cost optimization", "Multi-cloud monitoring"] },
  { name: "Snowflake", industry: "Data", website: "https://snowflake.com", location: "Bozeman, MT", employeeCount: "6,000+", painPoints: ["Query costs", "Data governance", "Skill gap"] },
  { name: "Databricks", industry: "Data/AI", website: "https://databricks.com", location: "San Francisco, CA", employeeCount: "6,000+", painPoints: ["ML ops complexity", "Data silos", "Talent shortage"] },
  { name: "Twilio", industry: "Communications", website: "https://twilio.com", location: "San Francisco, CA", employeeCount: "7,000+", painPoints: ["API reliability", "Compliance", "Customer support scale"] },
  { name: "MongoDB", industry: "Database", website: "https://mongodb.com", location: "New York, NY", employeeCount: "4,500+", painPoints: ["Migration from SQL", "Atlas costs", "Performance tuning"] },
  { name: "Cloudflare", industry: "Infrastructure", website: "https://cloudflare.com", location: "San Francisco, CA", employeeCount: "3,500+", painPoints: ["DDoS attacks", "Edge computing adoption", "Enterprise sales cycle"] },
  { name: "Canva", industry: "Design", website: "https://canva.com", location: "Sydney, Australia", employeeCount: "4,000+", painPoints: ["Brand consistency", "Enterprise templates", "Localization"] },
  { name: "Monday.com", industry: "Project Management", website: "https://monday.com", location: "Tel Aviv, Israel", employeeCount: "2,000+", painPoints: ["Workflow complexity", "User onboarding", "Integration gaps"] },
  { name: "Asana", industry: "Productivity", website: "https://asana.com", location: "San Francisco, CA", employeeCount: "1,800+", painPoints: ["Cross-team visibility", "Goal tracking", "Reporting limitations"] },
  { name: "Zendesk", industry: "Customer Support", website: "https://zendesk.com", location: "San Francisco, CA", employeeCount: "6,000+", painPoints: ["Ticket volume", "AI deflection", "Agent burnout"] },
  { name: "ServiceNow", industry: "Enterprise IT", website: "https://servicenow.com", location: "Santa Clara, CA", employeeCount: "22,000+", painPoints: ["Implementation time", "Customization costs", "Change management"] },
  { name: "Workday", industry: "HR Tech", website: "https://workday.com", location: "Pleasanton, CA", employeeCount: "18,000+", painPoints: ["Payroll integration", "Analytics adoption", "Global compliance"] },
  { name: "Splunk", industry: "Security", website: "https://splunk.com", location: "San Francisco, CA", employeeCount: "8,000+", painPoints: ["Log volume costs", "SIEM complexity", "Threat detection gaps"] },
  { name: "Okta", industry: "Identity", website: "https://okta.com", location: "San Francisco, CA", employeeCount: "5,500+", painPoints: ["SSO adoption", "MFA friction", "Breach response"] },
  { name: "CrowdStrike", industry: "Cybersecurity", website: "https://crowdstrike.com", location: "Austin, TX", employeeCount: "8,500+", painPoints: ["Endpoint coverage", "False positives", "Incident response time"] },
  { name: "Palantir", industry: "Data Analytics", website: "https://palantir.com", location: "Denver, CO", employeeCount: "3,800+", painPoints: ["Deployment complexity", "Data integration", "Government sales cycles"] },
  { name: "UiPath", industry: "RPA", website: "https://uipath.com", location: "New York, NY", employeeCount: "4,000+", painPoints: ["Bot maintenance", "Process discovery", "ROI measurement"] },
  { name: "DocuSign", industry: "Legal Tech", website: "https://docusign.com", location: "San Francisco, CA", employeeCount: "7,500+", painPoints: ["Contract workflow", "Compliance tracking", "Integration with CRM"] },
  { name: "Box", industry: "Cloud Storage", website: "https://box.com", location: "Redwood City, CA", employeeCount: "2,800+", painPoints: ["File governance", "Collaboration security", "Migration from SharePoint"] },
  { name: "Dropbox", industry: "Cloud Storage", website: "https://dropbox.com", location: "San Francisco, CA", employeeCount: "3,000+", painPoints: ["Enterprise adoption", "Sync conflicts", "Competitive pressure"] },
  { name: "Airbnb", industry: "Travel", website: "https://airbnb.com", location: "San Francisco, CA", employeeCount: "6,800+", painPoints: ["Host retention", "Regulatory compliance", "Trust & safety"] },
  { name: "Uber", industry: "Transportation", website: "https://uber.com", location: "San Francisco, CA", employeeCount: "32,000+", painPoints: ["Driver supply", "Regulatory hurdles", "Profitability pressure"] },
  { name: "Lyft", industry: "Transportation", website: "https://lyft.com", location: "San Francisco, CA", employeeCount: "4,500+", painPoints: ["Market share", "Unit economics", "Rider acquisition"] },
  { name: "DoorDash", industry: "Food Delivery", website: "https://doordash.com", location: "San Francisco, CA", employeeCount: "8,600+", painPoints: ["Restaurant churn", "Delivery costs", "Market expansion"] },
  { name: "Coinbase", industry: "Crypto", website: "https://coinbase.com", location: "Remote", employeeCount: "4,500+", painPoints: ["Regulatory uncertainty", "User trust", "Trading volume"] },
  { name: "Robinhood", industry: "Fintech", website: "https://robinhood.com", location: "Menlo Park, CA", employeeCount: "3,800+", painPoints: ["User engagement", "Regulatory compliance", "Revenue diversification"] },
  { name: "Plaid", industry: "Fintech", website: "https://plaid.com", location: "San Francisco, CA", employeeCount: "1,200+", painPoints: ["Bank partnerships", "Data security", "API reliability"] },
  { name: "Brex", industry: "Fintech", website: "https://brex.com", location: "San Francisco, CA", employeeCount: "1,500+", painPoints: ["Startup churn", "Enterprise expansion", "Spend management"] },
  { name: "Ramp", industry: "Fintech", website: "https://ramp.com", location: "New York, NY", employeeCount: "800+", painPoints: ["Expense policy enforcement", "Vendor management", "Accounting integration"] },
  { name: "Gong", industry: "Sales Tech", website: "https://gong.io", location: "San Francisco, CA", employeeCount: "1,800+", painPoints: ["Call recording compliance", "Coaching at scale", "CRM integration"] },
  { name: "Outreach", industry: "Sales Tech", website: "https://outreach.io", location: "Seattle, WA", employeeCount: "1,400+", painPoints: ["Sequence fatigue", "Deliverability", "Rep adoption"] },
  { name: "Salesloft", industry: "Sales Tech", website: "https://salesloft.com", location: "Atlanta, GA", employeeCount: "1,200+", painPoints: ["Cadence optimization", "Data quality", "Multi-channel orchestration"] },
  { name: "Clari", industry: "Revenue Intelligence", website: "https://clari.com", location: "Sunnyvale, CA", employeeCount: "900+", painPoints: ["Forecast accuracy", "Pipeline visibility", "Deal inspection"] },
  { name: "6sense", industry: "ABM", website: "https://6sense.com", location: "San Francisco, CA", employeeCount: "1,000+", painPoints: ["Intent data quality", "Account prioritization", "Marketing-sales alignment"] },
  { name: "Demandbase", industry: "ABM", website: "https://demandbase.com", location: "San Francisco, CA", employeeCount: "800+", painPoints: ["Account identification", "Personalization at scale", "ROI attribution"] },
  { name: "ZoomInfo", industry: "Sales Intelligence", website: "https://zoominfo.com", location: "Vancouver, WA", employeeCount: "3,500+", painPoints: ["Data accuracy", "Contact coverage", "Integration complexity"] },
  { name: "Apollo.io", industry: "Sales Intelligence", website: "https://apollo.io", location: "San Francisco, CA", employeeCount: "500+", painPoints: ["Email deliverability", "Data enrichment", "Sequence management"] },
];

const FIRST_NAMES = ["James", "Sarah", "Michael", "Emily", "David", "Jessica", "Robert", "Ashley", "William", "Amanda", "Richard", "Jennifer", "Joseph", "Elizabeth", "Thomas", "Michelle", "Christopher", "Lisa", "Daniel", "Karen", "Matthew", "Nancy", "Anthony", "Betty", "Mark", "Sandra", "Donald", "Dorothy", "Steven", "Carol", "Andrew", "Ruth", "Paul", "Sharon", "Joshua", "Laura", "Kevin", "Emma", "Brian", "Olivia", "George", "Sophia", "Timothy", "Isabella", "Ronald", "Mia", "Edward", "Charlotte", "Jason", "Amelia"];

const LAST_NAMES = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker", "Young", "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores", "Green", "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell", "Mitchell", "Carter", "Roberts"];

const TITLES = [
  "VP of Sales", "Director of Sales", "Head of Revenue", "Chief Revenue Officer",
  "Sales Manager", "Account Executive", "Senior Account Executive", "Enterprise Account Executive",
  "VP of Marketing", "Director of Marketing", "Head of Growth", "CMO",
  "VP of Engineering", "Director of Engineering", "CTO", "VP of Product",
  "Head of Business Development", "Director of Partnerships", "Sales Operations Manager",
  "Revenue Operations Manager", "SDR Manager", "Head of Customer Success",
];

const BUYING_SIGNALS = [
  "Visited pricing page 3x this week",
  "Downloaded whitepaper on sales automation",
  "Attended webinar on AI in sales",
  "Job posting for Sales Ops role",
  "Recent funding round announced",
  "Expanded to new market segment",
  "Current contract expiring in 90 days",
  "Engaged with competitor content",
  "Requested product demo",
  "Added to Sales Navigator saved list",
  "Company growing 40% YoY",
  "New CRO hired last quarter",
  "Active on G2 comparison pages",
  "Team size doubled in 12 months",
  "Published RFP for sales tools",
];

const STAGES: PipelineStage[] = ["NEW", "QUALIFIED", "CONTACTED", "MEETING", "PROPOSAL", "WON", "LOST"];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomScore(): number {
  return Math.floor(Math.random() * 55) + 35; // 35-90
}

export function generateLeads(count: number, companyNames: string[]) {
  const leads = [];
  const usedEmails = new Set<string>();

  for (let i = 0; i < count; i++) {
    const firstName = randomItem(FIRST_NAMES);
    const lastName = randomItem(LAST_NAMES);
    const companyName = companyNames[i % companyNames.length];
    const title = randomItem(TITLES);
    const emailBase = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${companyName.toLowerCase().replace(/[^a-z]/g, "")}.com`;
    let email = emailBase;
    let suffix = 1;
    while (usedEmails.has(email)) {
      email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${suffix}@${companyName.toLowerCase().replace(/[^a-z]/g, "")}.com`;
      suffix++;
    }
    usedEmails.add(email);

    const signals = Array.from({ length: 3 }, () => randomItem(BUYING_SIGNALS));
    const uniqueSignals = [...new Set(signals)];

    leads.push({
      firstName,
      lastName,
      title,
      email,
      linkedinUrl: `https://linkedin.com/in/${firstName.toLowerCase()}-${lastName.toLowerCase()}`,
      leadScore: randomScore(),
      buyingSignals: JSON.stringify(uniqueSignals),
      pipelineStage: randomItem(STAGES),
      companyName,
    });
  }
  return leads;
}

export const SALES_NAVIGATOR_DEMO_LEADS = generateLeads(40, DEMO_COMPANIES.slice(0, 10).map((c) => c.name));
