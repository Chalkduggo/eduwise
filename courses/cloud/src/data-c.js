/* ===== Session 1.1: failures + teach content (part C) ===== */
(function () {
  var M = window.COURSE.modules.s1;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function fd(raw, k, v, note) { return { parts: [{ name: "Failure", share: 100, fields: [f(k, v, note, true)] }], raw: raw }; }
  var OUTAGE = 270000; /* 19:59:30 */

  M.failures = [
    { id: "none", label: "Healthy", note: "" },
    { id: "az1", label: "Zone 1 outage (2-zone design)", killZone: "az1", killNodes: ["vm1", "db"],
      note: "At 19:59:30 zone 1 loses power. This design has VMs and a database standby in zone 2.",
      fix: "This is why you deploy across zones. Users saw nothing; the event was saved. Two follow-ups: alert on 'running degraded' (no standby until zone 1 returns), and make sure zone 2 alone can scale to the full match-night load (move the Load slider).",
      patch: {
        2: [{ n: "1b", from: "db", to: "dbs", type: "fail", at: OUTAGE, ms: 45000, info: "Zone 1 down: DB fails over to zone 2",
              caption: "Zone 1 goes dark. The managed database notices its primary is gone and promotes the standby in zone 2. It takes about 45 seconds.",
              why: "Because every committed row was already copied synchronously (step 6), nothing is lost. Your RPO is zero and your RTO is under a minute.",
              tip: "Automatic failover to the other zone.",
              decode: fd("event: zone-redundant HA failover\nold primary: zone 1 (unreachable)\nnew primary: zone 2\ndata loss: none\nduration: 44 s", "Failover", "standby promoted in ~45 s", "Provider-managed, because the database is PaaS. On a VM you would build this yourself.") }, {}],
        4: { to: "vm2", info: "Zone 1 probes failing → route to zone 2", caption: "Health probes to zone 1 have failed for 30 seconds, so the load balancer sends this event to a VM in zone 2.", why: "No human was paged for this step. The design handled it." },
        5: { from: "vm2", to: "dbs", info: "INSERT into new primary (zone 2)", caption: "The VM writes to the promoted database in zone 2. Connection strings did not change; the service name moved.", why: "Clients connect to a name, not to a machine. That is what makes failover invisible." },
        6: { type: "fail", from: "dbs", to: "db", info: "No standby available: running degraded", caption: "The new primary has no partner zone right now, so writes are not copied anywhere else.", why: "You are one failure away from data loss until zone 1 returns. Good teams alert on this state." },
        7: { from: "dbs", to: "vm2" },
        8: { from: "vm2", info: "202 Accepted (viewer noticed nothing)" },
        9: { from: "dbs" }
      } },
    { id: "single", label: "Zone 1 outage (1-zone design)", killZone: "az1", killNodes: ["vm1", "db", "vm2", "dbs"],
      note: "Same power cut, but this team deployed everything in one zone to save money. Zone 2 resources do not exist.",
      fix: "Fix: deploy compute across at least two zones and use the database's zone-redundant option. It costs more (the standby roughly doubles database compute), so say what it buys: the IPL final keeps working through a data-centre failure. Also make the app buffer events on the device and retry.",
      patch: {
        2: [{ n: "1b", from: "vm1", to: "lb", type: "fail", at: OUTAGE, ms: 0, info: "Zone 1 down: VMs and DB lost",
              caption: "Zone 1 goes dark. Every VM and the only database were in zone 1.", why: "One zone is one place. A single power or cooling failure takes out the whole service.", tip: "Everything was in one zone." }, {}],
        4: { type: "fail", to: "vm1", info: "No healthy backend", caption: "The load balancer has nowhere to send the event.", why: "A zone-redundant load balancer cannot help if there is nothing healthy behind it." },
        5: null, 6: null, 7: null,
        8: { from: "lb", type: "fail", info: "503 Service Unavailable", caption: "The app gets an error. Unless it buffers and retries, this play event is lost.", why: "The busiest night of the year is exactly when you lose the most data." },
        9: { type: "fail", info: "Export fails: DB unreachable", caption: "At 2 AM the export job cannot reach the database.", why: "One failure cascades into the next day's numbers." },
        10: null,
        12: { info: "Numbers missing from 19:59 onward", caption: "The dashboard shows a gap for the final. Business asks why the biggest match shows the fewest plays.", why: "Missing data is worse than slow data: people make decisions on it." }
      } },
    { id: "region", label: "Whole region outage", killZone: "region", killNodes: ["lb", "vm1", "vm2", "db", "dbs", "lake"],
      note: "A rare regional outage takes Central India offline. Zones do not help: they are all in the region.",
      fix: "Fix: disaster recovery in a second region. Keep a geo copy of data (you have one for storage), have infrastructure code ready to deploy compute there, and agree RTO and RPO with the business. Active-passive (warm standby) is the common choice; active-active across regions is faster to recover but roughly doubles cost and complexity.",
      patch: {
        3: { type: "fail", info: "Region unreachable", caption: "The edge cannot reach Central India at all.", why: "Every zone is inside the region, so a regional event takes them all." },
        4: null, 5: null, 6: null, 7: null,
        8: { from: "edge", type: "fail", info: "Timeout: app buffers events on device", caption: "The app times out. A well-built app keeps the event and retries later.", why: "Client-side buffering is the last line of defence for data." },
        9: null, 10: null,
        11: { to: "dr", info: "Dashboard re-pointed to read-only geo copy", caption: "Next morning you point the dashboard at the geo copy in South India.", why: "Read-access geo-redundancy (RA-GRS) lets you read the copy while the primary region is down." },
        12: { from: "dr", info: "Data as of ~02:16, newer files may be missing", caption: "The copy answers, but files written after its last sync are not there.", why: "That gap is your RPO for a regional disaster: minutes, not zero." },
        13: { from: "dr", info: "DR drill cost: geo copy + warm standby" }
      } },
    { id: "public", label: "Customer misconfig: public container", killNodes: [],
      note: "Everything is healthy. But last week someone set the bronze container to allow anonymous (public) read access to share a file quickly.",
      fix: "Fix: turn off anonymous blob access at the storage account level (and with an Azure Policy so nobody can turn it back on), use private endpoints, share data through identities and roles, not public links. This was never the provider's job: the setting was yours.",
      patch: {
        12: [{}, { n: "12b", from: "edge", to: "lake", type: "fail", ms: 400, info: "Anonymous GET part-0000.parquet → 200 OK",
                caption: "Someone on the internet downloads a raw events file. No password needed.",
                why: "The provider secured the building and the platform. Who can read your data is your side of the shared-responsibility line.",
                tip: "A public container: your configuration, your breach.",
                decode: { parts: [{ name: "What happened", share: 60, fields: [
                  f("Request", "GET without credentials", "Anonymous access was allowed on the container.", true),
                  f("Result", "200 OK, 129 MB", "The file was served to an unknown IP.", true)
                ] }, { name: "Whose side", share: 40, fields: [
                  f("Provider", "did its job", "Encryption at rest, physical security and the platform worked as designed."),
                  f("Customer", "allowed public access", "Configuration, identity and data access are always the customer's.")
                ] }], raw: "storage log: GetBlob  container=bronze  auth=Anonymous  status=200\n  object=play_events/date=2026-11-19/part-0000.parquet  bytes=135692041\n  client_ip=198.51.100.23" } }]
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Classify each as IaaS, PaaS or SaaS, and name one thing you still manage: (a) an Azure VM running Airflow, (b) Azure SQL Database, (c) Microsoft Fabric, (d) Amazon S3, (e) Gmail for your team, (f) Azure Functions or AWS Lambda.",
      hint1: "Ask: does the provider give me a machine, a managed platform, or a finished application?",
      hint2: "If you patch an OS, it is IaaS. If you deploy code or data but never see the OS, it is PaaS. If you only sign in and configure, it is SaaS.",
      solution: "(a) IaaS, you patch the OS and Airflow. (b) PaaS, you own schema, users and firewall rules. (c) SaaS, you own data, workspaces and sharing. (d) Usually called PaaS (some lists say IaaS storage), you own bucket policies and data. (e) SaaS, you own accounts, MFA and sharing. (f) PaaS (serverless), you own code, triggers and permissions.",
      why: "Interviewers use this to check you understand that the service model decides your operational work, and that data and access are yours in all of them. S3's label is genuinely debated; saying so is a strong answer." },
    { level: "Medium", task: "Your manager wants the viewing-events API to survive a single data-centre failure and keep data in India. Choose the region, how many zones, which parts must be zone-redundant, and write one sentence on what the extra cost buys.",
      hint1: "Which Indian Azure region in this scene has availability zones?",
      hint2: "Every stateful piece needs a copy in another zone, not only the VMs.",
      solution: "Central India, at least two zones (three if load needs it). Zone-redundant load balancer, VM scale set across zones 1 and 2 sized so one zone alone can carry peak, database with zone-redundant HA, storage at ZRS (or GZRS for a geo copy to South India). Cost sentence: 'For roughly double the database compute and some spare VMs, a data-centre failure during a match becomes invisible to viewers and loses no events.'",
      why: "A design that spreads VMs but leaves the database in one zone is the most common half-answer. Tying the cost to a business outcome is what managers and interviewers listen for." },
    { level: "Hard", task: "Business says: if Central India goes down during a final, dashboards may be up to 1 hour stale but must be back within 4 hours, and we may lose at most 15 minutes of events. State the RTO and RPO, pick a DR pattern (backup and restore, warm standby, or active-active), and list what must already exist in South India.",
      hint1: "RTO is 'back within', RPO is 'lose at most'.",
      hint2: "Four hours is enough to deploy compute from code, but not to copy terabytes from scratch.",
      solution: "RTO 4 h, RPO 15 min for events. Warm standby (active-passive) fits: in South India keep a geo-replicated copy of storage (GRS or GZRS, RPO typically under 15 min) and a geo-replica or frequent backups of the database, plus networks and identities pre-created; compute is deployed from the same Terraform when needed and DNS is switched. Active-active is overkill for a 4-hour RTO. Note: South India may not offer zones, so the DR site is single-location while it runs. Also have the app buffer events on devices to protect the RPO.",
      why: "Matching the pattern to RTO and RPO, instead of saying 'multi-region' by reflex, is the senior signal. Naming the async replication risk shows you know where the 15 minutes comes from." },
    { level: "Debug", task: "A file from your storage account appears on a public forum. The team's first message is 'Azure got hacked'. Walk through how you would check, using shared responsibility, and list three likely real causes.",
      hint1: "Start from your side of the line: configuration, identity, data access.",
      hint2: "Look at the storage logs for the request's authentication type.",
      solution: "Check storage logs for the download: auth type Anonymous means public access; SAS means a shared link leaked; account key means a key leaked. Likely causes: (1) container set to anonymous read, (2) a long-lived SAS URL pasted in Slack or email, (3) an account key committed to Git. Fix: disable anonymous access account-wide and enforce with policy, rotate keys, prefer identity-based access, short-lived SAS, private endpoints, and alert on public-access changes. Check the provider's status page too, but provider breaches are far rarer than customer misconfiguration.",
      why: "In real incidents the cause is almost always on the customer side. Knowing how to prove it from logs is daily cloud work." }
  ];

  M.mistakes = [
    { m: "\"It's in the cloud, so the provider secures it.\"", fix: "The provider secures the cloud itself. You secure what you put in it: data, identities, access, network rules and configuration." },
    { m: "Deploying into one zone and calling it highly available.", fix: "If you never chose zones, assume you are in one place. Pick zone-redundant options for every stateful service, not just VMs." },
    { m: "Thinking two zones protect against a region outage.", fix: "Zones live inside one region. Regional disasters need a second region and a tested DR plan." },
    { m: "Accepting the default region (often a US one).", fix: "Pick by data rules, user latency, service availability and price. For Indian users and data, start with an Indian region." },
    { m: "Assuming every service and VM size exists in every region.", fix: "Check the provider's 'products by region' page before you design, especially for newer data and AI services." },
    { m: "Ignoring egress.", fix: "Data in is usually free; data out of the cloud or across regions is billed. Keep compute next to the data." },
    { m: "No budget alert, and lab resources left running.", fix: "Create a budget with alerts before your first resource. Put each lab in its own resource group and delete the group when done." },
    { m: "Treating SaaS like Fabric as zero responsibility.", fix: "You still own workspace roles, sharing, sensitivity labels, row-level security and the data itself." }
  ];

  M.daily = [
    { p: "A Fabric or Databricks job in West Europe reads the lake in Central India and is slow and expensive.", fix: "Cross-region reads add latency and egress charges. Move compute to the data's region, or replicate the data once." },
    { p: "'SKU not available in zone 3' when you deploy.", fix: "Capacity differs by zone and region. Try another size or zone, or request quota. Check with az vm list-skus before you design." },
    { p: "Finance asks why the bill jumped 40 percent.", fix: "Open Cost Management (or AWS Cost Explorer), group by service and by tag, find the resource, and check whether it scaled up or was left running." },
    { p: "Users report errors; is it us or the provider?", fix: "Check Azure Service Health or the AWS Health Dashboard for your region and services first, then your own metrics. Both can be true." },
    { p: "Security asks which data leaves India.", fix: "List regions in use and every geo-replication or backup target. A GRS account pairs to another region; make sure that region is acceptable." }
  ];

  M.interview = [
    { q: "What is cloud computing, and how would you explain IaaS, PaaS and SaaS using your own work?",
      a: "Cloud computing is renting compute, storage and services on demand over the network and paying for use. In my analytics work: a VM running our scheduler is IaaS, we patch it; a managed SQL database or Azure Data Factory is PaaS, we bring schema and pipelines; Fabric or Power BI is SaaS, we bring data and access rules. The higher I go, the less I operate and the less I control.",
      followUp: "Where does serverless fit? (A form of PaaS: you deploy functions or queries and pay per execution, with no servers to size.)" },
    { q: "What is the difference between a region and an availability zone, and how do you design for each failing?",
      a: "A region is a geography with several data centres; a zone is a separate location inside it with its own power, cooling and network. For a zone failure I run active-active across two or three zones with zone-redundant databases and storage, so users notice nothing. For a region failure I keep a geo copy of data in a second region and a DR plan sized to the agreed RTO and RPO, usually warm standby.",
      followUp: "Why not always go multi-region active-active? (Cost roughly doubles, data consistency across regions is hard, and most RTOs do not need it.)" },
    { q: "Explain the shared responsibility model.",
      a: "The provider is responsible for security of the cloud: facilities, hardware, network, hypervisor and the managed service itself. The customer is responsible for security in the cloud: data, identities, access, configuration and anything they run. The line moves with the service model: on IaaS I patch the OS, on PaaS I do not, on SaaS I mostly manage users and data. Data, identity and access are always mine.",
      followUp: "Give an example of a breach that was the customer's fault. (A storage bucket or container left public, or keys committed to a repository.)",
      trap: "Trap: 'Since the data is on their servers, the provider is responsible for it.' Wrong. Encryption at rest is provided, but who can read the data is your configuration." },
    { q: "What are RTO and RPO?",
      a: "RTO, recovery time objective, is how long the service may be down. RPO, recovery point objective, is how much data, measured in time, we can afford to lose. Synchronous copies across zones give RPO near zero; asynchronous geo-replication gives minutes. The business sets the targets and I pick the cheapest design that meets them.",
      followUp: "How would you prove you meet them? (Run DR drills and measure actual recovery time and data gap.)" },
    { q: "When would you not move a workload to the cloud?",
      a: "When it is large, steady and predictable on hardware we already own, so pay-as-you-go costs more; when regulation or contracts forbid it; when it sends huge volumes of data out and egress dominates; or when latency to on-site equipment matters. Often the answer is hybrid, not all or nothing.",
      followUp: "How would you compare costs fairly? (Include staff, power, space, hardware refresh and idle capacity on-prem, and egress, support and reserved discounts in cloud.)" },
    { q: "What does a cloud engineer do, compared with a DevOps engineer and a data engineer?",
      a: "A cloud engineer designs, builds and runs the cloud platform: networks, compute, storage, identity, security baselines, cost and automation. DevOps focuses on the delivery path, CI/CD and how code reaches production. A data engineer builds pipelines and models on top of the platform. In data teams these overlap a lot; a data engineer who can provision storage, set permissions and write Terraform is far more effective.",
      followUp: "Which part of cloud engineering matters most for a data engineer? (Storage, identity and access, networking to data sources, cost, and infrastructure as code.)" }
  ];

  M.spoken60 = "Cloud computing is renting infrastructure and services on demand and paying for use. I think about it in three questions. First, where does it run: I pick a region on data rules, latency, service availability and price, and I spread across availability zones so a data-centre failure is invisible. A second region is for disaster recovery, sized to the RTO and RPO the business agrees. Second, what do I rent: I prefer the highest level that fits, SaaS, then PaaS, then IaaS, because each step removes operational work. Third, what is still mine: under shared responsibility the provider secures the cloud, and I secure what is in it, especially data, identities, access and configuration. And from day one, everything is created from code, tagged, and covered by a budget alert.";

  M.glossary = [
    { term: "Cloud computing", plain: "Renting IT resources over the internet and paying for use.", formal: "NIST: on-demand self-service, broad network access, resource pooling, rapid elasticity, measured service.", example: "Spinning up 30 VMs for a match night." },
    { term: "Cloud engineering", plain: "Designing, building and running systems on cloud services.", formal: "The discipline covering architecture, provisioning, security, reliability, automation and cost of cloud workloads.", example: "Writing the Terraform for the events platform." },
    { term: "IaaS", plain: "You rent machines, disks and networks.", formal: "Infrastructure as a Service: the provider manages physical hardware and virtualisation; the customer manages OS and up.", example: "Azure VMs, Amazon EC2." },
    { term: "PaaS", plain: "You rent a managed platform and bring code or data.", formal: "Platform as a Service: the provider also manages OS, runtime and middleware.", example: "Azure SQL Database, Amazon RDS, Azure Data Factory." },
    { term: "SaaS", plain: "You use a finished application.", formal: "Software as a Service: the provider runs the whole application; the customer manages data, users and settings.", example: "Microsoft Fabric, Power BI, Gmail." },
    { term: "Region", plain: "A geographic area with a group of data centres.", formal: "A set of data centres within a latency-defined perimeter connected by a dedicated network.", example: "Central India (Pune), AWS ap-south-1 (Mumbai)." },
    { term: "Availability zone", plain: "A separate building or campus inside a region with its own power.", formal: "A physically separate location within a region with independent power, cooling and networking.", example: "Central India zones 1, 2 and 3." },
    { term: "Paired region", plain: "A partner region for disaster recovery.", formal: "Azure's designated region pair in the same geography, used for geo-redundant replication and sequenced updates.", example: "Central India ↔ South India." },
    { term: "Edge location", plain: "A small site near users for faster delivery.", formal: "A point of presence used by CDN and network services, separate from regions.", example: "A Kolkata POP serving cached video." },
    { term: "Shared responsibility", plain: "Provider secures the cloud; you secure what you put in it.", formal: "A model that splits security and operational duties between provider and customer, varying by service model.", example: "Provider patches the DB engine; you control who can query it." },
    { term: "High availability", plain: "Keep running when one part fails.", formal: "Design that eliminates single points of failure, typically across zones.", example: "Active-active VMs in two zones." },
    { term: "Disaster recovery", plain: "How you come back after a big failure.", formal: "Processes and infrastructure to restore service in another location after a major outage.", example: "Warm standby in South India." },
    { term: "RTO", plain: "How long you may be down.", formal: "Recovery Time Objective: maximum acceptable time to restore service.", example: "4 hours for dashboards." },
    { term: "RPO", plain: "How much data you may lose, in time.", formal: "Recovery Point Objective: maximum acceptable data loss measured backwards from the failure.", example: "15 minutes of events." },
    { term: "Elasticity", plain: "Capacity grows and shrinks with demand.", formal: "Automatic provisioning and release of resources to match load.", example: "4 VMs at noon, 38 during the final." },
    { term: "Egress", plain: "Data leaving the cloud or a region, which costs money.", formal: "Outbound data transfer, billed per GB beyond free allowances.", example: "Downloading 2 TB of logs to the office." },
    { term: "LRS / ZRS / GRS", plain: "How many copies of your storage and where.", formal: "Azure storage redundancy: locally (one data centre), zone (across zones), geo (plus async copy to the paired region).", example: "The lake uses ZRS with a geo copy (GZRS)." }
  ];

  M.flashcards = [
    { q: "IaaS, PaaS, SaaS: what do you still manage in SaaS?", a: "Data, users and access, settings." },
    { q: "Who patches the OS on a cloud VM?", a: "You. A VM is IaaS." },
    { q: "Region vs availability zone?", a: "Region = geography; zone = separate location inside it with own power, cooling and network." },
    { q: "What does a second zone protect against? A second region?", a: "Zone: a data-centre failure. Region: a regional outage." },
    { q: "Shared responsibility in one line?", a: "Provider secures the cloud; you secure what is in it." },
    { q: "Always the customer's, in every model?", a: "Data, identities and access." },
    { q: "RTO vs RPO?", a: "RTO: how long down. RPO: how much data lost, in time." },
    { q: "Sync replication across zones gives what RPO?", a: "About zero." },
    { q: "Azure storage geo-replication RPO?", a: "Typically under 15 minutes, no SLA." },
    { q: "Four checks to choose a region?", a: "Data rules, latency, service availability, price." },
    { q: "First thing to create in a new cloud account?", a: "A budget with alerts." },
    { q: "Is Microsoft Fabric IaaS, PaaS or SaaS?", a: "SaaS." }
  ];

  M.cheatsheet = [
    "On-prem  -> you run everything",
    "IaaS     -> provider: building, hardware, virtualisation | you: OS and up",
    "PaaS     -> provider: + OS, runtime, patching, backups   | you: code, data, config, access",
    "SaaS     -> provider: the whole app                       | you: data, users, sharing",
    "Region = geography · Zone = separate site in region · Edge = near users",
    "Zone failure  -> spread across 2-3 zones, sync copies, RPO ~0",
    "Region failure -> second region, async copy, RPO minutes, RTO per plan",
    "Choose region: law · latency · services · price",
    "Before any lab: budget + alerts · one resource group · delete when done"
  ];

  M.checklist = [
    { kind: "Explain", text: "IaaS, PaaS and SaaS with one example each and what I still manage" },
    { kind: "Explain", text: "Region vs zone vs edge, and what each protects against" },
    { kind: "Explain", text: "Shared responsibility, including what is always mine" },
    { kind: "Do", text: "Create a budget alert and a resource group, and clean up after a lab" },
    { kind: "Do", text: "Pick a region and zone layout for a brief and justify the cost" },
    { kind: "Debug", text: "Trace a data leak to the customer side using logs" }
  ];

  M.summary = [
    "Cloud is renting IT on demand and paying for use; cloud engineering is choosing, wiring, securing, automating and paying for those pieces.",
    "IaaS, PaaS and SaaS move the responsibility line upward. Pick the highest level that fits.",
    "Regions are geographies; availability zones are separate sites inside them. Zones handle a data-centre failure; only a second region handles a regional one.",
    "HA keeps you running; DR brings you back. RTO is time down, RPO is data lost.",
    "Under shared responsibility, data, identities, access and configuration are always yours, even in SaaS like Fabric.",
    "Pay-as-you-go cuts both ways: elastic capacity for match night, and a bill for anything left running. Budget alerts first."
  ];

  M.teachBack = "In chat, explain in your own words: why did the zone 1 outage go unnoticed in one design and lose the final's data in the other? Then name one thing in Fabric that is still your responsibility. You will get feedback on the gaps.";

  M.next = { id: "s2", label: "Session 1.2", how: "Take the checkpoint quiz, send me your score and the lab results, then say \"next\".", title: "Networking essentials", text: "Next we open the box labelled 'Load balancer' and the lines between nodes: IP addresses and CIDR, virtual networks and subnets, DNS, firewalls and security groups, load balancers, and why the VMs in this scene had no public IP. It opens with recall questions from this session." };
})();
