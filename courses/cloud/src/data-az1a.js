/* ===== Session 2.1 (Azure): module + scene (part A). Owned by the Part 2 thread. ===== */
window.COURSE.modules.az1 = {
  id: "az1",
  label: "Session 2.1",
  duration: "about 45 minutes plus a 40-minute lab",
  title: "Subscriptions, management groups, resource groups",
  subtitle: "Landing the OTT data platform on Azure before IPL season",
  scenario: "StreamCo (an illustrative OTT company) is moving its viewing-analytics platform to Azure before IPL season. You are the data platform engineer. Before any pipeline exists you set up where things live: a management group for data, a prod and a dev subscription, and a resource group for the raw-events lake. We follow your two deployment requests through Azure Resource Manager, watch every check it makes on the way down the hierarchy, then add a lock and a budget and see the cost land next morning.",
  fits: "First Azure session. Session 1.1 gave you regions, zones and shared responsibility, and Session 1.5 created the match-night platform into one resource group with Terraform; here you meet the containers every Azure resource lives in. Session 2.2 (Entra ID and RBAC) explains the role assignments you see inherited here, 2.11 automates all of this with Bicep and Terraform, and 2.12 scales the policies. Every later lab starts with the habits from this one: right subscription, own resource group, tags, budget, clean-up.",
  whyDefault: "Every Azure request, from a portal click to a Terraform apply, goes through one front door (Azure Resource Manager) and is checked against a hierarchy of scopes. Once you can see that path, permission errors, policy denials, missing resources and surprise bills all become readable.",
  goal: [
    "Draw the Azure hierarchy (tenant, root management group, management groups, subscriptions, resource groups, resources) and say what you attach at each scope: RBAC, Policy, budgets, locks, tags",
    "Trace one deployment through Azure Resource Manager and name each check: token, RBAC, Policy, subscription state, provider registration, quota, then the resource provider",
    "Design a subscription and resource-group layout for a streaming data platform and defend it on blast radius, billing and limits",
    "Create, tag, lock, budget and clean up a resource group from both the portal and the az CLI, and fix the five most common errors from their codes"
  ],
  essential: [
    ["Essential", "Hierarchy and inheritance: RBAC and Policy flow down from management group to resource; tags do not"],
    ["Essential", "Subscription = billing, quota and access boundary. Resource group = lifecycle container (deploy, secure, delete together)"],
    ["Essential", "Azure Resource Manager is the control plane: every create, update and delete goes through it, and it writes the Activity log"],
    ["Essential", "Check your CLI context (az account show) before any write; budget alert before any resource"],
    ["Essential", "Locks: CanNotDelete vs ReadOnly, and that locks apply even to Owners"],
    ["Good to know", "Resource providers and registration, ARM throttling (429), default limits such as 980 resource groups per subscription"],
    ["Good to know", "Cloud Adoption Framework landing zones: platform vs application landing-zone subscriptions"],
    ["Optional now", "Billing accounts, EA/MCA enrollment structure, subscription vending automation"]
  ],
  recall: [
    { q: "From 1.1: StreamCo's ingest VMs sit in zones 1 and 2 of Central India. What does that protect against, and what does it not?",
      options: ["Protects against a data-centre failure, not a whole-region outage", "Protects against a region outage, not a zone failure", "Protects against both"], answer: 0,
      explain: "Zones are separate sites inside one region. A regional outage takes all of them; only a second region (South India here) covers that. Re-teach: zone = building, region = city." },
    { q: "From 1.1: under shared responsibility, which is always the customer's, even in SaaS?",
      options: ["Patching the hypervisor", "Data, identities and access", "Replacing failed disks"], answer: 1,
      explain: "The provider secures the cloud, you secure what you put in it. Today that becomes concrete: role assignments, policies and locks are settings you own." },
    { q: "From 1.1 lab: what is the safest way to make sure a lab leaves nothing billing?",
      options: ["Stop every VM", "Put the lab in its own resource group and delete the group", "Rely on the free credit"], answer: 1,
      explain: "A resource group is a lifecycle container; deleting it deletes everything inside. Today you learn why that works, and the one thing (a lock) that stops it." },
    { q: "From 1.1: Central India's paired region is...",
      options: ["West India", "South India", "East Asia"], answer: 1,
      explain: "Central India pairs with South India. That matters today because a GRS storage account in your prod subscription copies data there, and an 'allowed locations' policy must allow both." }
  ],
  preCheck: [
    { q: "Your Contributor role is assigned on a management group two levels above a subscription. Can you create a resource group in that subscription?",
      options: ["Yes, role assignments are inherited by every scope below", "No, roles must be assigned on the subscription itself", "Only if you are also a Global Administrator"], answer: 0,
      explain: "Azure RBAC is inherited downward: management group, then subscription, then resource group, then resource. That is exactly why management groups exist." },
    { q: "A resource group is in Central India. Can it contain a storage account in South India?",
      options: ["No, everything in a group shares its region", "Yes, the group's location only says where its metadata is stored", "Only for storage accounts"], answer: 1,
      explain: "A resource group's location is where Azure stores the group's metadata. Resources inside can be in other regions. Teams usually keep them aligned to avoid confusion." },
    { q: "You put tag cost-centre=analytics on a resource group. Does the storage account inside get the tag?",
      options: ["Yes, tags inherit like RBAC", "No, tags do not inherit unless a policy or your code adds them", "Only after 24 hours"], answer: 1,
      explain: "Tags are not inherited. Use an Azure Policy with the Modify effect (for example 'Inherit a tag from the resource group if missing') or set tags in Bicep or Terraform. Cost Management can also apply tag inheritance for cost reporting." }
  ],
  analogy: {
    text: "Think of StreamCo as a company renting floors in a business park. The Entra tenant is the company's ID-card system. Management groups are departments (Data, Platform, Security) whose rules every team in them must follow: 'only build in India', 'every room needs an owner label'. A subscription is a cost centre with its own budget, bill and room limits. A resource group is one project room: everything for the raw-events lake sits there, and when the project ends you empty the room in one go. Azure Resource Manager is the facilities desk: every request to build, change or demolish anything goes through it, and it checks your ID, your department's rules and the room's limits before it calls the contractor (the resource provider).",
    breaksWhen: "Real departments have one manager; in Azure, permissions and policies add up from every level above, and a deny anywhere wins. Real rooms are in one building; a resource group can hold resources from different regions. And a facilities desk does not usually rate-limit you: ARM does, per subscription."
  },
  overview: {
    simple: "Everything you create in Azure lives in a set of nested boxes. At the top is your organisation's Entra tenant. Inside it, management groups group subscriptions so you can set rules once for many of them. A subscription is where billing, limits and access are separated, for example one for production and one for development. Inside a subscription, resource groups hold the resources that belong together and are created and deleted together. Every request to create or change something goes through Azure Resource Manager, which checks who you are, whether you are allowed, and whether the rules above allow it.",
    detailed: "Azure Resource Manager (ARM, management.azure.com) is the control plane for all Azure resources. A request carries an Entra access token; ARM authorizes it against role assignments at the target scope or any parent scope, evaluates Azure Policy assignments inherited from management groups and the subscription (deny, audit, modify, append, deployIfNotExists), checks the subscription is enabled, that the resource provider namespace (for example Microsoft.Storage) is registered and that quotas allow it, then forwards it to the resource provider, which does the work, often asynchronously (201, or 202 with a status URL to poll). Every write is recorded in the subscription's Activity log (kept 90 days). Management groups can nest up to six levels below the tenant root group; a subscription has exactly one parent. A subscription can hold up to 980 resource groups; a resource group cannot nest. Locks (CanNotDelete, ReadOnly) apply to everyone including Owners and are inherited downward. Data-plane calls (reading a blob, querying a database) go to the service's own endpoint, not through ARM, and need data roles (Session 2.2).",
    interview: "I design the hierarchy around how the organisation governs, not how the org chart looks: a few management-group levels (platform, landing zones split into prod and non-prod, sandbox), policy and RBAC assigned as high as makes sense so they are inherited, and subscriptions as the unit of isolation and billing, usually per workload and environment, which also spreads ARM throttling and quota limits. Resource groups follow lifecycle: things deployed and deleted together go together. Then the guardrails: allowed locations and required tags as policy at the management group, CanNotDelete locks on stateful prod groups, budgets at management-group and subscription scope with forecast alerts. And I always say the trade-off: too many subscriptions means more networking and identity plumbing; too few means a large blast radius and noisy-neighbour limits."
  },
  tradeoffs: [
    "One subscription for everything vs one per environment or workload: simpler networking and fewer moving parts vs smaller blast radius, clear billing, separate quotas and throttling budgets",
    "Deep management-group tree vs flat: fine-grained policy vs complexity; Microsoft's landing-zone guidance keeps it to about 3 to 4 levels",
    "Resource group per workload vs per resource type: lifecycle-aligned deletes and RBAC vs grouping by team skills (usually wrong)",
    "CanNotDelete vs ReadOnly locks: protects against accidents with little friction vs also blocks changes and some reads that need POST, such as listing storage keys",
    "Policy Deny vs Audit: hard stop that can break pipelines on day one vs visibility first, then enforce"
  ],
  facts: {
    problem: "Without structure, a data platform turns into one subscription with hundreds of resources nobody owns: you cannot tell who pays for what, cannot give a team access to only their part, and one wrong delete or one runaway job affects everything.",
    useWhen: "Always. Every Azure resource sits in a resource group in a subscription. Management groups pay off once you have more than one or two subscriptions or need rules that apply to all of them.",
    avoidWhen: "Avoid splitting into many subscriptions before you need it (each one needs networking, identity and budget set-up), and avoid nesting management groups deeper than your policies require.",
    numbers: "E.G. limits, check current docs: management groups up to 6 levels below root, 10,000 per tenant · 980 resource groups per subscription · 50 tags per resource · 250 storage accounts per region per subscription by default · ARM writes throttled per subscription (token bucket, about 10/s sustained) · Activity log kept 90 days · cost data lands in about 8 to 24 hours.",
    tools: "Azure portal (Management groups, Subscriptions, Resource groups, Cost Management, Policy blades), az CLI (az account, az group, az lock, az tag, az provider, az policy, az consumption budget), Azure Resource Graph, Bicep, Terraform azurerm provider.",
    failsHow: "Deploying into the wrong subscription because of CLI context; RequestDisallowedByPolicy from an allowed-locations policy; MissingSubscriptionRegistration on a new subscription; AuthorizationFailed because a role sits on the wrong scope; ScopeLocked when a pipeline tries to delete; 429 TooManyRequests from chatty automation.",
    aws: "Management groups ≈ AWS Organizations organizational units (OUs) · subscription ≈ AWS account · resource group has no exact match (closest: tags and CloudFormation stacks) · Azure Policy ≈ Service Control Policies plus AWS Config rules · locks ≈ termination protection and SCP denies (covered in Part 3)."
  },
  layers: { people: ["eng", "entra"], net: ["arm", "rp"], compute: ["mg", "sub", "dev", "rg"], data: ["sa", "log", "cost"] },
  seqOrder: ["eng", "entra", "arm", "mg", "sub", "rg", "rp", "sa", "log", "cost", "dev"],
  zones: [
    { id: "mgz", x: 300, y: 14, w: 568, h: 502, label: "TENANT ROOT GROUP › MG-STREAMCO › MG-DATA", cls: "region" },
    { id: "subp", x: 452, y: 40, w: 408, h: 298, label: "SUBSCRIPTION · SUB-OTT-DATA-PROD", cls: "az" },
    { id: "rgz", x: 604, y: 186, w: 252, h: 146, label: "RESOURCE GROUP · RG-OTT-INGEST-PROD", cls: "az" },
    { id: "subd", x: 452, y: 352, w: 408, h: 156, label: "SUBSCRIPTION · SUB-OTT-DATA-DEV", cls: "az" }
  ],
  nodes: [
    { id: "eng", kind: "laptop", label: "Platform engineer", short: "Engineer", sub: "az CLI · portal", x: 74, y: 120 },
    { id: "entra", kind: "person", label: "Entra ID", short: "Entra ID", sub: "tenant · tokens", x: 74, y: 370 },
    { id: "arm", kind: "gateway", label: "Resource Manager", short: "ARM", sub: "management.azure.com", x: 214, y: 250 },
    { id: "rp", kind: "chip", label: "Microsoft.Storage", short: "Storage RP", sub: "resource provider", x: 214, y: 420 },
    { id: "mg", kind: "scale", label: "mg-data", short: "MG", sub: "RBAC + Policy", x: 376, y: 112 },
    { id: "sub", kind: "chip", label: "sub-ott-data-prod", short: "Prod sub", sub: "quota · providers", x: 530, y: 118 },
    { id: "log", kind: "doc", label: "Activity log", short: "Activity log", sub: "every write · 90 d", x: 784, y: 96 },
    { id: "rg", kind: "tray", label: "rg-ott-ingest-prod", short: "RG", sub: "centralindia · tags", x: 660, y: 254 },
    { id: "sa", kind: "lake", label: "stottrawprod01", short: "Lake", sub: "ADLS Gen2 · ZRS", x: 800, y: 254 },
    { id: "cost", kind: "chart", label: "Cost Management", short: "Cost", sub: "budget on mg-data", x: 376, y: 420 },
    { id: "dev", kind: "chip", label: "sub-ott-data-dev", short: "Dev sub", sub: "sandbox · own budget", x: 560, y: 424 }
  ],
  links: [
    { from: "eng", to: "entra" }, { from: "eng", to: "arm" }, { from: "entra", to: "arm" }, { from: "arm", to: "mg" }, { from: "mg", to: "sub" }, { from: "mg", to: "dev" },
    { from: "sub", to: "rg" }, { from: "sub", to: "log" }, { from: "rg", to: "sa" }, { from: "arm", to: "rp" }, { from: "rp", to: "sa" }, { from: "mg", to: "cost" }, { from: "cost", to: "dev" }
  ],
  infoAt: [14, 530],
  load: { min: 6, max: 6000, start: 40, unit: "ARM writes/min" },
  loadModel: function (r, f) {
    var cap = 600; /* E.G. ~10 writes/s sustained per subscription */
    var wrong = f.id === "wrongsub", use = { arm: r / 12000, sub: wrong ? null : r / cap, dev: wrong ? r / cap : 0.02 };
    if (wrong) delete use.sub;
    var u = wrong ? use.dev : use.sub, over = u >= 1;
    return { use: use, ok: !over,
      line1: Math.round(r).toLocaleString("en-IN") + " WRITE CALLS/MIN INTO ONE SUBSCRIPTION",
      line2: over ? "429 TooManyRequests: ARM throttles this subscription · honour Retry-After, batch, or split subscriptions" :
        u > 0.6 ? "Close to the write budget (E.G. ~10/s sustained, burst ~200) · a parallel Terraform run could tip it" :
        "Within ARM limits (E.G. writes ~10/s sustained per subscription · reads ~25/s) · check the current docs" };
  },
  steps: []
};
