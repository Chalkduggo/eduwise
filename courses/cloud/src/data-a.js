/* ===== COURSE DATA: config + roadmap + Session 1 scene (part A) ===== */
(function () {
  var BASE = 19 * 3600000 + 55 * 60000; /* scene clock starts 19:55:00 IST */
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; }
  window.COURSE = {
    title: "Cloud Engineering",
    current: "s2",
    storeKey: "cle-",
    types: { req: "Request", resp: "Response", write: "Write / copy", hit: "Build / config", fail: "Failure" },
    fmtDur: function (v) {
      v = v || 0;
      if (v < 1000) return Math.round(v) + " ms";
      if (v < 60000) return (Math.round(v / 100) / 10) + " s";
      if (v < 3600000) return Math.round(v / 60000) + " min";
      return (Math.round(v / 360000) / 10) + " h";
    },
    fmtAt: function (v) {
      var t = (BASE + (v || 0)) % 86400000, h = Math.floor(t / 3600000), m = Math.floor(t / 60000) % 60, s = Math.floor(t / 1000) % 60, ms = Math.floor(t % 1000);
      return pad(h) + ":" + pad(m) + ":" + pad(s) + "." + pad(ms, 3);
    },
    layers: [["all", "All"], ["people", "People"], ["net", "Network"], ["compute", "Compute"], ["data", "Data"]],
    groups: [["all", "All"], ["p1", "Part 1 Foundations"], ["p2", "Part 2 Azure"], ["p3", "Part 3 AWS"], ["p4", "Consolidation"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"], ["azure", "Azure equivalent"], ["aws", "AWS equivalent"]],
    upcomingNote: "Sessions open one at a time. Finish this one, take the checkpoint quiz, and say \"next\" in chat. The new session is added to this same Explorer, and earlier sessions stay playable as revision notes. Part 3 sessions open one at a time on \"next\". Click any built session in this list to replay it.",
    searchHint: "No match. Try region, zone, CIDR, NSG, cron, managed identity, queue, Terraform, medallion, STS or budget.",
    roadmap: [
      { id: "s1", n: "1.1", title: "What cloud engineering is", group: "p1", gist: "Roles, IaaS/PaaS/SaaS, regions and zones, shared responsibility", status: "active" },
      { id: "s2", n: "1.2", title: "Networking essentials", group: "p1", gist: "IP, subnets, DNS, firewalls, load balancers, private vs public" },
      { id: "s3", n: "1.3", title: "Linux, CLI and scripting", group: "p1", gist: "The shell, files, permissions, SSH, bash and Python for cloud work" },
      { id: "s4", n: "1.4", title: "Identity and security", group: "p1", gist: "AuthN vs AuthZ, least privilege, roles, managed identities, secrets" },
      { id: "s5", n: "1.5", title: "Core building blocks", group: "p1", gist: "Compute, storage, databases, serverless, containers, monitoring, IaC" },
      { id: "s6", n: "1.6", title: "Data engineering on the cloud", group: "p1", gist: "Lakes, warehouses, pipelines, medallion; Azure vs AWS; Fabric; certs; Parts 2 and 3 roadmap" },
      { id: "p2", n: "2", title: "Part 2 · Azure in detail", group: "p2", gist: "Entra ID, VNets, ADLS Gen2, Data Factory, Databricks, Synapse, Fabric, Bicep/Terraform, monitoring, cost" },
      { id: "a1", n: "3.1", title: "IAM: users, roles, policies, STS", group: "p3", gist: "Who may call which AWS API: identities, JSON policies, roles, temporary credentials", status: "active" },
      { id: "a2", n: "3.2", title: "S3 and data lake design", group: "p3", gist: "Buckets, prefixes, storage classes, lifecycle, encryption, raw/curated zones, Lake Formation · builds on 1.5, 1.6" },
      { id: "a3", n: "3.3", title: "VPC, security groups, Route 53, ELB", group: "p3", gist: "Subnets, route tables, NAT, endpoints, SG vs NACL, DNS, ALB vs NLB · builds on 1.2" },
      { id: "a4", n: "3.4", title: "EC2, EBS and Lambda", group: "p3", gist: "Servers vs serverless: instance types, volumes, auto scaling, Lambda triggers and limits · builds on 1.5" },
      { id: "a5", n: "3.5", title: "RDS and DynamoDB", group: "p3", gist: "Managed SQL with Multi-AZ and replicas vs key-value at any scale; keys and capacity · builds on 1.5" },
      { id: "a6", n: "3.6", title: "Glue and Athena", group: "p3", gist: "Data Catalog, crawlers, Spark ETL jobs, query-in-place SQL, partitions and cost per TB scanned · builds on 1.6" },
      { id: "a7", n: "3.7", title: "Redshift", group: "p3", gist: "Columnar warehouse, distribution and sort keys, Serverless vs provisioned, Spectrum · builds on 1.6" },
      { id: "a8", n: "3.8", title: "Kinesis and streaming", group: "p3", gist: "Data Streams, Firehose, shards, ordering, consumers; MSK in one slide · builds on 1.5, 1.6" },
      { id: "a9", n: "3.9", title: "CloudWatch, CloudTrail and cost", group: "p3", gist: "Metrics, logs, alarms, audit trail, Budgets, Cost Explorer, tags, savings · builds on 1.5" },
      { id: "a10", n: "3.10", title: "IaC and governance", group: "p3", gist: "CloudFormation and Terraform basics; Organizations, OUs, SCPs, Control Tower · builds on 1.4, 1.5" },
      { id: "c1", n: "C1", title: "Capstone: one OTT pipeline, two clouds", group: "p4", gist: "Build the same streaming analytics pipeline on Azure/Fabric and on AWS, step by step" },
      { id: "c2", n: "C2", title: "Compare the two builds", group: "p4", gist: "Cost, security, performance and effort, side by side with your own numbers" },
      { id: "c3", n: "C3", title: "Interview prep across both clouds", group: "p4", gist: "Scenario questions, system design rounds, common traps" },
      { id: "c4", n: "C4", title: "Certification revision and gap check", group: "p4", gist: "CLF-C02, SAA-C03, DEA-C01, AZ-900, AZ-104; cross-cloud cheat sheet; your build-next plan" }
    ],
    tracker: {
      rows: [
        ["Course", "Cloud Engineering for data · 3 parts + consolidation · started 19 Nov 2026"],
        ["Part 1 Foundations", "All 6 sessions built (1.1 to 1.6, added 21 Nov 2026) · 1.1 in progress · Quizzes, labs and teach-backs waiting for 1.1 to 1.6"],
        ["Part 2 Azure", "Not built in this Explorer · Part 3 still gives the Azure equivalent in every session"],
        ["Part 3 AWS", "Session 3.1 IAM in progress · 0 of 10 done"],
        ["Consolidation", "Not started · capstone, comparison, interview prep, cert revision (4 sessions)"],
        ["Hands-on labs", "Lab 3.1 waiting: zero-spend budget, root MFA, role + STS, policy simulator, clean-up"],
        ["Checkpoint quizzes", "Quiz 3.1 waiting in the Teach panel (pass mark 5 of 6)"],
        ["Exercises reviewed", "0 · send your answers in chat for feedback"]
      ],
      weak: ["Not measured yet for Part 3. Your recall answers, quiz score and exercise answers set the baseline."],
      note: "Updated after every session from your actual answers, not from guesses. Under 5 of 6 on a checkpoint quiz means a re-teach before \"next\"."
    },
    modules: {}
  };
})();

window.COURSE.modules.s1 = {
  id: "s1",
  label: "Session 1.1",
  duration: "about 40 minutes plus a 30-minute lab",
  title: "What cloud engineering is",
  subtitle: "One play event on match night, from phone to dashboard",
  scenario: "It is the IPL final. A viewer in Kolkata presses Play on your streaming app, which sends a tiny 'play' event to the cloud. We follow that event through a region, two availability zones, a managed database and a data lake, then watch you read it next morning in a SaaS dashboard. At every hop the decode shows the service model and who is responsible for what.",
  fits: "Session 1 of 6 in Part 1 (Foundations). It gives you the vocabulary every later session uses: Session 1.2 opens the network lines in this scene, 1.4 the access rules, 1.5 each building block, 1.6 the data lake. Part 2 (Azure) and Part 3 (AWS) then build the real thing on each cloud.",
  whyDefault: "Following one event shows the four big ideas at once: where things run (regions and zones), what you rent (IaaS, PaaS, SaaS), what you still own (shared responsibility), and what the cloud engineer actually builds.",
  goal: [
    "Explain what cloud computing is and what a cloud engineer does, and how that differs from DevOps, data and platform roles",
    "Classify any service as IaaS, PaaS or SaaS and say what you still manage in each",
    "Explain regions, availability zones and paired regions, and pick a design that survives a zone or region failure",
    "Draw the shared-responsibility line for a given service and spot when a breach is the customer's job"
  ],
  essential: [
    ["Essential", "IaaS, PaaS, SaaS with one example each, and what you still manage"],
    ["Essential", "Region vs availability zone, and what each protects you from"],
    ["Essential", "Shared responsibility: data, identities and access are always yours"],
    ["Essential", "Pay-as-you-go, and setting a budget alert before you build anything"],
    ["Good to know", "High availability vs disaster recovery, RTO and RPO (deepened in Parts 2 and 3)"],
    ["Good to know", "Storage redundancy names (LRS, ZRS, GRS on Azure; S3 storage classes on AWS)"],
    ["Optional now", "Exact SLA percentages, how many regions each provider has, sovereign and hybrid clouds"]
  ],
  preCheck: [
    { q: "Your team moves its nightly ETL from an office server to an Azure VM. Who now patches the VM's operating system?",
      options: ["Microsoft, it is their cloud", "Your team, because a VM is IaaS", "Nobody, cloud VMs patch themselves"], answer: 1,
      explain: "A VM is Infrastructure as a Service. The provider runs the building, hardware and hypervisor. Everything from the operating system up is yours, including patches." },
    { q: "Which protects you if one data centre building loses power?",
      options: ["Running in two availability zones of one region", "Running in a bigger VM size", "Taking a backup once a week"], answer: 0,
      explain: "Availability zones are separate buildings (or groups of buildings) with their own power, cooling and network. Two zones means one building can fail and you keep running. A bigger VM is still one machine, and a weekly backup loses up to a week of data." },
    { q: "Microsoft Fabric is best described as...",
      options: ["IaaS", "PaaS", "SaaS"], answer: 2,
      explain: "Microsoft describes Fabric as a SaaS analytics platform: you sign in, bring data and users, and Microsoft runs the compute, storage and software. You still own your data, workspaces and who can see what." }
  ],
  analogy: {
    text: "Think of housing. On-premises is owning a house: you fix the roof, the wiring and the leaking tap. IaaS is renting an empty flat: the landlord owns the building, you furnish it and fix what you bring in. PaaS is a serviced apartment: furniture, cleaning and repairs included, you just live there. SaaS is a hotel room: you bring only your suitcase. A region is a city; availability zones are separate buildings in different neighbourhoods of that city, each with its own power supply. Whatever the option, locking your own door is your job.",
    breaksWhen: "Housing contracts last months. In the cloud you can move into ten flats in five minutes, pay by the second, and leave tonight. The line between 'landlord' and 'you' also moves per service, not just per category: two PaaS services can split responsibilities differently, so always read the service's own docs."
  },
  overview: {
    simple: "Cloud computing means renting computers, storage, databases and software from a provider like Microsoft Azure or Amazon Web Services, over the internet, and paying only for what you use. Cloud engineering is the job of choosing those pieces, wiring them together safely, creating them from code, and keeping them running and affordable. You decide where things run (which region, which zones), what you rent (raw machines or managed services), and you stay responsible for your data and who can access it.",
    detailed: "NIST's definition lists five traits: on-demand self-service, broad network access, resource pooling, rapid elasticity and measured service. Providers group data centres into regions (a geography such as Central India, Pune) and, inside many regions, availability zones: physically separate locations with independent power, cooling and networking, close enough for low latency (Azure quotes under about 2 ms round trip; AWS keeps zones within about 100 km of each other). Service models set the responsibility line: IaaS gives you VMs, disks and networks; PaaS gives you a managed runtime or database; SaaS gives you a finished application. Spreading across zones is high availability; a copy in a second region is disaster recovery, measured by RTO (how long to recover) and RPO (how much data you may lose).",
    interview: "Lead with the business reason: cloud turns capital spend on peak-sized hardware into operating spend that follows demand, and gives you global reach and managed services. Then show judgement: I pick the highest-level service that meets the need (SaaS, then PaaS, then IaaS) because each step up removes undifferentiated work, and I drop down only for control, compatibility or cost. For resilience I state the failure I am designing for: zones for a data-centre failure, a second region for a regional outage, with RTO and RPO agreed with the business. And I always name what stays mine under shared responsibility: identity, access, data, network rules and configuration."
  },
  tradeoffs: [
    "Cloud vs on-prem: elastic and fast to start vs cheaper for steady, predictable, very large workloads you already own hardware for",
    "IaaS vs PaaS vs SaaS: control and portability vs less operational work and faster delivery",
    "One zone vs multiple zones: cheaper and slightly lower latency vs surviving a data-centre failure",
    "One region vs two: simpler and cheaper vs surviving a regional outage, at roughly double the cost for active-active",
    "Region close to users vs region with the most services or lowest price, within data-residency rules"
  ],
  facts: {
    problem: "Owning a data centre is slow (weeks to buy servers), capital-heavy, and sized for the busiest night of the year. Cloud rents capacity in minutes and bills by use.",
    useWhen: "Demand varies (match nights, launches), you need to start fast, want managed services, or need to be close to users in many places.",
    avoidWhen: "Load is large, flat and predictable on hardware you already own; rules forbid it; or you move huge volumes of data out, where egress fees add up.",
    numbers: "E.G. New VM ready in 1 to 3 min · zone-to-zone RTT under ~2 ms (Azure) · AZs within ~100 km (AWS) · Azure VM SLA 99.9% single VM with premium SSD, 99.99% across 2+ zones. Check current SLAs before quoting.",
    tools: "Azure portal and az CLI, AWS console and aws CLI, Terraform, Bicep, CloudFormation, Azure Service Health, AWS Health Dashboard, Cost Management, AWS Budgets.",
    failsHow: "Everything in one zone by default; resources left running after a test; a storage container set to public; region chosen without checking service availability or data rules; no budget alert."
  },
  layers: { people: ["eng", "viewer", "saas"], net: ["edge", "lb"], compute: ["vm1", "vm2"], data: ["db", "dbs", "lake", "dr"] },
  seqOrder: ["eng", "viewer", "edge", "lb", "vm1", "vm2", "db", "dbs", "lake", "dr", "saas"],
  zones: [
    { id: "region", x: 272, y: 16, w: 596, h: 382, label: "REGION · CENTRAL INDIA (PUNE)", cls: "region" },
    { id: "az1", x: 410, y: 40, w: 300, h: 166, label: "AVAILABILITY ZONE 1", cls: "az" },
    { id: "az2", x: 410, y: 220, w: 300, h: 166, label: "AVAILABILITY ZONE 2", cls: "az" },
    { id: "drz", x: 524, y: 412, w: 176, h: 122, label: "PAIRED REGION · SOUTH INDIA", cls: "region" }
  ],
  nodes: [
    { id: "eng", kind: "laptop", label: "Cloud engineer", short: "Engineer", sub: "Terraform · az CLI", x: 82, y: 92 },
    { id: "viewer", kind: "phone", label: "Viewer app", short: "Viewer", sub: "Kolkata · 4G", x: 82, y: 300 },
    { id: "edge", kind: "cloud", label: "Internet + edge", short: "Edge", sub: "POP · Kolkata", x: 196, y: 300 },
    { id: "lb", kind: "gateway", label: "Load balancer", short: "LB", sub: "zone-redundant", x: 340, y: 212 },
    { id: "vm1", kind: "fleet", label: "VMs zone 1", short: "VMs Z1", sub: "IaaS · 2 to 20", x: 486, y: 112 },
    { id: "vm2", kind: "fleet", label: "VMs zone 2", short: "VMs Z2", sub: "IaaS · 2 to 20", x: 486, y: 292 },
    { id: "db", kind: "cylinder", label: "DB primary", short: "DB", sub: "PaaS · managed", x: 630, y: 112 },
    { id: "dbs", kind: "cylinder", label: "DB standby", short: "Standby", sub: "PaaS · sync copy", x: 630, y: 292 },
    { id: "lake", kind: "lake", label: "Data lake", short: "Lake", sub: "object storage · ZRS", x: 790, y: 212 },
    { id: "dr", kind: "lake", label: "Geo copy", short: "Geo copy", sub: "read-only · GRS", x: 612, y: 462 },
    { id: "saas", kind: "chart", label: "BI dashboard", short: "SaaS BI", sub: "SaaS · Fabric", x: 800, y: 462 }
  ],
  links: [
    { from: "eng", to: "lb" }, { from: "viewer", to: "edge" }, { from: "edge", to: "lb" }, { from: "lb", to: "vm1" }, { from: "lb", to: "vm2" },
    { from: "vm1", to: "db" }, { from: "vm2", to: "db" }, { from: "db", to: "dbs" }, { from: "db", to: "lake" }, { from: "lake", to: "dr" }, { from: "saas", to: "lake" }
  ],
  infoAt: [14, 490],
  load: { min: 200, max: 60000, start: 50, unit: "play events/s" },
  loadModel: function (r, f) {
    var perVM = 2500, dbCap = 30000, zones = { none: ["vm1", "vm2"], az1: ["vm2"], single: [], region: [], public: ["vm1", "vm2"] }[f.id];
    var use = {}, vms = 0;
    ["vm1", "vm2"].forEach(function (z) { use[z] = null; });
    zones.forEach(function (z) {
      var load = r / zones.length, n = Math.min(20, Math.max(2, Math.ceil(load / (perVM * 0.6))));
      vms += n; use[z] = load / (n * perVM);
    });
    use.lb = f.id === "region" ? null : r / 1000000;
    use.db = f.id === "az1" || f.id === "single" || f.id === "region" ? null : r / dbCap;
    use.dbs = f.id === "az1" ? r / dbCap : null;
    if (f.id === "none" || f.id === "public") use.dbs = undefined;
    if (use.dbs === undefined) delete use.dbs;
    var live = zones.length && (use.db != null || use.dbs != null);
    var over = Object.keys(use).some(function (k) { return use[k] != null && use[k] >= 1; });
    var cost = Math.round(vms * 8.5);
    return { use: use, ok: live && !over,
      line1: r.toLocaleString("en-IN") + " EVENTS/S · " + vms + " VMS RUNNING",
      line2: !live ? "No zone can accept writes: events lost unless the app retries" :
        over ? "DB write cap ~30k/s hit (E.G.) · fixed in Session 1.5 with a queue" :
        "E.G. compute ≈ ₹" + cost.toLocaleString("en-IN") + "/hour (₹8.5/VM-hour) · autoscale 2 to 20 per zone" };
  },
  steps: []
};
