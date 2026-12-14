/* ===== Session 1.1: compare tab, hands-on lab, checkpoint quiz (part D) ===== */
(function () {
  var M = window.COURSE.modules.s1;

  /* demand on match day, thousand events/s per hour (illustrative) */
  var D = [1.2, 0.8, 0.6, 0.5, 0.5, 0.6, 1.0, 1.5, 2.0, 2.2, 2.4, 2.8, 3.0, 3.0, 3.2, 3.8, 5.0, 8.0, 18, 34, 41, 38, 12, 3];
  M.compare = {
    elastic: {
      title: "Match day: demand vs capacity",
      sub: "Thousand play events per second, by hour (IST). Illustrative numbers.",
      hours: D.map(function (_, i) { return i; }),
      series: [
        { id: "demand", name: "Demand", color: "var(--c-req)", values: D },
        { id: "onprem", name: "On-prem, fixed", color: "var(--c-write)", values: D.map(function () { return 25; }), dash: "6 4" },
        { id: "cloud", name: "Cloud, autoscaled", color: "var(--c-resp)", values: D.map(function (d) { return Math.max(10, Math.ceil(d / 0.8 / 2.5) * 2.5); }) }
      ],
      read: "On-prem was sized for 25k/s: it sits mostly idle all day, then falls short from 20:00 to 22:00, exactly during the final. Cloud capacity follows demand, so you pay for the peak only while it lasts."
    },
    grid: {
      layers: ["Data and access", "Application", "Runtime and middleware", "Operating system", "Virtualisation", "Servers and storage", "Physical network", "Data centre building"],
      cols: ["On-prem", "IaaS", "PaaS", "SaaS"],
      /* Y = you, P = provider, S = shared */
      cells: [
        ["Y", "Y", "Y", "Y"],
        ["Y", "Y", "Y", "P"],
        ["Y", "Y", "P", "P"],
        ["Y", "Y", "P", "P"],
        ["Y", "P", "P", "P"],
        ["Y", "P", "P", "P"],
        ["Y", "P", "P", "P"],
        ["Y", "P", "P", "P"]
      ],
      note: "Network controls and identity are shared in IaaS and PaaS: the provider gives you the tools (firewalls, private endpoints, roles), and configuring them is yours. The top row never moves."
    },
    tables: [
      { title: "Service models side by side",
        head: ["Model", "You manage", "Provider manages", "Azure", "AWS", "Streaming data example"],
        rows: [
          ["IaaS", "OS, runtime, app, data, access", "Building, hardware, virtualisation", "Virtual Machines, Managed Disks, VNet", "EC2, EBS, VPC", "A VM running your own Airflow or Kafka"],
          ["PaaS", "Code or pipelines, data, config, access", "Plus OS, runtime, patching, backups, HA", "Azure SQL, Data Factory, Functions, ADLS Gen2", "RDS, Glue, Lambda, S3", "Managed DB for play events; ADF copy job to the lake"],
          ["SaaS", "Data, users, sharing, settings", "The whole application", "Microsoft Fabric, Power BI, M365", "QuickSight, WorkMail", "Viewing dashboard in Fabric or Power BI"]
        ] },
      { title: "Region vs zone vs edge",
        head: ["Thing", "What it is", "Protects against / used for", "Azure example", "AWS example"],
        rows: [
          ["Region", "A geography with several data centres", "Data residency, latency; a second region is for DR", "Central India (Pune), South India", "ap-south-1 Mumbai, ap-south-2 Hyderabad"],
          ["Availability zone", "A separate site in a region with its own power, cooling, network", "A data-centre failure", "centralindia zones 1, 2, 3", "ap-south-1a, 1b, 1c"],
          ["Edge location", "Small site near users", "Caching video, DNS, fast entry to the provider network", "Azure Front Door POPs", "CloudFront edge locations"]
        ] },
      { title: "Resilience patterns",
        head: ["Pattern", "RTO", "RPO", "Relative cost", "Use when"],
        rows: [
          ["Single zone", "Hours, until the site is back", "Possibly large", "1×", "Dev, test, labs"],
          ["Multi-zone (HA)", "Seconds to minutes", "About 0 with sync copies", "~1.3 to 2×", "Default for production"],
          ["Backup and restore to region 2", "Hours to a day", "Hours (last backup)", "Low extra", "Internal tools, reports"],
          ["Warm standby in region 2", "Minutes to hours", "Minutes (async)", "~1.3 to 1.6×", "Important services with agreed RTO"],
          ["Active-active, 2 regions", "Near zero", "Near zero to seconds", "~2× or more", "Revenue-critical, global"]
        ] },
      { title: "Roles in cloud work",
        head: ["Role", "Main job", "Daily tools", "For you"],
        rows: [
          ["Cloud engineer", "Build and run the platform: networks, compute, storage, identity, cost", "Portal, CLI, Terraform or Bicep, monitoring", "Core of this course"],
          ["Cloud architect", "Design end-to-end solutions and standards", "Diagrams, reference architectures, reviews", "Later in career"],
          ["DevOps / platform engineer", "CI/CD, templates, self-service for teams", "GitHub Actions, Azure DevOps, Kubernetes", "Learn the basics"],
          ["SRE", "Reliability, SLOs, incident response", "Monitoring, alerting, runbooks", "Learn the ideas"],
          ["Cloud security engineer", "Identity, policy, threat detection", "Entra ID, IAM, Defender, GuardDuty", "Session 1.4 basics"],
          ["Data engineer (cloud)", "Pipelines, lakes, warehouses on the platform", "ADF, Fabric, Databricks, Glue, SQL, Python", "Your target, with cloud depth"],
          ["FinOps analyst", "Cost visibility and optimisation", "Cost Management, Cost Explorer, BI", "Your analytics skills fit here"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1.1 · Budget first, then regions, zones and zone-redundant storage",
    time: "about 30 minutes · cost about ₹0 if you clean up the same day",
    intro: "You will set a budget alert, look at real regions and zones from the command line, create one storage account with zone-redundant storage, check its settings against the shared-responsibility line, and delete everything. Azure now; the AWS version comes in Part 3.",
    steps: [
      { t: "Account", body: "Sign up for an Azure free account (needs a phone number and a card for identity checks). New accounts usually get trial credit for 30 days plus some free services for 12 months; the offer changes, so read the sign-up page. No card? Use the free Microsoft Learn sandbox in any module that offers one, or just do steps 3 and 7 by reading, and do this lab later." },
      { t: "Budget alert, before anything else", body: "Portal → Cost Management → Budgets → Add. Scope: your subscription. Amount: ₹500 per month. Alerts at 50%, 80% and 100% of actual cost to your email. This takes two minutes and is the single most important cloud habit." },
      { t: "Open Cloud Shell", body: "Click the >_ icon at the top of the portal and choose Bash. If asked about storage, pick the option that needs no storage account (ephemeral session)." },
      { t: "See regions and zones", body: "List regions, find Central India's pair, and check which zones a small VM size is offered in.",
        code: "az account list-locations --query \"[?metadata.regionType=='Physical'].{name:name, display:displayName, pair:metadata.pairedRegion[0].name}\" -o table | head -30\n\naz vm list-skus --location centralindia --size Standard_B1s \\\n  --query \"[].{size:name, zones:locationInfo[0].zones}\" -o table" },
      { t: "Create a resource group and ZRS storage", body: "One resource group per lab makes clean-up one command. The storage account name must be globally unique, 3 to 24 lowercase letters and digits. If ZRS is not offered for your choice, use Standard_LRS and note the difference.",
        code: "az group create -n rg-cloud-s11 -l centralindia --tags course=cloud session=1.1\n\nSA=stcloud$RANDOM$RANDOM\naz storage account create -n $SA -g rg-cloud-s11 -l centralindia \\\n  --sku Standard_ZRS --kind StorageV2 \\\n  --allow-blob-public-access false --min-tls-version TLS1_2" },
      { t: "Read it like an engineer", body: "Check redundancy, location, secondary location and the public-access setting. With ZRS the secondary is empty. Question for chat: what would secondaryLocation say with Standard_GRS?",
        code: "az storage account show -n $SA -g rg-cloud-s11 \\\n  --query \"{sku:sku.name, primary:primaryLocation, secondary:secondaryLocation, publicBlob:allowBlobPublicAccess, tls:minimumTlsVersion}\" -o table" },
      { t: "Draw the line", body: "In the portal, open the storage account → Settings → Configuration. Find 'Allow Blob anonymous access' (off) and 'Minimum TLS version'. Write down three settings on this page that are your responsibility, and one thing on the Overview page that is Microsoft's." },
      { t: "Clean up", body: "Delete the resource group, then confirm it is gone. Keep the budget; it costs nothing.",
        code: "az group delete -n rg-cloud-s11 --yes --no-wait\naz group list -o table   # rg-cloud-s11 should disappear within a few minutes" }
    ],
    done: "Send in chat: the paired region for centralindia, which zones Standard_B1s showed, your three customer-side settings, and confirmation that the group is deleted."
  };

  M.quiz = {
    pass: 5,
    items: [
      { q: "A team runs Spark on Azure VMs they built themselves. A critical Linux vulnerability is announced. Who must patch?",
        options: ["Microsoft", "The team", "Nobody, VMs are immutable"], answer: 1,
        explain: "VMs are IaaS; the operating system is the customer's. On a PaaS service like Databricks or Synapse, the provider patches the platform." },
      { q: "Which design keeps working if one data-centre building in Central India fails?",
        options: ["All resources in zone 1 with daily backups", "VMs in zones 1 and 2, zone-redundant DB and ZRS storage", "One very large VM"], answer: 1,
        explain: "Only resources spread across zones survive a zone failure, and that must include the stateful ones: database and storage." },
      { q: "Your storage uses geo-redundant replication to South India. Central India has an outage. What is the realistic RPO?",
        options: ["Zero", "Typically minutes, because geo copies are asynchronous", "Exactly one hour"], answer: 1,
        explain: "Geo-replication is asynchronous. Azure says it typically completes within 15 minutes but gives no SLA on that time." },
      { q: "Which is the customer's responsibility in Microsoft Fabric?",
        options: ["Patching the Spark runtime", "Workspace roles and who a report is shared with", "Replacing failed disks"], answer: 1,
        explain: "Fabric is SaaS. Microsoft runs the platform; you own data, identities, access and sharing." },
      { q: "Which is NOT a usual reason for choosing a region?",
        options: ["Where the data is allowed to live", "Latency to users", "Which region your laptop is set to"], answer: 2,
        explain: "Data rules, latency, service availability and price decide the region. Your laptop's locale is irrelevant." },
      { q: "You finish a lab at midnight. What is the safest clean-up?",
        options: ["Stop the VMs", "Delete the lab's resource group and check it is gone", "Leave it; the free credit covers it"], answer: 1,
        explain: "Stopped VMs can still bill for disks and public IPs. Deleting the whole resource group removes everything the lab created. The budget alert is your safety net, not your plan." }
    ]
  };
})();
