/* ===== Session 1.1 steps (part B). t is computed from ms and at. ===== */
(function () {
  var S = window.COURSE.modules.s1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var EIGHT_PM = 300000;

  S.push({
    n: 1, from: "eng", to: "lb", type: "hit", at: 0, ms: 240000, info: "terraform apply: Central India, zones 1 and 2",
    caption: "Before the match, the cloud engineer runs one command that creates the load balancer, VMs in two availability zones, a managed database and a storage account in Central India.",
    why: "This is the job in one line: decide where things run and how they survive failure, then create them from code so it can be repeated, reviewed and rebuilt.",
    deep: "Terraform reads a description of the desired resources, compares it with what exists, and calls the provider's API to create the difference. Everything is in one resource group or account so it can be tracked and deleted together. Choosing zones explicitly matters: if you do not ask for zones, many services put everything in one place.",
    say: "I treat infrastructure as code: every resource is declared, reviewed in a pull request and applied by a pipeline, so environments are reproducible and nobody clicks production into existence.",
    tip: "The engineer builds the platform from code before traffic arrives.",
    decode: {
      parts: [{ name: "What gets created", share: 55, fields: [
        f("Region", "centralindia (Pune)", "The geography all of this lives in. Chosen for latency to Indian viewers and to keep data in India."),
        f("Zones", "1 and 2", "Two separate data-centre locations inside the region. One can fail and the other keeps serving."),
        f("Ingest VMs", "2 per zone, autoscale to 20", "Virtual machines that receive events. A scale set adds VMs when CPU rises and removes them after.", true),
        f("Database", "managed, zone-redundant HA", "A PaaS database with a standby copy in the other zone.", true),
        f("Storage", "Standard_ZRS", "Object storage whose data is copied across the region's zones, with a geo copy elsewhere if you choose GRS or GZRS.", true)
      ] }, { name: "Who does what", share: 45, fields: [
        f("Cloud engineer", "builds and runs the platform", "Networks, compute, storage, identity, cost, automation, reliability."),
        f("Data engineer", "builds pipelines on it", "Ingestion, transformation, lake and warehouse models. Uses what the cloud engineer provides, often builds parts of it too."),
        f("DevOps / platform", "builds the delivery path", "CI/CD, templates and self-service so other teams can deploy safely."),
        f("Provider", "runs the data centres", "Buildings, power, hardware, hypervisors and the service APIs.")
      ] }],
      raw: "# main.tf (trimmed, illustrative)\nresource \"azurerm_resource_group\" \"events\" {\n  name     = \"rg-events-prod\"\n  location = \"centralindia\"\n}\n\nresource \"azurerm_linux_virtual_machine_scale_set\" \"ingest\" {\n  name                = \"vmss-ingest\"\n  resource_group_name = azurerm_resource_group.events.name\n  location            = \"centralindia\"\n  sku                 = \"Standard_D2s_v5\"\n  instances           = 4\n  zones               = [\"1\", \"2\"]\n  # ... image, network, autoscale rules\n}\n\n$ terraform apply\nPlan: 14 to add, 0 to change, 0 to destroy.\nApply complete! Resources: 14 added."
    }
  });

  S.push({
    n: 2, from: "viewer", to: "edge", type: "req", at: EIGHT_PM, ms: 12, info: "POST /v1/events {type: play}",
    caption: "At 8 PM a viewer in Kolkata presses Play on the IPL final. In the background, the app sends a 420-byte 'play' event to the nearest point of the internet.",
    why: "Events like this are the raw material of every viewing dashboard: plays, pauses, buffering, finishes.",
    deep: "The video itself streams from a CDN, a separate path. This event goes to your own API. It is small, so bandwidth does not matter; distance and the number of round trips do. The app and the event format are your code in every service model.",
    say: "I separate the playback path from the telemetry path, so a slow analytics backend never makes video start slowly.",
    tip: "A tiny analytics event leaves the viewer's phone.",
    decode: {
      parts: [{ name: "Event body", share: 70, fields: [
        f("event_id", "e7c1…9a2", "Unique id so duplicates can be removed later.", true),
        f("user_key", "u_5f3a… (hashed)", "A pseudonymous id, not the person's phone or email. Personal data is your responsibility in every model.", true),
        f("title_id", "ipl-2026-final", "What they played.", true),
        f("event_ts", "2026-11-19T20:00:00.000+05:30", "When it happened on the device. Clocks drift, so the server also stamps arrival time.", true),
        f("device", "android · app 8.4.1", "Helps debug crashes by app version.", true)
      ] }, { name: "Transport", share: 30, fields: [
        f("Size", "~420 bytes", "Tiny. Millions per hour still add up to gigabytes per day.", true),
        f("Owner", "you", "Your app, your API contract, your data. No service model changes that.")
      ] }],
      raw: "POST /v1/events HTTP/2\nHost: events.example-stream.in\nContent-Type: application/json\n\n{\"event_id\":\"e7c1…9a2\",\"type\":\"play\",\"user_key\":\"u_5f3a…\",\n \"title_id\":\"ipl-2026-final\",\"event_ts\":\"2026-11-19T20:00:00.000+05:30\",\n \"device\":\"android\",\"app\":\"8.4.1\"}"
    }
  });

  S.push({
    n: 3, from: "edge", to: "lb", type: "req", ms: 28, info: "Provider backbone → Central India",
    caption: "The provider's private network carries the event about 1,500 km from Kolkata to the Central India region in Pune.",
    why: "The region you pick sets three things: how far users are (latency), which country's rules apply to the data, and what you pay.",
    deep: "A region is a set of data centres in one geography, connected by a low-latency network. Not every service or VM size exists in every region, and prices differ by region. Some regions are paired with another region in the same geography for disaster recovery: Azure pairs Central India with South India (Chennai). AWS has no automatic pairs; you pick the second region yourself.",
    say: "I choose a region on four checks: data residency and compliance, latency to users, service availability, and price. Then I check whether it has availability zones.",
    tip: "Region choice: latency, law, services and price.",
    decode: {
      parts: [{ name: "Region", share: 60, fields: [
        f("Name", "centralindia", "The API name. The display name is 'Central India', located in Pune."),
        f("Has zones", "yes, 3", "Regions without zones can only give you single-location or cross-region resilience.", true),
        f("Paired region", "South India (Chennai)", "Azure's recommended partner for geo copies. Some services replicate there automatically if you choose geo-redundant options."),
        f("Data rules", "check with legal", "Indian data-protection law (DPDP Act 2023) and many customer contracts shape where data may live. Keeping it in an Indian region is the usual safe default.")
      ] }, { name: "Latency", share: 40, fields: [
        f("Kolkata → Pune", "~28 ms one way", "Illustrative. Light in fibre covers about 200 km per ms, plus routing.", true),
        f("Kolkata → US East", "~120 ms one way", "Why you do not host an Indian audience in Virginia by default.", true)
      ] }],
      raw: "$ az account list-locations --query \"[?name=='centralindia'].{name:name, display:displayName, pair:metadata.pairedRegion[0].name}\" -o table\nName          Display        Pair\n------------  -------------  ----------\ncentralindia  Central India  southindia"
    }
  });

  S.push({
    n: 4, from: "lb", to: "vm1", type: "req", ms: 1, info: "Route to healthy VM in zone 1",
    caption: "The load balancer sends the event to a healthy VM. This time it picks one in zone 1.",
    why: "With healthy VMs in both zones, traffic is spread across both. If a zone fails, the load balancer simply stops sending traffic there.",
    deep: "The load balancer itself is zone-redundant: the provider runs it across zones, so it is not a single point of failure. It probes each VM every few seconds; a VM that fails the probe is taken out of rotation. Zone-to-zone latency is low (Azure quotes under about 2 ms round trip), which is what makes synchronous copies between zones practical.",
    say: "I run active-active across at least two zones, with health probes, so a data-centre failure is a non-event for users rather than an incident.",
    tip: "Spread across zones; health probes skip dead VMs.",
    predict: { question: "The load balancer has healthy VMs in zone 1 and zone 2. Where does this event go?",
      options: ["Always zone 1; zone 2 only wakes up if zone 1 fails", "To a healthy VM in either zone; traffic is spread across both", "To both zones, one copy each"], answer: 1,
      explain: "This is active-active. Both zones carry live traffic all the time, so you know zone 2 works before you need it. Standby capacity that never serves traffic tends to be broken when you finally fail over. Sending duplicates to both would double the work and the data." },
    decode: {
      parts: [{ name: "Availability zone", share: 60, fields: [
        f("Definition", "a separate location in the region", "One or more data centres with independent power, cooling and network."),
        f("Distance", "kilometres apart, low latency", "Far enough that a fire or power cut rarely hits two; close enough for fast copying. AWS keeps zones within about 100 km of each other."),
        f("Zone names", "1, 2, 3 (Azure) · ap-south-1a… (AWS)", "Logical names. Your 'zone 1' may be a different building from another customer's 'zone 1'.")
      ] }, { name: "Routing", share: 40, fields: [
        f("Health probe", "HTTP /healthz every 5 s", "Two failed probes and the VM is out of rotation.", true),
        f("Chosen backend", "10.20.1.4 (zone 1)", "A private address. The VM has no public IP; only the load balancer is reachable from the internet.", true)
      ] }],
      raw: "probe vm-ingest-1 (zone 1) GET /healthz 200 3ms\nprobe vm-ingest-3 (zone 2) GET /healthz 200 3ms\nroute POST /v1/events -> 10.20.1.4:8080 (zone 1)"
    }
  });

  S.push({
    n: 5, from: "vm1", to: "db", type: "write", ms: 3, info: "INSERT INTO play_events",
    caption: "The ingest service on the VM checks the event and writes it into a managed database.",
    why: "Here two service models meet: the VM is IaaS (you patch its OS), the database is PaaS (the provider patches and backs it up).",
    deep: "On the VM you own the operating system, runtime, agents, disk encryption settings and the app. On the managed database you own the schema, queries, users, firewall rules and data, while the provider runs the engine, patches, backups and failover. That shift is why teams prefer PaaS when it fits: fewer things to keep alive at 3 AM.",
    say: "I default to PaaS for stateful pieces like databases, because backups, patching and failover are the hardest things to run well yourself.",
    tip: "IaaS VM writes to a PaaS database.",
    decode: {
      parts: [{ name: "Provider manages", share: 45, fields: [
        f("Hardware and hypervisor", "provider", "For both the VM and the database."),
        f("DB engine patches, backups, failover", "provider", "Because the database is PaaS. On a VM you would do all of these yourself."),
        f("VM operating system", "you", "IaaS: the provider gives you the machine, not a maintained OS.")
      ] }, { name: "You manage", share: 55, fields: [
        f("Schema and SQL", "play_events table", "Design, indexes, query cost."),
        f("Who can connect", "DB users, firewall rules", "Misconfigured access is the most common cloud incident. It is always on your side."),
        f("Data", "personal and business data", "Classification, retention, deletion requests. Never the provider's job.")
      ] }],
      raw: "INSERT INTO play_events (event_id, user_key, title_id, event_ts, received_at, device)\nVALUES ('e7c1…9a2', 'u_5f3a…', 'ipl-2026-final',\n        '2026-11-19 20:00:00+05:30', now(), 'android');\n-- 1 row, 3 ms"
    }
  });

  S.push({
    n: 6, from: "db", to: "dbs", type: "write", ms: 2, info: "Sync copy to standby in zone 2",
    caption: "Before saying 'saved', the database copies the write to its standby in zone 2.",
    why: "If zone 1 fails a second later, the standby already has this row. That is how you get zero data loss for a zone failure.",
    deep: "Synchronous replication waits for the second copy before confirming, which costs a millisecond or two and is only practical because zones are close. Across regions, copies are usually asynchronous: faster for the writer, but the far copy can be a few seconds or minutes behind.",
    say: "Within a region I replicate synchronously across zones for an RPO of zero; across regions I accept asynchronous replication and agree the RPO with the business.",
    tip: "Zone-redundant HA: the standby has every committed row.",
    decode: {
      parts: [{ name: "Replication", share: 100, fields: [
        f("Mode", "synchronous", "The commit waits for the standby. No committed row exists in only one zone."),
        f("Extra latency", "~1 to 2 ms", "The price of not losing data.", true),
        f("RPO for a zone failure", "0", "RPO = how much data you can lose. Zero here, for this design.", true),
        f("Failover time", "about 1 to 2 minutes", "Illustrative. Depends on the service; check its docs. This is part of RTO.", true)
      ] }],
      raw: "replication: primary=zone1 standby=zone2 mode=sync\nlsn 0/5A3F2C18 flushed on standby in 1.6 ms"
    }
  });

  S.push({
    n: 7, from: "db", to: "vm1", type: "resp", ms: 1, info: "COMMIT OK",
    caption: "The database confirms: the event is stored in two zones.",
    why: "The ingest service only replies to the app once the data is safe. Replying earlier would risk losing events silently.",
    deep: "This ordering (store safely, then acknowledge) is a small example of a big rule in data engineering: never tell the sender 'done' before the data is durable.",
    say: "Acknowledge after durability, not before.",
    tip: "Saved in two zones.",
    decode: { parts: [{ name: "Result", share: 100, fields: [
      f("Status", "COMMIT", "Durable in both zones."),
      f("Elapsed", "6 ms", "Insert plus synchronous copy.", true)
    ] }], raw: "COMMIT\n-- duration 6.1 ms" }
  });

  S.push({
    n: 8, from: "vm1", to: "viewer", type: "resp", ms: 40, info: "202 Accepted (~86 ms total)",
    caption: "The app gets '202 Accepted' about 86 ms after the tap. The viewer never noticed; the match was already playing.",
    why: "Most of those 86 ms were distance, not computing. That is why region choice matters more than server speed for users.",
    deep: "Breakdown: 12 + 28 ms there, about 6 ms inside the region, 40 ms back. The cloud engineer controls region and zones; the data engineer cares that the event arrived once, complete, with both device and server timestamps.",
    say: "End-to-end latency is network plus server time; for a nearby region the network still dominates.",
    tip: "The round trip is done.",
    decode: { parts: [{ name: "Response", share: 100, fields: [
      f("Status", "202 Accepted", "Means 'received and stored'. Processing for dashboards happens later."),
      f("Network share", "~80 ms of 86", "Distance, not code.", true)
    ] }], raw: "HTTP/2 202\ncontent-type: application/json\n\n{\"status\":\"accepted\",\"event_id\":\"e7c1…9a2\"}" }
  });

  S.push({
    n: 9, from: "db", to: "lake", type: "write", at: EIGHT_PM + 6 * 3600000, ms: 360000, info: "Nightly export: 48 M events → Parquet",
    caption: "At 2 AM a scheduled job copies the day's 48 million events into object storage as Parquet files, the data lake's raw (bronze) layer.",
    why: "Databases are built for many small live writes. Scanning millions of rows for analysis belongs in cheap, scalable object storage. Session 1.6 covers lakes and medallion layers in depth.",
    deep: "Object storage is a PaaS service that stores files (objects) in containers or buckets and scales without you managing disks. ZRS keeps three copies across the region's zones. GRS or GZRS add an asynchronous copy in the paired region. On AWS, S3 Standard stores data across at least three zones by default; copying to another region is a setting you turn on.",
    say: "I land raw data in object storage in an open columnar format like Parquet, partitioned by date, so any engine can read it and storage stays cheap.",
    tip: "Live database to cheap lake storage, once a night.",
    decode: {
      parts: [{ name: "Files", share: 55, fields: [
        f("Path", "bronze/play_events/date=2026-11-19/", "Partitioned by date so queries for one day read one folder.", true),
        f("Format", "Parquet, snappy", "Columnar and compressed: queries read only the columns they need."),
        f("Size", "~3.1 GB for 48 M rows", "Illustrative. About 65 bytes per event after compression.", true)
      ] }, { name: "Durability and cost", share: 45, fields: [
        f("Redundancy", "ZRS + geo copy (GZRS)", "Three copies across zones, plus one copy in South India a few minutes behind.", true),
        f("Price", "about US$0.02 to 0.05 per GB-month", "Rough hot-tier range; varies by region, tier and redundancy. Check the pricing page.", true),
        f("Owner of access", "you", "Who can list and read these files is your configuration.")
      ] }],
      raw: "$ az storage fs file list -f bronze --path play_events/date=2026-11-19 --account-name stevents -o table\nName                                         Size\n-------------------------------------------  ---------\nplay_events/date=2026-11-19/part-0000.parquet  129.4 MB\nplay_events/date=2026-11-19/part-0001.parquet  131.0 MB\n… 24 files"
    }
  });

  S.push({
    n: 10, from: "lake", to: "dr", type: "write", ms: 600000, info: "Async geo copy to South India",
    caption: "In the background, storage copies the new files to the paired region about 1,100 km away, usually within minutes.",
    why: "Zones protect you from a building failing. Only a second region protects you from the whole region failing.",
    deep: "Geo-replication is asynchronous. Azure says geo-replication for storage typically completes within 15 minutes but has no SLA on that time, so your RPO for a regional disaster is 'minutes, not zero'. With read-access geo-redundancy (RA-GRS or RA-GZRS) you can read the copy while the primary region is down.",
    say: "For regional disasters I state the RPO honestly: async replication means minutes of possible loss, and I make sure the business has accepted that.",
    tip: "A second region, a few minutes behind.",
    decode: {
      parts: [{ name: "Geo replication", share: 100, fields: [
        f("Target", "southindia", "The paired region, in the same country."),
        f("Mode", "asynchronous", "The writer does not wait. The copy can lag."),
        f("Lag", "~10 min tonight", "Illustrative. 'Typically under 15 minutes', with no SLA.", true),
        f("Last sync time", "02:16:04", "You can read this property to know how far behind the copy is.", true)
      ] }],
      raw: "$ az storage account show -n stevents --expand geoReplicationStats --query geoReplicationStats\n{ \"status\": \"Live\", \"lastSyncTime\": \"2026-11-20T02:16:04+05:30\" }"
    }
  });

  S.push({
    n: 11, from: "saas", to: "lake", type: "req", at: EIGHT_PM + 13.5 * 3600000, ms: 30, info: "Dashboard: plays by title, yesterday",
    caption: "At 9:30 AM you open the viewing dashboard in a SaaS analytics tool such as Power BI or Microsoft Fabric. It reads the lake.",
    why: "SaaS means you bring only data, logic and users. The vendor runs the servers, software, upgrades and scaling.",
    deep: "Fabric is a SaaS platform with OneLake as its storage; it can read external lake files through shortcuts without copying them. Even in SaaS you still own the data, workspace roles, sharing, row-level security and the report logic. Microsoft owns everything underneath.",
    say: "In SaaS my responsibilities shrink to data, identity and access, and configuration, but they never reach zero.",
    tip: "A SaaS tool reads the lake.",
    predict: { question: "Someone shares this dashboard with 'Everyone in the organisation', and contractors see viewer-level data. Under shared responsibility, whose job was it to prevent that?",
      options: ["Microsoft's, because Fabric is SaaS", "Your organisation's: sharing and access settings are the customer's side", "Nobody's; SaaS sharing cannot be controlled"], answer: 1,
      explain: "In every service model, including SaaS, the customer owns data, identities and access. The vendor gives you the controls (workspace roles, sharing settings, sensitivity labels, row-level security). Using them is your job." },
    decode: {
      parts: [{ name: "Vendor manages", share: 40, fields: [
        f("Compute and scaling", "Fabric capacity", "You buy a capacity size; Microsoft runs it.", true),
        f("Software and upgrades", "vendor", "New features arrive without you installing anything.")
      ] }, { name: "You manage", share: 60, fields: [
        f("Who can see it", "workspace roles, sharing, RLS", "Most SaaS data leaks are sharing mistakes, not vendor breaches."),
        f("Data and logic", "semantic model, measures", "Wrong numbers are your bug, not the vendor's."),
        f("Sign-in", "your organisation's Entra ID", "Identity is always yours: MFA, joiners and leavers, guest accounts. Session 1.4.")
      ] }],
      raw: "SELECT title_id, COUNT(*) AS plays\nFROM bronze.play_events\nWHERE event_date = '2026-11-19' AND type = 'play'\nGROUP BY title_id\nORDER BY plays DESC\nLIMIT 10;"
    }
  });

  S.push({
    n: 12, from: "lake", to: "saas", type: "resp", ms: 1800, info: "Top 10 titles · 48 M rows → 10 rows",
    caption: "The engine scans the Parquet files and returns ten rows in under two seconds.",
    why: "Storage and compute are separate: the data sits cheaply in the lake, and compute is only paid for while the query runs.",
    deep: "Separating storage from compute is one of the biggest shifts cloud brought to data work. On-premises, the warehouse server had to be big enough all day for the heaviest query of the morning.",
    say: "I keep storage and compute decoupled so each scales and is paid for independently.",
    tip: "Answer: ten rows.",
    decode: { parts: [{ name: "Result", share: 100, fields: [
      f("Rows scanned", "48,210,442", "Only the needed columns, thanks to Parquet.", true),
      f("Data read", "~410 MB of 3.1 GB", "Columnar files let the engine skip most bytes.", true),
      f("Rows returned", "10", "What the dashboard tile shows.")
    ] }], raw: "title_id          plays\nipl-2026-final    31,804,117\nkbc-s17-e44        1,203,551\n…" }
  });

  S.push({
    n: 13, from: "lb", to: "eng", type: "resp", ms: 0, info: "Daily cost: ₹ 18,960 (E.G.)",
    caption: "Cost Management shows yesterday's bill, split by service. Match night cost about three times a normal day, then dropped back.",
    why: "Pay-as-you-go is the deal: you pay for what ran. Budgets and alerts are how you stop a surprise before it becomes a big one.",
    deep: "Costs follow usage: VM hours scaled up for the match and back down. Storage grows a little every day. Data leaving the cloud (egress) is billed; data coming in is usually free. Tags such as team and env let you split the bill per owner. FinOps is the practice of making teams see and own their spend.",
    say: "I tag every resource with owner and environment, set budgets with alerts at 50, 80 and 100 percent, and review the top cost drivers weekly.",
    tip: "Pay-as-you-go, visible next morning.",
    decode: {
      parts: [{ name: "Bill lines", share: 65, fields: [
        f("Ingest VMs", "₹ 7,820 · peak 38 VMs", "Scaled out for the match, back to 4 after midnight.", true),
        f("Managed DB", "₹ 6,400", "Includes the zone-redundant standby, which roughly doubles the compute cost.", true),
        f("Storage + geo copy", "₹ 1,140", "Cheap per GB, grows daily.", true),
        f("Load balancer + egress", "₹ 3,600", "Egress = data sent out to the internet or across regions.", true)
      ] }, { name: "Guardrails", share: 35, fields: [
        f("Budget", "₹ 4,50,000 / month", "Alerts at 50, 80 and 100 percent to the team inbox.", true),
        f("Tags", "team=data-platform env=prod", "So finance can see who owns what.", true)
      ] }],
      raw: "Service             Cost (INR)\nVirtual Machines      7,820\nAzure Database        6,400\nStorage               1,140\nBandwidth + LB        3,600\nTotal                18,960   (budget used this month: 61%)"
    }
  });
})();
