/* ===== Session 1.5 Core building blocks (one file) ===== */
(function () {
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function fd(raw, k, v, note) { return { parts: [{ name: "Failure", share: 100, fields: [f(k, v, note, true)] }], raw: raw }; }
  var PLAY = 300000;          /* 20:00 */
  var PEAK = 1800000;         /* 20:25 */
  var NEXTAM = 47100000;      /* 09:00 next day */

  var M = window.COURSE.modules.s5 = {
    id: "s5",
    label: "Session 1.5",
    duration: "about 45 minutes plus a 40-minute lab",
    title: "Core building blocks",
    subtitle: "Compute, storage, databases, a queue, monitoring, all created from code",
    scenario: "Match night again, rebuilt properly. Before the toss, a pull request raises the event queue's partitions and a pipeline applies it with Terraform. Then 41,000 play events per second hit a containerised API that scales itself, land in a queue that absorbs the spike (fixing the 30k/s database cap from Session 1.1), are drained by serverless functions into the lake and a NoSQL store, and are watched by monitoring with an alert on queue lag. Next morning, a drift check confirms nobody changed production by hand.",
    fits: "Session 5 of 6 in Part 1. It names every building block you will use: Sessions 1.2 to 1.4 gave you the network, the shell and identity around them; Session 1.6 assembles them into a data platform. Part 2 goes deep per block on Azure (2.4 storage, 2.6 monitoring, 2.11 cost and Bicep/Terraform) and Part 3 on AWS (3.2 S3, 3.4 EC2 and Lambda, 3.5 RDS and DynamoDB, 3.9 CloudWatch, 3.10 IaC). Terraform itself (state, modules, workflows) is owned by the DevOps Explorer Session 6; here you see what IaC does for cloud work and how Bicep and CloudFormation differ.",
    whyDefault: "Interviews and real designs both start with 'which compute, which storage, which database, what in between, how do we see it, how is it created'. One scaled-up night shows why each choice matters.",
    goal: [
      "Place a workload on the compute spectrum (VM, scale set, Kubernetes, managed containers, functions) and justify the choice",
      "Choose between block, file and object storage and between relational, NoSQL and analytical databases",
      "Explain why a queue or event stream sits between a spiky producer and a database, and what consumer lag means",
      "Describe what infrastructure as code gives you (plan, review, apply, drift) and how Terraform, Bicep and CloudFormation differ"
    ],
    essential: [
      ["Essential", "Compute spectrum: VM → scale set → containers (AKS/EKS, Container Apps/Fargate) → functions; what you manage at each"],
      ["Essential", "Storage types: block (disks), file (shares), object (Blob/S3) and tiers hot/cool/cold/archive"],
      ["Essential", "Databases: relational (Azure SQL, PostgreSQL / RDS), NoSQL (Cosmos DB / DynamoDB), warehouse (Fabric/Synapse / Redshift)"],
      ["Essential", "Queue vs event stream (Service Bus / SQS vs Event Hubs / Kinesis); partitions; consumer lag"],
      ["Essential", "Monitoring: metrics, logs, alerts; one alert per user-visible symptom"],
      ["Essential", "IaC: desired state in code, plan before apply, pipelines not laptops, remote state with locking"],
      ["Good to know", "Autoscaling rules, cold starts, caching (Redis), lifecycle policies, Bicep vs Terraform vs CloudFormation"],
      ["Optional now", "Kubernetes internals, service mesh, Terraform modules design (DevOps Explorer)"]
    ],
    recall: [
      { q: "Recall 1.1: in the match-night scene, what hit its limit at about 30k events/s?",
        options: ["The load balancer", "The database's write capacity", "The data lake"], answer: 1,
        explain: "The managed database capped writes around 30k/s (E.G.). Today a queue between the API and the database removes that ceiling for ingestion." },
      { q: "Recall 1.4: the functions that drain the queue write to the lake. How should they authenticate?",
        options: ["Storage account key in app settings", "A managed identity with a data role on bronze", "A SAS token that never expires"], answer: 1,
        explain: "Same rule as the export VM: managed identity plus the narrowest data role." },
      { q: "Recall 1.3: why should a fix be made in the provisioning code rather than only on the VM?",
        options: ["It is faster", "The next rebuild would lose a hand-made fix", "VMs cannot be edited"], answer: 1,
        explain: "Today generalises that: the whole platform is code, and anything changed by hand is drift." }
    ],
    preCheck: [
      { q: "You need to run a 200 ms piece of code for every file that lands in storage, a few thousand times a day. Which compute fits best?",
        options: ["A VM running 24/7", "A serverless function triggered by the storage event", "A Kubernetes cluster"], answer: 1,
        explain: "Short, event-driven, spiky work is what functions are for: no servers, pay per execution." },
      { q: "Where do raw Parquet files for a data lake belong?",
        options: ["Block storage (a managed disk)", "Object storage (Blob / ADLS / S3)", "A file share"], answer: 1,
        explain: "Object storage is cheap, scales without limits you will hit, and every analytics engine reads it directly." },
      { q: "What is the main point of 'terraform plan'?",
        options: ["It creates resources faster", "It shows exactly what will change before anything changes", "It deletes unused resources"], answer: 1,
        explain: "Plan compares code with reality and prints the difference, so a human can review it before apply." }
    ],
    analogy: {
      text: "Think of a stadium on match night. Compute is staff: permanent employees (VMs) you pay all year, agency staff who arrive when the crowd grows (scale sets and containers), and freelancers paid per task (functions). Storage is space: lockers for one person's things (disks), a shared staff room (file shares), and a vast warehouse where you drop labelled boxes (object storage). Databases are filing systems: neat ledgers with rules (relational), quick pigeonholes by name (NoSQL), and the accounts office that sums everything (warehouse). The queue is the turnstile line outside: it lets 41,000 people a second arrive without crushing the ticket desk. Monitoring is the control room with CCTV and alarms. Infrastructure as code is the stadium's blueprint: you rebuild from it, and anyone who moves a wall without updating it causes trouble.",
      breaksWhen: "In a stadium, adding staff takes days. In the cloud a new container starts in seconds and a function in milliseconds, but each has limits (cold starts, partitions, quotas) that only show at peak, which is exactly when you can least afford to learn them."
    },
    overview: {
      simple: "Every cloud system is built from a few kinds of blocks: compute (where code runs), storage (where files live), databases (where structured data lives), messaging (queues that pass work between parts), and monitoring (how you see what is happening). The more managed the block, the less you operate. You create all of them from code, so the platform can be reviewed, repeated and rebuilt.",
      detailed: "Compute ranges from VMs (you manage the OS) through scale sets that add VMs automatically, to containers on Kubernetes (AKS, EKS) or managed container platforms (Azure Container Apps, AWS Fargate/App Runner), to functions (Azure Functions, Lambda) billed per execution. Storage comes as block (managed disks, EBS) attached to one VM, file (Azure Files, EFS) shared over SMB/NFS, and object (Blob/ADLS Gen2, S3) over HTTPS with tiers by access frequency. Databases split into relational OLTP (Azure SQL, PostgreSQL, RDS, Aurora), NoSQL (Cosmos DB, DynamoDB) for key-based access at scale, caches (Redis), and analytical warehouses (Fabric, Synapse, Redshift, Snowflake). Queues (Service Bus, SQS) hand individual messages to one consumer; event streams (Event Hubs, Kinesis, Kafka) keep an ordered, replayable log split into partitions. Monitoring collects metrics, logs and traces (Azure Monitor, CloudWatch) and alerts on symptoms. Infrastructure as code (Terraform, Bicep, CloudFormation) declares the desired state; a plan shows the change; a pipeline applies it.",
      interview: "I choose the most managed block that meets the requirement and move down the stack only for control, compatibility or cost. For spiky ingestion I put an event stream between producers and anything with a fixed write limit, size partitions for peak, and alert on consumer lag. I keep raw data in object storage with lifecycle tiers, use a relational database for transactional state, NoSQL for very high-scale key lookups, and a warehouse or lakehouse for analytics. Everything is created by IaC through a pipeline with remote, locked state, and I run a scheduled plan to detect drift."
    },
    tradeoffs: [
      "VMs vs containers vs functions: full control vs portable packaging vs zero servers; cost per request falls with scale on VMs and rises on functions",
      "Kubernetes (AKS/EKS) vs managed containers (Container Apps/Fargate): every knob vs far less to operate",
      "Queue vs direct database writes: absorbs spikes and decouples, but adds seconds of delay and at-least-once duplicates",
      "Relational vs NoSQL: joins, constraints and transactions vs predictable single-digit-ms lookups at any scale with a designed key",
      "Hot vs cool vs archive storage: cheap reads vs cheap storage; archive needs hours to rehydrate",
      "Terraform vs Bicep vs CloudFormation: multi-cloud and a huge ecosystem vs Azure-native with no state file vs AWS-native with managed stacks"
    ],
    facts: {
      problem: "Every workload needs somewhere to run, somewhere to keep data, a way to cope with peaks, a way to see problems and a repeatable way to be created.",
      useWhen: "Always: these are the nouns of every cloud design and every system design interview.",
      avoidWhen: "Avoid running your own database or Kafka on VMs unless you need something the managed service cannot do; avoid functions for long, steady, heavy compute.",
      numbers: "E.G. Event Hubs Standard: 1 throughput unit ≈ 1 MB/s or 1,000 events/s in · Lambda max 15 min, Azure Functions Consumption default 5 min (max 10) · Blob hot ≈ ₹1.6, cool ≈ ₹0.85, archive ≈ ₹0.08 per GB-month (check region pricing) · container cold start: seconds; function cold start: ~0.2 to a few s.",
      tools: "Azure Container Apps, AKS, Functions, VM Scale Sets, Blob/ADLS Gen2, Azure SQL, PostgreSQL Flexible Server, Cosmos DB, Event Hubs, Service Bus, Azure Monitor; Terraform, Bicep, CloudFormation, Pulumi.",
      failsHow: "Direct writes to a capped database at peak, too few partitions, consumers that cannot keep up, functions timing out, resources changed by hand (drift), local Terraform state, no alert on lag.",
      azure: "VMs, VM Scale Sets, AKS, Container Apps, Functions · Managed Disks, Files, Blob/ADLS Gen2 · Azure SQL, PostgreSQL, Cosmos DB, Redis · Event Hubs, Service Bus, Event Grid · Azure Monitor · Bicep/ARM, Terraform.",
      aws: "EC2, Auto Scaling groups, EKS, ECS/Fargate, App Runner, Lambda · EBS, EFS, S3 · RDS/Aurora, DynamoDB, ElastiCache · Kinesis, MSK, SQS, SNS, EventBridge · CloudWatch · CloudFormation/CDK, Terraform."
    },
    layers: { people: ["eng", "viewer"], net: ["cicd", "state"], compute: ["api", "fn"], data: ["queue", "db", "lake", "mon"] },
    seqOrder: ["eng", "cicd", "state", "viewer", "api", "queue", "fn", "lake", "db", "mon"],
    zones: [
      { id: "rg", x: 262, y: 16, w: 604, h: 400, label: "RG-EVENTS-PROD · CREATED BY TERRAFORM · CENTRAL INDIA", cls: "region" },
      { id: "ingest", x: 280, y: 200, w: 420, h: 200, label: "INGEST PATH", cls: "az" }
    ],
    nodes: [
      { id: "eng", kind: "laptop", label: "Cloud engineer", short: "Engineer", sub: "PR #214", x: 76, y: 90 },
      { id: "cicd", kind: "rocket", label: "CI/CD pipeline", short: "Pipeline", sub: "plan · review · apply", x: 196, y: 90 },
      { id: "state", kind: "doc", label: "Terraform state", short: "State", sub: "blob · locked", x: 196, y: 470 },
      { id: "viewer", kind: "phone", label: "Viewers", short: "Viewers", sub: "41k events/s peak", x: 76, y: 300 },
      { id: "api", kind: "fleet", label: "Events API", short: "API", sub: "Container Apps · 4→60", x: 350, y: 300 },
      { id: "queue", kind: "tray", label: "Event Hubs", short: "Event Hubs", sub: "32 partitions", x: 490, y: 300 },
      { id: "fn", kind: "chip", label: "Consumer functions", short: "Functions", sub: "batch 500", x: 630, y: 300 },
      { id: "lake", kind: "lake", label: "Data lake", short: "Lake", sub: "bronze · hot→cool 30 d", x: 790, y: 300 },
      { id: "db", kind: "cylinder", label: "Cosmos DB", short: "Cosmos DB", sub: "continue-watching", x: 790, y: 120 },
      { id: "mon", kind: "chart", label: "Azure Monitor", short: "Monitor", sub: "metrics · logs · alerts", x: 490, y: 110 }
    ],
    links: [
      { from: "eng", to: "cicd" }, { from: "cicd", to: "state" }, { from: "cicd", to: "api" }, { from: "viewer", to: "api" }, { from: "api", to: "queue" },
      { from: "queue", to: "fn" }, { from: "fn", to: "lake" }, { from: "fn", to: "db" }, { from: "api", to: "mon" }, { from: "queue", to: "mon" }, { from: "mon", to: "eng" }
    ],
    infoAt: [270, 470],
    load: { min: 200, max: 80000, start: 55, unit: "play events/s" },
    loadModel: function (r, f) {
      var parts = f.id === "lag" || f.id === "state" ? 8 : 32, perPart = 1000, tus = Math.min(40, Math.ceil(r / 1000));
      var replicas = Math.min(60, Math.max(4, Math.ceil(r / 1200)));
      var use = {
        api: r / (60 * 1200),
        queue: f.id === "noqueue" ? null : r / 50000,
        fn: f.id === "noqueue" ? null : r / (parts * 1500),
        db: f.id === "noqueue" ? r / 30000 : (r * 0.05) / 30000,
        lake: 0.05 + r / 400000
      };
      var worst = Object.keys(use).filter(function (k) { return use[k] != null && use[k] >= 1; });
      return { use: use, ok: !worst.length,
        line1: r.toLocaleString("en-IN") + " EVENTS/S · " + replicas + " API REPLICAS · " + (f.id === "noqueue" ? "NO QUEUE" : parts + " PARTITIONS"),
        line2: worst.length ? "Over capacity: " + worst.join(", ") + (f.id === "noqueue" ? " · the DB takes every write directly" : " · add partitions or capacity before match night") :
          "Queue absorbs the spike; DB sees 1 in 20 events · E.G. ≈ ₹" + Math.round(replicas * 9 + 40).toLocaleString("en-IN") + "/hour" };
    },
    steps: []
  };
  var S = M.steps;

  S.push({ n: 1, from: "eng", to: "cicd", type: "hit", at: 0, ms: 600000, info: "PR #214: event hub partitions 8 → 32, max replicas 60",
    caption: "19:55, before the toss. Ananya's pull request changes two numbers in Terraform: the event hub's partitions and the API's maximum replicas. A teammate reviews the plan in the PR and approves.",
    why: "Infrastructure changes get the same review as application code. The plan in the PR shows exactly what will change.",
    deep: "Infrastructure as code means the desired state lives in files (main.tf, *.bicep, CloudFormation templates). Benefits: review, history, repeatable environments (dev, test, prod from the same code), disaster recovery by re-applying, and drift detection. The DevOps Explorer Session 6 teaches Terraform properly; here we use it.",
    say: "Production changes go through a pull request with the plan attached, a reviewer, and an automated apply. Nobody clicks production.",
    tip: "Change the platform with a pull request.",
    decode: { parts: [{ name: "Diff", share: 100, fields: [
      f("partition_count", "8 → 32", "Max parallel consumers and ordering lanes.", true), f("max_replicas", "20 → 60", "API can scale further.", true), f("Reviewer", "required", "Branch protection on main.", true)
    ] }], raw: " resource \"azurerm_eventhub\" \"plays\" {\n   name              = \"eh-plays\"\n-  partition_count   = 8\n+  partition_count   = 32\n   message_retention = 1\n }\n resource \"azurerm_container_app\" \"api\" {\n   template {\n-    max_replicas = 20\n+    max_replicas = 60" } });

  S.push({ n: 2, from: "cicd", to: "state", type: "req", ms: 8000, info: "terraform plan: acquire lock, read state",
    caption: "The pipeline runs terraform plan. It locks and reads the state file in a storage account, asks Azure what really exists, and computes the difference.",
    why: "State is Terraform's memory of which real resource belongs to which block of code. Locking stops two applies from colliding.",
    deep: "Remote state lives in a blob container (azurerm backend) or S3 with locking (S3 native locking or DynamoDB). It can contain secrets, so it is protected like a secret. Bicep and CloudFormation do not use a state file you manage: Azure Resource Manager and CloudFormation stacks track it for you, which is one of the real differences between the tools.",
    say: "Terraform state is remote, locked, encrypted and access-controlled; nobody runs apply from a laptop against production.",
    tip: "Read state, compare with reality.",
    decode: { parts: [{ name: "Plan output", share: 100, fields: [f("To add", "0", "", true), f("To change", "2", "Event hub, container app.", true), f("To destroy", "0", "Always read this line first.", true), f("Lock", "acquired", "", true)] }],
      raw: "Acquiring state lock. This may take a few moments...\n  ~ azurerm_eventhub.plays  partition_count: 8 => 32\n  ~ azurerm_container_app.api  template.max_replicas: 20 => 60\nPlan: 0 to add, 2 to change, 0 to destroy." } });

  S.push({ n: 3, from: "cicd", to: "api", type: "hit", ms: 90000, info: "terraform apply: 2 changed",
    caption: "Approved, the pipeline applies the plan with its own identity (federated, no secret, Session 1.4). Two resources update in place.",
    why: "The pipeline's identity, not a person's, makes production changes. Every change is in Git history and the activity log.",
    deep: "Some changes are in-place updates, others force replacement (a new resource and delete of the old one); the plan marks those with -/+. Always read the plan for replacements of stateful resources like databases and storage.",
    say: "Before approving an apply I look for -/+ on anything stateful; replacing a database because of a renamed property is how data gets lost.",
    tip: "Apply exactly what was reviewed.",
    decode: { parts: [{ name: "Apply", share: 100, fields: [f("Identity", "id-terraform-prod (OIDC)", "Contributor on rg-events-prod only.", true), f("Changed", "2", "", true), f("Replaced", "0", "Look for -/+ in the plan.", true)] }],
      raw: "azurerm_eventhub.plays: Modifying... [id=/subscriptions/…/eventhubs/eh-plays]\nazurerm_container_app.api: Modifying...\nApply complete! Resources: 0 added, 2 changed, 0 destroyed." } });

  S.push({ n: 4, from: "viewer", to: "api", type: "req", at: PEAK, ms: 15, info: "POST /v1/events · 41,000/s at 20:25",
    caption: "20:25, the final over. 41,000 play events per second. The API runs as containers on Azure Container Apps, which adds replicas as concurrent requests rise.",
    why: "Containers package the app with its dependencies; a managed container platform handles scaling, TLS and rollout without you running Kubernetes.",
    deep: "Container Apps (built on Kubernetes with KEDA scaling) scales on HTTP concurrency, CPU or queue length, even down to zero. AKS gives full Kubernetes control at the cost of operating it. AWS equivalents: Fargate on ECS or App Runner for managed containers, EKS for Kubernetes. A VM scale set (Session 1.1) also works, but you patch the OS.",
    say: "For stateless HTTP services I default to managed containers: same image locally and in prod, autoscaling on concurrency, no cluster to run.",
    tip: "Containers scale with the crowd.",
    predict: { question: "Each API replica handles about 1,200 events/s. Roughly how many replicas does 41,000/s need?",
      options: ["About 4", "About 35", "About 400"], answer: 1,
      explain: "41,000 / 1,200 ≈ 34, so ~35 replicas, under the new maximum of 60. With the old maximum of 20, the API itself would have saturated, which is why the PR mattered." },
    decode: { parts: [{ name: "Scaling", share: 100, fields: [f("Rule", "http concurrency 80 per replica", "", true), f("Replicas", "4 → 35", "Scaled out in ~2 minutes as traffic rose.", true), f("Max", "60", "From PR #214.", true)] }],
      raw: "$ az containerapp replica list -n ca-events-api -g rg-events-prod --query \"length(@)\"\n35" } });

  S.push({ n: 5, from: "api", to: "queue", type: "write", ms: 8, info: "Publish to Event Hubs · key=user_key → partition 17",
    caption: "The API does not write to a database. It publishes each event to Event Hubs and immediately returns 202. The partition is chosen from a hash of the viewer's key, so one viewer's events stay in order.",
    why: "The event stream absorbs the spike: the API's speed no longer depends on the database's write limit (the 30k/s ceiling from Session 1.1).",
    deep: "An event stream is a durable, append-only log split into partitions; consumers read at their own pace and can replay. A queue (Service Bus, SQS) instead hands each message to one consumer and deletes it. Throughput units (Standard tier) cap ingress at about 1 MB/s or 1,000 events/s each; auto-inflate raises them. Delivery is at-least-once, so consumers must tolerate duplicates (Session 1.6).",
    say: "I put a stream between spiky producers and anything with a fixed write limit, partitioned by a key that needs ordering.",
    tip: "The queue soaks up the spike.",
    predict: { question: "Why put Event Hubs between the API and the databases instead of writing directly?",
      options: ["It makes each event faster to reach the database", "It decouples the API from the slower writers and absorbs peaks; consumers catch up afterwards", "It encrypts the data"], answer: 1,
      explain: "A buffer smooths load. The API stays fast during the spike, consumers drain at a sustainable rate, and if a consumer is down, events wait instead of being lost. The cost is a few seconds of delay and duplicate handling." },
    decode: { parts: [{ name: "Event Hubs", share: 100, fields: [f("Partitions", "32", "Up to 32 consumers in parallel per group.", true), f("Key", "user_key", "Same key → same partition → ordered.", true), f("Capacity", "Premium · 2 processing units", "E.G. headroom past 41k/s; Standard tops out near 40k/s (40 TUs).", true), f("Retention", "1 day", "Consumers can replay.", true)] }],
      raw: "EventDataBatch → eh-plays  partitionKey=u_5f3a…  (→ partition 17)\nIncomingMessages (1 min): 2,460,118   ThrottledRequests: 0" } });

  S.push({ n: 6, from: "queue", to: "fn", type: "req", ms: 200, info: "Function triggered with a batch of 500 events",
    caption: "Azure Functions with an Event Hubs trigger read each partition and process events in batches of 500.",
    why: "Serverless consumers scale with the number of partitions and you pay only while they run.",
    deep: "Functions on a Premium or Flex Consumption plan avoid most cold starts and scale out to one instance per partition. The checkpoint (how far each partition has been read) is stored in a storage account. AWS: Lambda with a Kinesis or SQS event source mapping works the same way. Functions have time limits (Lambda 15 min), so heavy batch work belongs in Spark or containers.",
    say: "I size partitions for the consumer parallelism I need at peak, because a partition is read by one consumer at a time in a group.",
    tip: "Serverless drains the stream.",
    decode: { parts: [{ name: "Consumer", share: 100, fields: [f("Plan", "Flex Consumption", "Fast scale, fewer cold starts.", true), f("Batch", "500 events", "", true), f("Instances", "32", "One per partition.", true), f("Checkpoint", "storage account", "Resume where it left off.", true)] }],
      raw: "[2026-11-19T20:25:03] Executing 'Functions.DrainPlays' (Reason='EventHub', Partition=17, Batch=500)" } });

  S.push({ n: 7, from: "fn", to: "lake", type: "write", ms: 400, info: "Append to bronze/play_events/date=…/hour=20/",
    caption: "The function writes each batch to object storage in the lake's bronze zone, partitioned by date and hour.",
    why: "Object storage is the cheapest durable place for raw data and every engine (Spark, SQL, Fabric) reads it directly.",
    deep: "Object storage stores files as objects addressed by a key (path), accessed over HTTPS, with practically unlimited capacity. ADLS Gen2 adds a real folder hierarchy. A lifecycle policy moves files to cool after 30 days and archive after 365, cutting cost. Block storage (managed disks, EBS) is for one VM's file system; file storage (Azure Files, EFS) is a shared network drive.",
    say: "Raw data goes to object storage with lifecycle tiering; disks are for VMs, file shares for legacy apps that need a mount.",
    tip: "Raw events land in object storage.",
    decode: { parts: [{ name: "Storage choice", share: 100, fields: [f("Type", "object (ADLS Gen2)", "", true), f("Path", "bronze/play_events/date=2026-11-19/hour=20/", "Partition folders make later queries cheaper.", true), f("Lifecycle", "cool after 30 d, archive after 365 d", "", true)] }],
      raw: "{\n  \"rules\": [{ \"name\": \"age-out-bronze\", \"type\": \"Lifecycle\", \"definition\": {\n    \"filters\": { \"prefixMatch\": [\"bronze/\"], \"blobTypes\": [\"blockBlob\"] },\n    \"actions\": { \"baseBlob\": { \"tierToCool\": {\"daysAfterModificationGreaterThan\": 30},\n                                 \"tierToArchive\": {\"daysAfterModificationGreaterThan\": 365} } } } }]\n}" } });

  S.push({ n: 8, from: "fn", to: "db", type: "write", ms: 6, info: "Upsert continue-watching · partition key user_key",
    caption: "For pause and stop events only (about 1 in 20), the function upserts the viewer's playback position into Cosmos DB, so 'continue watching' works on any device.",
    why: "The app needs single-digit-millisecond reads of one viewer's position at huge scale. That is a key-value access pattern, a NoSQL fit.",
    deep: "Relational databases shine at joins, constraints and transactions (subscriptions, payments). NoSQL stores like Cosmos DB and DynamoDB scale horizontally by a partition key and give predictable latency for lookups by that key, but queries across keys are expensive. Pick by access pattern, not fashion. The analytical questions ('plays by title') go to the warehouse in Session 1.6, not here.",
    say: "I choose databases by access pattern: relational for transactions and joins, NoSQL for key lookups at scale, a warehouse or lakehouse for analytics.",
    tip: "Right database for the access pattern.",
    predict: { question: "Which store fits 'get this viewer's last position in this title, millions of times a minute'?",
      options: ["A data warehouse", "A NoSQL key-value/document store keyed by viewer", "A file share"], answer: 1,
      explain: "It is a lookup by a known key with tiny, predictable latency at huge scale. Warehouses are built for scanning and aggregating, not for millions of point reads." },
    decode: { parts: [{ name: "Item", share: 100, fields: [f("id", "u_5f3a…:ipl-2026-final", "", true), f("partition key", "/user_key", "Spreads load across physical partitions.", true), f("position_s", "11,412", "", true), f("RU charge", "~6 RU per upsert", "Cosmos DB bills request units.", true)] }],
      raw: "{ \"id\": \"u_5f3a:ipl-2026-final\", \"user_key\": \"u_5f3a…\", \"title_id\": \"ipl-2026-final\", \"position_s\": 11412, \"device\": \"android\", \"ts\": \"2026-11-19T20:25:03+05:30\" }" } });

  S.push({ n: 9, from: "queue", to: "mon", type: "write", ms: 60000, info: "Metrics: incoming 41k/s, consumer lag 2.1 s",
    caption: "Event Hubs, the API and the functions all send metrics and logs to Azure Monitor. The key number tonight: consumer lag, how far behind the newest event the consumers are.",
    why: "Lag is the one metric that says whether the pipeline keeps up. Two seconds is fine; growing lag means trouble even if nothing has errored yet.",
    deep: "Metrics are numbers over time (cheap, fast, for alerts and charts). Logs are detailed records (queryable with KQL in Log Analytics). Traces follow one request across services (Application Insights, X-Ray). Good alerts fire on symptoms users would notice (errors, latency, lag), not on every CPU blip.",
    say: "I alert on user-visible symptoms: API error rate, p95 latency and consumer lag, with dashboards for the rest.",
    tip: "Watch the lag.",
    decode: { parts: [{ name: "Signals", share: 100, fields: [f("API p95", "41 ms", "", true), f("Errors", "0.02%", "", true), f("Consumer lag", "2.1 s", "", true), f("Alert rule", "lag > 60 s for 5 min → page on-call", "", true)] }],
      raw: "AzureMetrics\n| where ResourceProvider == 'MICROSOFT.EVENTHUB' and MetricName in ('IncomingMessages','OutgoingMessages')\n| summarize sum(Total) by MetricName, bin(TimeGenerated, 1m)" } });

  S.push({ n: 10, from: "mon", to: "eng", type: "resp", ms: 0, info: "Dashboard green · no alerts fired",
    caption: "The dashboard stays green through the final. No alert fires, so nobody is woken.",
    why: "A boring match night is the goal. Silence is only trustworthy if the alerts are good.",
    deep: "Test alerts on purpose (fire a synthetic lag) so silence means 'healthy', not 'broken alerting'. Route alerts through action groups to the on-call channel, with a runbook link in each.",
    say: "Every alert has an owner and a runbook, and we test alerts before big events.",
    tip: "Quiet because healthy.",
    decode: { parts: [{ name: "Alerts", share: 100, fields: [f("Fired", "0", "", true), f("Tested", "synthetic lag test 18:00", "", true)] }], raw: "Alert rules (rg-events-prod): 6 enabled · 0 fired in last 4 h" } });

  S.push({ n: 11, from: "eng", to: "cicd", type: "req", at: NEXTAM, ms: 20000, info: "Nightly drift check: terraform plan → No changes",
    caption: "Next morning, a scheduled pipeline runs terraform plan against production. 'No changes': reality still matches the code.",
    why: "If someone changes a setting in the portal, the plan shows it the next morning, before the next apply silently reverts it or a rebuild loses it.",
    deep: "Drift is any difference between code and reality. Handle it by reverting (apply), adopting it into code, or preventing it with policies and locks. Azure Policy and AWS Config also detect non-compliant settings continuously.",
    say: "We run a scheduled plan as a drift detector and treat any unexpected change as an incident.",
    tip: "Code still equals reality.",
    predict: { question: "Someone changed the Function's plan in the portal last night. What will the next terraform apply do?",
      options: ["Keep the portal change", "Change it back to what the code says", "Fail permanently"], answer: 1,
      explain: "Terraform makes reality match the code. A hand change is reverted at the next apply, which can surprise the person who made it. That is why drift checks and 'no hand changes' rules exist." },
    decode: { parts: [{ name: "Drift check", share: 100, fields: [f("Schedule", "daily 09:00", "", true), f("Result", "No changes", "", true)] }], raw: "No changes. Your infrastructure matches the configuration." } });

  M.failures = [
    { id: "none", label: "Healthy", note: "" },
    { id: "noqueue", label: "No queue: API writes straight to the database",
      note: "The old design: every event is an INSERT into the database. Move the Load slider past 30,000 events/s.",
      fix: "Put an event stream between the API and the writers, return 202 once the event is durably queued, and let consumers write in batches at a sustainable rate. Keep the database for state that needs it.",
      patch: {
        5: { type: "fail", to: "db", info: "INSERT direct · DB at write cap → throttled (429) / timeouts", caption: "Without a buffer, the API waits on the database. Above ~30k/s writes queue up, time out and fail.", why: "The slowest component sets the ceiling for the whole system." },
        6: null, 7: null, 8: null,
        9: { from: "api", type: "fail", info: "p95 4.2 s · 9% of events dropped", caption: "Latency explodes and some events are lost during the final over.", why: "The busiest minutes lose the most data." },
        10: { type: "fail", info: "ALERT: error rate > 5%", caption: "On-call is paged at the worst moment.", why: "" }
      } },
    { id: "lag", label: "Consumers cannot keep up (8 partitions)",
      note: "The PR was never merged. The event hub still has 8 partitions, so at most 8 function instances read at once.",
      fix: "Size partitions for peak consumer parallelism (and note that on Standard tier partition count cannot be lowered later; plan ahead), make consumers faster with bigger batches, and alert on lag growth, not just on errors.",
      patch: {
        1: { info: "PR #214 not merged", type: "fail", caption: "The change sat in review and was never applied.", why: "An unmerged PR is the same as no change." },
        2: null, 3: null,
        6: { type: "fail", info: "Only 8 consumers: lag grows ~4 min per 10 min", caption: "Each partition is read by one instance. Eight instances cannot keep up with 41k/s.", why: "Nothing errors. The pipeline just falls further behind." },
        9: { type: "fail", info: "Consumer lag 9 min and rising", caption: "Monitoring shows lag climbing through the final.", why: "Live dashboards are now 9 minutes stale." },
        10: { type: "fail", info: "ALERT: lag > 60 s for 5 min", caption: "The lag alert fires and on-call raises throughput units, but partitions cannot be changed quickly on this tier.", why: "Good alert, but capacity planning had to happen before the match." }
      } },
    { id: "drift", label: "Someone changed production in the portal",
      note: "During the match, an engineer bumped the Function plan size in the portal 'just in case' and did not tell anyone.",
      fix: "Adopt the change into code if it was right (or revert it), restrict who can write to production (Reader for humans, Contributor only for the pipeline identity), and use resource locks and Azure Policy to stop hand changes.",
      patch: {
        11: { type: "fail", info: "plan: ~ 1 to change (sku FC1 → EP2) · drift", caption: "The morning plan shows a change nobody wrote in code. The next apply would undo it.", why: "Hand changes are invisible to reviews and get reverted or lost later." }
      } },
    { id: "state", label: "Local state, two people apply at once",
      note: "A new team member ran terraform apply from a laptop with an old local state file, at the same time as the pipeline.",
      fix: "Remote backend with locking (azurerm backend or S3 with locking), state access only for the pipeline identity, and applies only from the pipeline.",
      patch: {
        2: { type: "fail", from: "eng", to: "state", info: "Local state on a laptop · no lock", caption: "The laptop's state file is weeks old and nothing stops two applies at once.", why: "Two writers, no lock, stale memory: a recipe for overwrites." },
        3: { type: "fail", from: "eng", info: "apply reverts partitions to 8 and max replicas to 20", caption: "The old code wins and quietly undoes the PR.", why: "The platform shrinks just before the match without any review." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Pick compute for each and say why: (a) nightly 3-hour Spark job, (b) image thumbnail on each upload, (c) a stateless REST API with spiky traffic, (d) a licensed vendor app that needs Windows Server and a GPU.",
      hint1: "How long does it run, how spiky is it, how much control is needed?", hint2: "Functions have time limits.",
      solution: "(a) A managed Spark service (Databricks, Fabric, Synapse, EMR/Glue) that spins up clusters per job. (b) Functions/Lambda on a storage event. (c) Managed containers (Container Apps, Fargate/App Runner). (d) A VM (IaaS), because of OS, licence and GPU needs.",
      why: "This is the most common opener in cloud design interviews." },
    { level: "Medium", task: "The events API peaks at 60k/s. Event Hubs Standard gives ~1,000 events/s per throughput unit (max 40 per namespace) and each consumer instance handles ~1,500 events/s. Is Standard enough? How many partitions?",
      hint1: "40 TUs ≈ 40k events/s.", hint2: "Consumers needed = 60k / 1.5k.",
      solution: "Standard caps around 40k events/s (40 TUs), so 60k/s needs Premium or Dedicated (processing units), or Kafka/another stream. Consumers: 60,000 / 1,500 = 40, so at least 40 partitions; round up for headroom (for example 64 on Premium). Also check the downstream writers can take the rate.",
      why: "Sizing from numbers instead of guessing is what separates a design from a diagram." },
    { level: "Hard", task: "Write the Terraform (or Bicep) resources for: a storage account with ADLS Gen2, public access off, shared keys off, and a lifecycle rule moving bronze/ to cool after 30 days. Then list what the pipeline identity needs to apply it.",
      hint1: "is_hns_enabled = true, shared_access_key_enabled = false.", hint2: "azurerm_storage_management_policy.",
      solution: "resource \"azurerm_storage_account\" \"lake\" { name = \"stlakeprod01\" resource_group_name = azurerm_resource_group.rg.name location = \"centralindia\" account_tier = \"Standard\" account_replication_type = \"ZRS\" is_hns_enabled = true public_network_access_enabled = false shared_access_key_enabled = false allow_nested_items_to_be_public = false } and azurerm_storage_management_policy with a rule filtering prefix_match = [\"bronze/\"] and base_blob { tier_to_cool_after_days_since_modification_greater_than = 30 }. Note: with shared keys off, set storage_use_azuread = true in the provider. Pipeline identity: Contributor on the resource group (plus Storage Blob Data Contributor if Terraform creates containers through the data plane).",
      why: "Turning the Session 1.1, 1.2 and 1.4 rules into code is what a cloud engineer does every week." },
    { level: "Debug", task: "Monday morning the dashboard is 3 hours behind but no errors are logged anywhere. What do you check?",
      hint1: "Something is slow, not broken.", hint2: "Which metric measures 'behind'?",
      solution: "Consumer lag per partition (Event Hubs metrics or checkpoint positions): if one partition lags, look for a hot key or a stuck instance; if all lag, consumers are under-scaled or throttled downstream (Cosmos DB 429s, storage throttling). Check function scale-out and errors in Application Insights, and whether a deploy or config change happened. Then add an alert on lag so it pages next time.",
      why: "Silent lag is common and invisible to error-based alerting." }
  ];

  M.mistakes = [
    { m: "Writing every event straight into a database.", fix: "Buffer with an event stream or queue; batch writes downstream." },
    { m: "Using a database for analytics scans or a warehouse for point lookups.", fix: "OLTP/NoSQL for the app, warehouse or lakehouse for analytics." },
    { m: "Running Kubernetes because it is popular.", fix: "Start with managed containers or functions; choose AKS/EKS when you need what only Kubernetes gives." },
    { m: "Too few partitions.", fix: "Size for peak consumer parallelism; on some tiers you cannot change it later." },
    { m: "Alerting on CPU only.", fix: "Alert on symptoms: errors, latency, lag, freshness." },
    { m: "Changing production in the portal.", fix: "Pipeline-only writes, Reader for humans, drift checks, policies." },
    { m: "Local or unlocked Terraform state.", fix: "Remote backend with locking, protected like a secret." },
    { m: "Leaving everything in the hot tier forever.", fix: "Lifecycle rules by age and access." }
  ];

  M.daily = [
    { p: "Cosmos DB or DynamoDB returns 429 (throttled) at peak.", fix: "Check for a hot partition key, raise throughput or autoscale max, and add retries with backoff in consumers." },
    { p: "A Function times out processing big files.", fix: "Move heavy work to Spark or a container job; keep functions short and event-driven." },
    { p: "terraform plan wants to replace the storage account.", fix: "Stop. Find the property forcing replacement (-/+). Use lifecycle prevent_destroy on stateful resources and fix the code." },
    { p: "Storage bill grows every month.", fix: "Lifecycle rules, delete temp and duplicate data, check snapshots and soft-deleted blobs." },
    { p: "Alerts fire every night at 02:00 during batch runs.", fix: "Tune thresholds or windows to symptoms that matter; noisy alerts get ignored." }
  ];

  M.interview = [
    { q: "Design the ingestion for 50,000 events per second from a mobile app.",
      a: "A stateless API on managed containers behind a layer 7 gateway, authenticating the app, validating and publishing each event to an event stream (Event Hubs Premium, Kinesis or Kafka) partitioned by user key for ordering, returning 202. Consumers (functions or a stream processor) read partitions in parallel, write raw batches to object storage and update any serving store in batches. Monitoring on API errors, latency and consumer lag. Everything in IaC. Sizing: partitions and throughput for peak plus headroom, consumers per partition, and the downstream write limits.",
      followUp: "How do you handle duplicates? (At-least-once delivery: idempotent writes keyed by event id, dedupe in silver.)" },
    { q: "VMs, containers or serverless: how do you choose?",
      a: "By control needed, run time and traffic shape. VMs when I need the OS, special hardware or legacy software. Containers for long-running services and portable packaging; managed containers unless I need Kubernetes features. Functions for short, event-driven, spiky work. I prefer the most managed option that fits, and revisit when cost at steady high volume favours reserved VMs or containers.",
      followUp: "When is serverless more expensive? (Steady, high, constant load where per-execution billing exceeds always-on capacity.)" },
    { q: "Queue vs event stream?",
      a: "A queue (Service Bus, SQS) delivers each message to one consumer, which deletes it; good for task distribution and commands. An event stream (Event Hubs, Kinesis, Kafka) is a retained, ordered, partitioned log that many consumer groups read independently and can replay; good for telemetry, analytics and fan-out. Both are typically at-least-once.",
      followUp: "What does a partition key give you? (Ordering within a key and the unit of parallelism.)" },
    { q: "What is infrastructure as code and why does it matter?",
      a: "Declaring the desired infrastructure in versioned files that a tool turns into API calls. It gives review through pull requests, repeatable environments, fast disaster recovery, an audit trail and drift detection. I run plan in CI, require review, apply from a pipeline identity, keep state remote and locked, and run a scheduled plan to catch drift.",
      followUp: "Terraform vs Bicep vs CloudFormation? (Terraform: multi-cloud, state file, big ecosystem. Bicep: Azure-only, no state file, day-zero support for new Azure features. CloudFormation/CDK: AWS-native stacks with rollback.)" },
    { q: "Block, file and object storage?",
      a: "Block storage is a virtual disk attached to one VM (managed disks, EBS), low latency for OS and databases. File storage is a shared network file system (Azure Files, EFS) for apps that need a mount. Object storage (Blob, ADLS Gen2, S3) stores objects by key over HTTPS, scales without practical limits, has tiers and is the foundation of data lakes.",
      followUp: "Why ADLS Gen2 over plain Blob for a lake? (Hierarchical namespace: real directories, atomic renames, POSIX-style ACLs.)" },
    { q: "What would you monitor for a streaming pipeline?",
      a: "Ingress rate and throttling at the stream, consumer lag per partition, consumer errors and retries, downstream write throttling, end-to-end freshness (newest event in the lake vs now), and API error rate and latency at the front. Alerts on lag, freshness and error rate; dashboards for the rest; runbooks linked from each alert.",
      followUp: "Freshness vs lag? (Lag is consumer position vs stream head; freshness is the age of the newest data where users read it.)" }
  ];

  M.spoken60 = "I build cloud systems from a few block types and pick the most managed one that fits. Compute: VMs only when I need the OS; managed containers for services; functions for short event-driven work. Storage: disks for VMs, file shares for apps that need a mount, object storage with lifecycle tiers for data. Databases by access pattern: relational for transactions, NoSQL for key lookups at scale, a warehouse or lakehouse for analytics. Between a spiky producer and anything with a write limit I put an event stream, partitioned for ordering and parallelism, and I alert on consumer lag, errors and latency. And all of it is created from code: pull request, plan, review, apply from a pipeline, remote locked state, and a daily plan to catch drift.";

  M.glossary = [
    { term: "VM scale set / Auto Scaling group", plain: "A group of identical VMs that grows and shrinks.", formal: "Managed set of VMs with autoscale rules and a shared image.", example: "Session 1.1 ingest VMs." },
    { term: "Container", plain: "An app packaged with everything it needs.", formal: "An isolated process from an image (OCI) sharing the host kernel.", example: "ca-events-api image." },
    { term: "Kubernetes (AKS/EKS)", plain: "A system that runs and heals containers across machines.", formal: "Container orchestrator with pods, deployments, services and controllers.", example: "AKS cluster for many services." },
    { term: "Managed containers", plain: "Run containers without running Kubernetes.", formal: "Serverless container platforms with built-in scaling and ingress.", example: "Azure Container Apps, AWS Fargate." },
    { term: "Function (serverless)", plain: "Code that runs on an event, billed per run.", formal: "FaaS: event-triggered, short-lived executions managed by the platform.", example: "DrainPlays function." },
    { term: "Cold start", plain: "Delay when a new instance starts.", formal: "Latency to initialise a runtime before handling the first request.", example: "~1 s on a consumption plan." },
    { term: "Block / file / object storage", plain: "Disk / shared drive / warehouse of files by key.", formal: "Volume-level vs network file system vs HTTP object store.", example: "Managed disk / Azure Files / ADLS." },
    { term: "Storage tier", plain: "Price level by how often you read.", formal: "Hot, cool, cold, archive with different storage and access costs.", example: "Cool after 30 days." },
    { term: "OLTP vs OLAP", plain: "Running the app vs analysing it.", formal: "Many small transactions vs large scans and aggregations.", example: "Azure SQL vs Fabric warehouse." },
    { term: "NoSQL", plain: "Databases built for scale by key, not joins.", formal: "Key-value, document, wide-column or graph stores, partitioned horizontally.", example: "Cosmos DB, DynamoDB." },
    { term: "Event stream", plain: "A replayable, ordered log of events.", formal: "Partitioned append-only log with consumer groups and offsets.", example: "Event Hubs, Kinesis, Kafka." },
    { term: "Queue", plain: "A to-do list where each item goes to one worker.", formal: "Message broker with per-message delivery, locking and deletion.", example: "Service Bus, SQS." },
    { term: "Partition", plain: "One lane of a stream.", formal: "Ordered sub-log; unit of ordering and parallelism.", example: "32 partitions." },
    { term: "Consumer lag", plain: "How far behind the readers are.", formal: "Difference between latest offset and committed offset (or time).", example: "2.1 s." },
    { term: "Infrastructure as code", plain: "The platform written as code.", formal: "Declarative definitions applied by a tool to reach a desired state.", example: "Terraform, Bicep, CloudFormation." },
    { term: "Drift", plain: "Reality no longer matches the code.", formal: "Out-of-band changes to managed resources.", example: "Plan changed in portal." }
  ];

  M.flashcards = [
    { q: "Compute spectrum from most to least you manage?", a: "VM → scale set → Kubernetes → managed containers → functions." },
    { q: "When choose a VM?", a: "Need OS control, special hardware or legacy software." },
    { q: "Lambda max run time?", a: "15 minutes." },
    { q: "Block vs file vs object?", a: "Disk for one VM · shared network drive · objects by key over HTTPS." },
    { q: "Relational vs NoSQL in one line?", a: "Joins and transactions vs key lookups at scale." },
    { q: "Queue vs stream?", a: "One consumer per message, deleted vs retained, replayable log read by many groups." },
    { q: "What sets max consumer parallelism in Event Hubs/Kinesis?", a: "Number of partitions/shards." },
    { q: "The key streaming metric?", a: "Consumer lag (and end-to-end freshness)." },
    { q: "IaC loop?", a: "PR → plan → review → apply from pipeline → drift check." },
    { q: "Where does Terraform state live?", a: "Remote backend with locking, protected like a secret." },
    { q: "Bicep's big difference from Terraform?", a: "Azure-only, no state file (ARM tracks state)." },
    { q: "Plan line to read first?", a: "Destroy / replace (-/+) count." }
  ];

  M.cheatsheet = [
    "Compute:   VM (OS yours) · VMSS/ASG · AKS/EKS · Container Apps/Fargate · Functions/Lambda",
    "Storage:   disk (one VM) · files (mount) · object (lake) · hot→cool→cold→archive",
    "Databases: SQL/PostgreSQL/RDS (OLTP) · Cosmos/DynamoDB (key) · Redis (cache) · Fabric/Synapse/Redshift (OLAP)",
    "Messaging: Service Bus/SQS (queue) · Event Hubs/Kinesis/Kafka (stream) · Event Grid/EventBridge (events)",
    "Spike rule: producer → stream → consumers in batches → capped stores",
    "Monitor:   metrics + logs + traces · alert on errors, latency, lag, freshness",
    "IaC:       PR → plan → review → apply (pipeline identity) · remote locked state · daily drift plan",
    "Tools:     Terraform (multi-cloud, state) · Bicep (Azure, no state) · CloudFormation/CDK (AWS stacks)"
  ];

  M.checklist = [
    { kind: "Explain", text: "The compute spectrum and when to pick each" },
    { kind: "Explain", text: "Block vs file vs object storage and storage tiers" },
    { kind: "Explain", text: "Relational vs NoSQL vs warehouse by access pattern" },
    { kind: "Explain", text: "Why a stream sits between producers and databases, and what lag means" },
    { kind: "Do", text: "Create, change and destroy resources with Terraform; read a plan" },
    { kind: "Debug", text: "Spot drift and a lagging pipeline from metrics and plans" }
  ];

  M.summary = [
    "Five block types: compute, storage, databases, messaging, monitoring. Pick the most managed one that fits.",
    "Compute runs from VMs (you own the OS) to functions (you own only code). Functions have time limits; VMs have patching.",
    "Object storage is the base of data lakes; tier it by age. Disks are for VMs, file shares for mounts.",
    "Choose databases by access pattern: OLTP, key lookups, or analytics.",
    "Streams absorb spikes; partitions give order and parallelism; consumer lag is the metric to alert on.",
    "Infrastructure as code: reviewed plans, pipeline applies, remote locked state, drift checks."
  ];

  M.teachBack = "In chat, explain in your own words why the 'no queue' design loses events above 30k/s and the queue design does not, and what you give up by adding the queue. Then say what a terraform plan would show if someone changed a setting in the portal.";

  M.next = { id: "s6", label: "Session 1.6", how: "Take the checkpoint quiz, send me your score and Lab 1.5 results, then say \"next\".", title: "Data engineering on the cloud", text: "Last session of Part 1: the raw events become a dashboard. Lakes, warehouses and lakehouses, bronze/silver/gold, batch and streaming pipelines, data quality, Azure vs AWS vs Fabric side by side, certifications, and how Parts 2 and 3 build on all six sessions. It opens with recall questions from 1.1 to 1.5." };

  M.compare = {
    bars: [
      { title: "Object storage price by tier", sub: "Approx. ₹ per GB-month, Azure Blob LRS, India regions (E.G., check current pricing)", log: true,
        rows: [
          { label: "Hot", value: 1.6, show: "≈ ₹1.6" }, { label: "Cool (30-day minimum)", value: 0.85, show: "≈ ₹0.85", color: "var(--c-resp)" },
          { label: "Cold (90-day minimum)", value: 0.3, show: "≈ ₹0.3", color: "var(--c-write)" }, { label: "Archive (180-day min, hours to read)", value: 0.08, show: "≈ ₹0.08", color: "var(--c-write)" }
        ],
        read: "Storing is cheap and falls ~20× from hot to archive, but reads, early deletion and rehydration cost more in colder tiers. Tier by how often data is read, not by age alone." },
      { title: "Time to get new compute running", sub: "Typical, seconds, log scale (E.G.)", log: true,
        rows: [
          { label: "Function (warm)", value: 0.01, show: "~10 ms" }, { label: "Function (cold start)", value: 1, show: "~0.2 to a few s", color: "var(--c-resp)" },
          { label: "Container replica", value: 8, show: "~5 to 30 s", color: "var(--c-resp)" }, { label: "VM in a scale set", value: 90, show: "~1 to 3 min", color: "var(--c-write)" },
          { label: "Spark cluster", value: 300, show: "~3 to 7 min (pools faster)", color: "var(--c-fail)" }
        ],
        read: "The more managed and smaller the unit, the faster it scales. That is why spiky front ends use containers or functions and batch jobs tolerate cluster start times." }
    ],
    tables: [
      { title: "Building blocks on Azure and AWS",
        head: ["Block", "Azure", "AWS", "Same / different"],
        rows: [
          ["VMs + autoscale", "Virtual Machines, VM Scale Sets", "EC2, Auto Scaling groups", "Same"],
          ["Kubernetes", "AKS", "EKS", "Same; control plane free on AKS Free tier, paid on EKS"],
          ["Managed containers", "Container Apps, App Service", "ECS on Fargate, App Runner", "Similar"],
          ["Functions", "Azure Functions", "Lambda", "Lambda 15 min max; Functions limits vary by plan"],
          ["Object storage", "Blob Storage / ADLS Gen2", "S3", "ADLS adds real folders and ACLs"],
          ["Block / file", "Managed Disks / Azure Files", "EBS / EFS, FSx", "Same"],
          ["Relational", "Azure SQL, PostgreSQL/MySQL Flexible Server", "RDS, Aurora", "Same"],
          ["NoSQL", "Cosmos DB", "DynamoDB", "Cosmos is multi-API; DynamoDB key-value/document"],
          ["Event stream", "Event Hubs (Kafka-compatible)", "Kinesis Data Streams, MSK", "Partitions vs shards"],
          ["Queue / pub-sub", "Service Bus, Storage Queues, Event Grid", "SQS, SNS, EventBridge", "Same ideas"],
          ["Monitoring", "Azure Monitor, Log Analytics, App Insights", "CloudWatch, X-Ray", "KQL vs CloudWatch Logs Insights"],
          ["IaC", "Bicep/ARM, Terraform", "CloudFormation/CDK, Terraform", "Terraform works on both"]
        ] },
      { title: "Which database?",
        head: ["Access pattern", "Pick", "Streaming example"],
        rows: [
          ["Transactions, joins, constraints", "Relational (Azure SQL, PostgreSQL, RDS)", "Subscriptions, payments"],
          ["Lookup by key, huge scale, ms latency", "NoSQL (Cosmos DB, DynamoDB)", "Continue-watching position"],
          ["Repeated reads of hot data", "Cache (Redis)", "Home-page rails"],
          ["Scans and aggregations over history", "Warehouse / lakehouse (Fabric, Synapse, Redshift, Databricks SQL)", "Plays by title by hour"],
          ["Search by text", "Search (Azure AI Search, OpenSearch)", "Title search"]
        ] },
      { title: "Terraform, Bicep or CloudFormation? (Terraform deep dive: DevOps Explorer Session 6)",
        head: ["", "Terraform", "Bicep", "CloudFormation / CDK"],
        rows: [
          ["Clouds", "Azure, AWS, GCP, SaaS", "Azure only", "AWS only"],
          ["State", "State file you store and lock", "None to manage (ARM is the state)", "Managed stacks"],
          ["Preview", "terraform plan", "what-if", "change sets"],
          ["New service support", "Days to weeks (provider)", "Day zero", "Usually day zero"],
          ["Best when", "Multi-cloud or one tool for everything", "Azure-only teams", "AWS-only teams, want rollback"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1.5 · Infrastructure as code: create, drift, fix, destroy",
    time: "about 40 minutes · ~₹0 (storage account and an event hub namespace for minutes, then destroyed)",
    intro: "You will use Terraform in Azure Cloud Shell (it is pre-installed) to create a lake storage account with the Session 1.1 to 1.4 safety settings, a lifecycle rule and a Basic event hub, read the plan, cause drift in the portal, see it in the next plan, fix it, and destroy everything.",
    steps: [
      { t: "Budget check", body: "Confirm the ₹500 budget and alerts exist. Event Hubs Basic costs a little per hour; you will destroy it within the hour." },
      { t: "Write main.tf", body: "In Cloud Shell: mkdir ~/lab15 && cd ~/lab15, then create main.tf with the code below. Replace SUFFIX with 5 random digits.",
        code: "terraform {\n  required_providers { azurerm = { source = \"hashicorp/azurerm\", version = \"~> 4.0\" } }\n}\nprovider \"azurerm\" {\n  features {}\n  storage_use_azuread = true\n}\nvariable \"suffix\" { default = \"SUFFIX\" }\nresource \"azurerm_resource_group\" \"rg\" {\n  name = \"rg-cloud-s15\"\n  location = \"centralindia\"\n  tags = { course = \"cloud\", session = \"1.5\" }\n}\nresource \"azurerm_storage_account\" \"lake\" {\n  name                            = \"stlake${var.suffix}\"\n  resource_group_name             = azurerm_resource_group.rg.name\n  location                        = azurerm_resource_group.rg.location\n  account_tier                    = \"Standard\"\n  account_replication_type        = \"LRS\"\n  is_hns_enabled                  = true\n  allow_nested_items_to_be_public = false\n  min_tls_version                 = \"TLS1_2\"\n  tags                            = { env = \"lab\" }\n}\nresource \"azurerm_storage_management_policy\" \"tiers\" {\n  storage_account_id = azurerm_storage_account.lake.id\n  rule {\n    name    = \"bronze-to-cool\"\n    enabled = true\n    filters {\n      prefix_match = [\"bronze/\"]\n      blob_types   = [\"blockBlob\"]\n    }\n    actions {\n      base_blob { tier_to_cool_after_days_since_modification_greater_than = 30 }\n    }\n  }\n}\nresource \"azurerm_eventhub_namespace\" \"ns\" {\n  name                = \"evhns-lab${var.suffix}\"\n  location            = azurerm_resource_group.rg.location\n  resource_group_name = azurerm_resource_group.rg.name\n  sku                 = \"Basic\"\n  capacity            = 1\n}\nresource \"azurerm_eventhub\" \"plays\" {\n  name              = \"eh-plays\"\n  namespace_id      = azurerm_eventhub_namespace.ns.id\n  partition_count   = 2\n  message_retention = 1\n}" },
      { t: "Init, plan, apply", body: "Read the plan before typing yes: how many to add? Any destroys?",
        code: "export ARM_SUBSCRIPTION_ID=$(az account show --query id -o tsv)\nterraform init\nterraform plan -out tf.plan\nterraform apply tf.plan" },
      { t: "Cause drift", body: "In the portal, open the storage account → Tags, change env from lab to test, and save. Then plan again. Note what Terraform wants to do.",
        code: "terraform plan" },
      { t: "Fix it the right way", body: "Decide: revert (apply as is) or adopt (change the tag in main.tf to test). Do one, then plan again until it says 'No changes'.",
        code: "terraform apply   # or edit main.tf, then terraform plan" },
      { t: "Change by code", body: "Change partition_count from 2 to 4 and plan. Is it an in-place update or a replacement (-/+)? (On Basic/Standard tiers, partition changes may force a new event hub, which is exactly the kind of line to look for.) Do not apply if it says replace.",
        code: "sed -i 's/partition_count   = 2/partition_count   = 4/' main.tf\nterraform plan | grep -E 'must be replaced|update in-place|Plan:'" },
      { t: "Destroy and confirm", body: "Destroy everything Terraform created, then check the group is gone.",
        code: "terraform destroy -auto-approve\naz group exists -n rg-cloud-s15\ncd ~ && rm -rf ~/lab15" }
    ],
    done: "Send in chat: the 'Plan:' line from the first plan, what the drift plan showed and which fix you chose, whether partition 2 → 4 was update or replace, and the output of az group exists (false)."
  };

  M.quiz = {
    pass: 5,
    items: [
      { q: "A 3-hour nightly transformation job should run on...",
        options: ["A serverless function", "A managed Spark or container job that starts for the run", "The API containers"], answer: 1,
        explain: "Functions have short time limits. Long batch work fits Spark (Databricks, Fabric, Glue) or a container job that runs and stops." },
      { q: "Why does an event stream protect a database during a spike?",
        options: ["It compresses data", "It buffers events so consumers write at a sustainable rate", "It makes the database faster"], answer: 1,
        explain: "The stream absorbs the burst; consumers drain it in batches. The database never sees more than it can take." },
      { q: "Event Hubs has 8 partitions. How many consumer instances in one group can read in parallel?",
        options: ["8", "Unlimited", "1"], answer: 0,
        explain: "Each partition is read by one consumer in a group at a time, so partitions cap parallelism. Size them for peak." },
      { q: "Best store for 'continue watching' position lookups by viewer at huge scale?",
        options: ["Data warehouse", "NoSQL keyed by viewer (Cosmos DB / DynamoDB)", "Archive storage"], answer: 1,
        explain: "Point reads by a known key with millisecond latency at scale is the NoSQL sweet spot." },
      { q: "terraform plan shows '-/+ azurerm_storage_account.lake (forces replacement)'. What do you do?",
        options: ["Apply, it is just an update", "Stop and find the property forcing replacement; replacing the lake would delete data", "Run destroy first"], answer: 1,
        explain: "-/+ means delete and recreate. For stateful resources, find the cause and change the code (and use prevent_destroy)." },
      { q: "Main practical difference between Bicep and Terraform?",
        options: ["Bicep is multi-cloud", "Bicep is Azure-only and has no state file to manage; Terraform is multi-cloud with a state file", "Terraform cannot preview changes"], answer: 1,
        explain: "Bicep compiles to ARM templates and relies on Azure Resource Manager for state; Terraform keeps its own state and works across providers." }
    ]
  };
})();
