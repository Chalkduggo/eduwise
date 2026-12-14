/* ===== Session 1.2 Networking essentials (one file: scene, steps, failures, teach, compare, lab, quiz) ===== */
(function () {
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function fd(raw, k, v, note) { return { parts: [{ name: "Failure", share: 100, fields: [f(k, v, note, true)] }], raw: raw }; }
  var PLAY = 300000;            /* 20:00:00 */
  var EXPORT = 22500000;        /* 02:10:00 */
  var PATCH = 25500000;         /* 03:00:00 */
  var MORNING = 48900000;       /* 09:30:00 */

  var M = window.COURSE.modules.s2 = {
    id: "s2",
    label: "Session 1.2",
    duration: "about 45 minutes plus a 35-minute lab",
    title: "Networking essentials",
    subtitle: "The same play event, opened up at the network level",
    scenario: "The IPL final again. This time we zoom into the lines between the boxes. The viewer's phone asks DNS where events.streamco.in lives, connects over TLS to a public IP on the load balancer, and the event travels into a private virtual network: subnets, firewall rules, private IP addresses, a private endpoint for the database, a NAT gateway for outbound traffic and Bastion for the engineer's SSH. Nothing inside the network has a public IP.",
    fits: "Session 2 of 6 in Part 1 (Foundations). It opens the 'Load balancer' box and the links you saw in Session 1.1. Session 1.3 uses the Bastion path to log in to a VM, 1.4 adds identity on top of network rules, and Part 2 Session 2.3 (VNet, NSGs, private endpoints) and Part 3 Session 3.3 (VPC, security groups, Route 53, ELB) build exactly this on Azure and AWS. General networking (the TCP handshake, DNS internals, OSI layers) is owned by the Network Protocols Explorer; here you get a short recap and the cloud-specific parts.",
    whyDefault: "Most 'it does not connect' tickets in cloud data work are one of four things: DNS answers the wrong address, a firewall rule blocks the port, there is no route, or the thing has no outbound path. Following one event shows all four in the place they happen.",
    goal: [
      "Read an IP address and a CIDR block, split a /16 into subnets, and say how many usable addresses a cloud subnet has",
      "Trace a request through DNS, a public IP, a load balancer, a network security group and a private IP",
      "Explain why data services should sit behind private endpoints and how private DNS makes that work",
      "Choose between a load balancer, an application gateway and a CDN, and explain inbound vs outbound (NAT) paths"
    ],
    essential: [
      ["Essential", "IPv4, private ranges (10/8, 172.16/12, 192.168/16) and CIDR: /16 = 65,536 addresses, /24 = 256"],
      ["Essential", "VNet (Azure) or VPC (AWS), subnets, and why data and compute have no public IP"],
      ["Essential", "Firewall rules: NSG (Azure), security group and NACL (AWS); source, port, protocol, allow or deny"],
      ["Essential", "DNS: name to IP, TTL, and private DNS zones for private endpoints"],
      ["Essential", "TCP vs UDP, ports 443, 22, 5432, 1433; HTTPS = HTTP over TLS"],
      ["Good to know", "Layer 4 vs layer 7 load balancing, health probes, NAT gateway and SNAT ports"],
      ["Good to know", "Peering, hub-and-spoke, VPN and ExpressRoute or Direct Connect (Parts 2 and 3)"],
      ["Optional now", "BGP, IPv6 design, user-defined routes through a firewall appliance"]
    ],
    recall: [
      { q: "Recall 1.1: the load balancer in the match-night scene was 'zone-redundant'. What does that protect against?",
        options: ["A whole-region outage", "Losing one availability zone", "A bad deployment of your app"], answer: 1,
        explain: "Zone-redundant means it keeps working if one zone in the region fails. A region outage needs a second region. Today we look inside that load balancer." },
      { q: "Recall 1.1: in the public-container failure, who was responsible for the leak?",
        options: ["The provider", "The customer, because access settings are the customer's", "Nobody, it was a bug"], answer: 1,
        explain: "Network rules and access are on the customer side of the shared-responsibility line. Private endpoints, which you meet today, are one of the fixes." },
      { q: "Recall 1.1: why is it cheaper to run compute in the same region as the data?",
        options: ["Cross-region transfer is billed and adds latency", "Other regions have slower CPUs", "It is not; region does not matter"], answer: 0,
        explain: "Data leaving a region (egress) costs money and adds tens of milliseconds. Today you will see the numbers in the latency chart." }
    ],
    preCheck: [
      { q: "How many IP addresses are in 10.20.1.0/24?",
        options: ["24", "256", "65,536"], answer: 1,
        explain: "The /24 means the first 24 bits are fixed, leaving 8 bits: 2^8 = 256 addresses. In Azure and AWS, 5 of them are reserved, so 251 are usable." },
      { q: "A database should only be reachable from your app servers. Which is the best default?",
        options: ["Public IP with a strong password", "Private endpoint inside the VNet, public access disabled", "Public IP restricted to the office IP"], answer: 1,
        explain: "A private endpoint gives the database a private IP in your network and lets you switch off public access completely. A password alone protects nothing from scanning and brute force." },
      { q: "Which port does HTTPS use by default?",
        options: ["80", "443", "22"], answer: 1,
        explain: "443 is HTTPS (HTTP inside TLS). 80 is plain HTTP, 22 is SSH." }
    ],
    analogy: {
      text: "Think of a gated housing society. The society (VNet) has its own internal house numbers (private IPs) that mean nothing outside. Each tower is a subnet. The main gate has one public address and a guard with a list (load balancer plus firewall rules): delivery for flat 1-04 on gate 443, yes; anyone for gate 22, no. DNS is the phone directory that turns 'StreamCo events office' into a gate address. The society's own intercom directory (private DNS) gives internal numbers for internal names. Residents going out use the common exit with the society's address on the visitor slip (NAT). Staff come in through a separate guarded service entrance with ID checks (Bastion), not by climbing a balcony.",
      breaksWhen: "A real guard can use judgement. Cloud firewall rules cannot: they match exactly what you wrote, in priority order, and the default for traffic you did not allow is usually deny. Also, unlike a society, you can create a new tower in ten seconds and two societies can accidentally use the same flat numbers (overlapping CIDRs), which breaks peering later."
    },
    overview: {
      simple: "Every machine on a network has an IP address. In the cloud you create your own private network (a VNet on Azure, a VPC on AWS), split it into subnets, and decide with firewall rules which traffic may enter or leave each subnet. Users on the internet reach you through a few public entry points, usually a load balancer with a public IP and a DNS name. Everything behind it, especially databases and storage, uses private IPs only. DNS turns names into addresses; ports say which program on a machine you want.",
      detailed: "An IPv4 address is 32 bits; CIDR notation like 10.20.0.0/16 says how many leading bits are the network. Azure and AWS reserve 5 addresses per subnet (network, gateway, two for DNS, broadcast). Network security groups (Azure) and security groups (AWS) are stateful rules on source, destination, port and protocol: allow the request and the reply is allowed automatically. AWS also has stateless network ACLs at subnet level. A layer 4 load balancer forwards TCP or UDP by IP and port; a layer 7 one (Application Gateway, ALB) reads HTTP and can route by path and terminate TLS. Private endpoints place a PaaS service on a private IP in your subnet; a private DNS zone makes its normal name resolve to that IP. Outbound internet from private subnets goes through a NAT gateway, which translates many private IPs to one static public IP.",
      interview: "I design the network before anything is deployed, because it is the hardest thing to change later. I give each environment a non-overlapping address range from a central plan, split subnets by role (ingress, app, data, management), keep compute and data on private IPs only, put PaaS data services behind private endpoints with public access disabled, and open exactly the ports needed with NSG or security-group rules that reference subnets or groups, not 'any'. Inbound comes through a load balancer or application gateway, outbound through a NAT gateway with a known IP, and admin access through Bastion or SSM, never port 22 on the internet. When something does not connect, I debug in order: DNS, route, firewall, then the service itself."
    },
    tradeoffs: [
      "Public endpoint with IP allow-list vs private endpoint: faster to set up vs no internet exposure at all, at the cost of private DNS work and a small hourly fee",
      "Layer 4 load balancer vs layer 7 gateway: cheaper, faster, any TCP protocol vs path routing, TLS termination and a web firewall",
      "Big subnets vs small subnets: room to grow vs tighter blast radius and clearer rules (you cannot easily resize a subnet that is in use)",
      "NAT gateway vs public IP per VM: one known outbound IP and no inbound exposure vs simpler but every VM is reachable from the internet",
      "Service endpoint vs private endpoint (Azure): free and simple vs a real private IP that also works from on-premises and peered networks"
    ],
    facts: {
      problem: "Services must be reachable by the right callers and invisible to everyone else, with names that keep working when IPs change.",
      useWhen: "Always. Every cloud deployment sits in a network; the only question is whether you designed it or accepted defaults.",
      avoidWhen: "Avoid public IPs on VMs, databases and storage, overlapping address ranges between environments, and 'allow any' rules.",
      numbers: "E.G. /16 = 65,536 addresses · /24 = 256 (251 usable in Azure and AWS) · same-zone RTT < 1 ms · cross-zone ~1 to 2 ms · Mumbai to Chennai ~20 ms · India to US East ~190 to 230 ms · NAT gateway: 64,512 SNAT ports per public IP.",
      tools: "nslookup, dig, curl -v, nc -zv, traceroute, ss, az network watcher (IP flow verify, next hop, connection troubleshoot), AWS Reachability Analyzer and VPC Flow Logs.",
      failsHow: "Private DNS zone not linked, NSG rule with wrong source or priority, no outbound path from a private subnet, overlapping CIDRs that block peering, port 22 open to the internet.",
      azure: "Virtual Network, subnets, NSG, Azure Load Balancer, Application Gateway, Front Door, Private Endpoint + Private DNS zone, NAT Gateway, Bastion, Azure DNS, Network Watcher.",
      aws: "VPC, subnets, security groups + NACLs, NLB, ALB, CloudFront, PrivateLink interface endpoints, gateway endpoints for S3, NAT Gateway, Session Manager or EC2 Instance Connect, Route 53, Reachability Analyzer."
    },
    layers: { people: ["eng", "viewer"], net: ["dns", "edge", "lb", "bas", "nat", "pdns", "repo"], compute: ["vm1", "vm2"], data: ["db", "lake"] },
    seqOrder: ["eng", "viewer", "dns", "edge", "lb", "bas", "vm1", "vm2", "pdns", "db", "lake", "nat", "repo"],
    zones: [
      { id: "vnet", x: 262, y: 16, w: 604, h: 396, label: "VNET vnet-events-prod · 10.20.0.0/16 · CENTRAL INDIA", cls: "region" },
      { id: "sbas", x: 278, y: 42, w: 112, h: 122, label: "BASTION /26", cls: "az" },
      { id: "sapp", x: 404, y: 42, w: 190, h: 356, label: "SNET-APP 10.20.1.0/24", cls: "az" },
      { id: "sdata", x: 610, y: 42, w: 244, h: 214, label: "SNET-DATA 10.20.2.0/24", cls: "az" }
    ],
    nodes: [
      { id: "eng", kind: "laptop", label: "Cloud engineer", short: "Engineer", sub: "home Wi-Fi", x: 76, y: 84 },
      { id: "dns", kind: "lens", label: "Public DNS", short: "DNS", sub: "events.streamco.in", x: 76, y: 206 },
      { id: "viewer", kind: "phone", label: "Viewer app", short: "Viewer", sub: "Kolkata · 4G", x: 76, y: 330 },
      { id: "edge", kind: "cloud", label: "Internet", short: "Internet", sub: "ISP → Azure edge", x: 192, y: 330 },
      { id: "lb", kind: "gateway", label: "Load balancer", short: "LB", sub: "public IP 20.193.45.10", x: 334, y: 300 },
      { id: "bas", kind: "gateway", label: "Azure Bastion", short: "Bastion", sub: "10.20.3.4", x: 334, y: 112 },
      { id: "vm1", kind: "fleet", label: "VMs zone 1", short: "VM 10.20.1.4", sub: "no public IP", x: 500, y: 130 },
      { id: "vm2", kind: "fleet", label: "VMs zone 2", short: "VM 10.20.1.5", sub: "no public IP", x: 500, y: 300 },
      { id: "db", kind: "cylinder", label: "PostgreSQL", short: "DB 10.20.2.5", sub: "public access off", x: 668, y: 136 },
      { id: "lake", kind: "lake", label: "Data lake", short: "Lake 10.20.2.6", sub: "public access off", x: 800, y: 136 },
      { id: "pdns", kind: "chip", label: "Private DNS zone", short: "Private DNS", sub: "privatelink.*", x: 668, y: 330 },
      { id: "nat", kind: "gateway", label: "NAT gateway", short: "NAT", sub: "out: 4.213.88.20", x: 800, y: 330 },
      { id: "repo", kind: "cloud", label: "Package mirrors", short: "pypi / apt", sub: "internet", x: 800, y: 468 }
    ],
    links: [
      { from: "viewer", to: "dns" }, { from: "viewer", to: "edge" }, { from: "edge", to: "lb" }, { from: "lb", to: "vm1" }, { from: "lb", to: "vm2" },
      { from: "vm1", to: "db" }, { from: "vm2", to: "db" }, { from: "vm1", to: "lake" }, { from: "vm2", to: "pdns" }, { from: "vm2", to: "nat" },
      { from: "nat", to: "repo" }, { from: "eng", to: "bas" }, { from: "bas", to: "vm1" }
    ],
    infoAt: [14, 470],
    load: { min: 200, max: 60000, start: 50, unit: "play events/s" },
    loadModel: function (r, f) {
      var perVM = 2500, n = Math.min(40, Math.max(4, Math.ceil(r / (perVM * 0.6)))), dbDown = f.id === "nsgdb" || f.id === "pdns";
      var use = { lb: r / 1000000, vm1: r / (n * perVM), vm2: r / (n * perVM), db: dbDown ? null : r / 30000, nat: f.id === "outbound" ? null : Math.min(1, 0.02 + n * 40 / 64512) };
      var ok = !dbDown && use.db < 1;
      return { use: use, ok: ok,
        line1: r.toLocaleString("en-IN") + " EVENTS/S · " + n + " VMS · ALL ON PRIVATE IPS",
        line2: dbDown ? "App cannot reach the DB: events fail until the network path is fixed" :
          use.db >= 1 ? "DB write cap ~30k/s hit (E.G.) · Session 1.5 adds a queue" :
          "Only the LB and NAT have public IPs · E.G. ~" + Math.round(r * 0.42 * 3600 / 1048576) + " GB/hour of event traffic in" };
    },
    steps: []
  };
  var S = M.steps;

  S.push({ n: 1, from: "viewer", to: "dns", type: "req", at: PLAY, ms: 18, info: "DNS query: events.streamco.in ?",
    caption: "The viewer presses Play. Before the app can send anything, it needs an IP address for events.streamco.in, so the phone asks a DNS resolver.",
    why: "Names stay the same while IPs change. DNS is the first hop of almost every request, and the first thing to check when something 'cannot connect'.",
    deep: "The phone asks its resolver (the mobile operator's or a public one). The resolver walks the hierarchy (root, .in, streamco.in's name servers, which here are Azure DNS) and caches the answer for the record's TTL. A CNAME is an alias to another name; an A record is the final IPv4 address.",
    say: "When a connection fails, I check DNS first: nslookup or dig tells me in a second whether the name even resolves to the address I expect.",
    tip: "Name first, then address.",
    decode: { parts: [{ name: "The query", share: 60, fields: [
      f("Name", "events.streamco.in", "What the app has in its config. Never hard-code an IP."),
      f("Type", "A (IPv4 address)", "AAAA would ask for IPv6. CNAME is an alias, MX is mail, TXT is free text used for verification."),
      f("Protocol", "UDP port 53", "DNS uses UDP for small answers, TCP for large ones and zone transfers.")
    ] }, { name: "Who answers", share: 40, fields: [
      f("Resolver", "operator's DNS in Kolkata", "Caches answers so the next viewer gets it instantly.", true),
      f("Authoritative", "Azure DNS zone streamco.in", "Your team manages these records, usually in Terraform.", true)
    ] }], raw: "$ dig events.streamco.in +noall +answer\nevents.streamco.in.      300  IN  CNAME  pip-events-prod.centralindia.cloudapp.azure.com.\npip-events-prod.centralindia.cloudapp.azure.com. 60 IN A 20.193.45.10" } });

  S.push({ n: 2, from: "dns", to: "viewer", type: "resp", ms: 6, info: "A 20.193.45.10 · TTL 300 s",
    caption: "The answer comes back: a CNAME to the load balancer's Azure name, then its public IP, 20.193.45.10, valid in caches for 300 seconds.",
    why: "TTL decides how fast a change spreads. Lower it before a planned move (to 60 s), raise it again after.",
    deep: "20.193.45.10 is a public, routable address owned by Microsoft and assigned to your load balancer's frontend. Public IPs cost a small hourly fee and are the only addresses in this design that the internet can reach.",
    say: "Before a migration or failover I lower DNS TTLs a day ahead so the switch takes minutes, not hours.",
    tip: "The public entry point has one public IP.",
    decode: { parts: [{ name: "Answer", share: 100, fields: [
      f("Record", "A 20.193.45.10", "The public IP of the load balancer frontend.", true),
      f("TTL", "300 s", "Resolvers keep the answer for 5 minutes before asking again.", true),
      f("Public vs private", "20.x is public", "Private ranges are 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. Anything else is (mostly) public.")
    ] }], raw: "Answer section:\n  events.streamco.in  300  CNAME  pip-events-prod.centralindia.cloudapp.azure.com\n  pip-events-prod...   60  A      20.193.45.10" } });

  S.push({ n: 3, from: "viewer", to: "edge", type: "req", ms: 22, info: "TCP SYN → 20.193.45.10:443, then TLS 1.3",
    caption: "The phone opens a TCP connection to port 443 and does a TLS handshake, so everything after this is encrypted. Its own address is a carrier NAT address, not something you can reach back.",
    why: "Port 443 is HTTPS. TCP gives ordered, reliable delivery; TLS gives encryption and proves the server owns the certificate for events.streamco.in.",
    deep: "TCP needs a three-way handshake (SYN, SYN-ACK, ACK); TLS 1.3 adds one more round trip. On a 4G link with 40 ms round trips that is ~80 ms before the first byte of the event. Keeping connections open (HTTP keep-alive, HTTP/2) avoids paying that on every event.",
    say: "I terminate TLS at the edge or the gateway and keep connections alive, because handshakes, not bandwidth, dominate latency for small events.",
    tip: "Ports pick the program; TLS encrypts.",
    decode: { parts: [{ name: "Connection", share: 60, fields: [
      f("Source", "100.72.14.9:51544", "A carrier-grade NAT address from the mobile network. Ephemeral port chosen by the phone.", true),
      f("Destination", "20.193.45.10:443", "The load balancer's public IP and the HTTPS port."),
      f("Protocol", "TCP + TLS 1.3", "UDP would be used by things like DNS or video calls (and QUIC/HTTP3).")
    ] }, { name: "Ports to know", share: 40, fields: [
      f("443 / 80", "HTTPS / HTTP", "Web and APIs."), f("22 / 3389", "SSH / RDP", "Admin access. Never open to the internet."),
      f("5432 / 1433 / 3306", "PostgreSQL / SQL Server / MySQL", "Databases. Private only.")
    ] }], raw: "Client → 20.193.45.10:443  [SYN]\nServer → Client            [SYN, ACK]\nClient → Server            [ACK]\nTLS 1.3 ClientHello  SNI=events.streamco.in\nTLS 1.3 ServerHello  cert CN=events.streamco.in (valid)" } });

  S.push({ n: 4, from: "edge", to: "lb", type: "req", ms: 6, info: "Frontend 20.193.45.10:443 → backend pool",
    caption: "The packet crosses the internet into Microsoft's network and reaches the load balancer's frontend. The load balancer picks a healthy VM from its backend pool.",
    why: "Only this one public IP is exposed. Everything behind it is private.",
    deep: "Azure Load Balancer is layer 4: it looks at IPs and ports, not HTTP paths, and spreads flows with a hash of source and destination. Health probes every few seconds decide which VMs are 'healthy'. If you need path routing, TLS termination or a web application firewall, you use Application Gateway (regional, layer 7) or Front Door (global, layer 7 at the edge).",
    say: "I choose layer 4 for raw throughput and non-HTTP protocols, and layer 7 when I need routing by path or host, TLS offload or a WAF.",
    tip: "One public door, many private rooms.",
    predict: { question: "This is a layer 4 load balancer. Can it send /v1/events to one set of VMs and /v1/search to another?",
      options: ["Yes, it reads the URL path", "No, layer 4 sees IPs and ports, not URL paths; you need a layer 7 gateway", "Only if the VMs are in different zones"], answer: 1,
      explain: "Layer 4 balancers forward TCP or UDP flows by address and port. Path-based routing needs a layer 7 service such as Application Gateway or an AWS ALB, which reads the HTTP request." },
    decode: { parts: [{ name: "Load balancer", share: 100, fields: [
      f("Frontend", "20.193.45.10:443 TCP", "The public IP and port it listens on.", true),
      f("Backend pool", "vmss-ingest (10.20.1.4, 10.20.1.5, …)", "Private IPs of the VMs in both zones.", true),
      f("Health probe", "HTTP GET /healthz every 5 s", "Two failures in a row and a VM stops getting new flows.", true),
      f("Distribution", "5-tuple hash", "Source IP, source port, destination IP, destination port, protocol.")
    ] }], raw: "lb-events-prod\n  frontend fe-public  20.193.45.10  TCP/443\n  rule     r-https    443 → backend 8443  probe=hp-healthz\n  backend  be-ingest  10.20.1.4 (healthy)  10.20.1.5 (healthy)  …" } });

  S.push({ n: 5, from: "lb", to: "vm1", type: "req", ms: 1, info: "NSG allow 443 → 10.20.1.4:8443",
    caption: "Before the packet reaches the VM, the network security group on snet-app checks its rules. Rule 100 allows TCP 8443 from the load balancer; everything else from the internet is denied.",
    why: "The VM has only a private IP. It cannot be reached from the internet at all, except through the load balancer rule you chose.",
    deep: "NSG rules are checked by priority (lowest number first) and stop at the first match. They are stateful: the reply to an allowed request is allowed automatically. Default rules at priority 65000+ allow traffic inside the VNet and from the Azure load balancer, and deny all other inbound. On AWS the same job is done by a security group on the instance, plus optional stateless NACLs on the subnet.",
    say: "I keep NSG rules narrow and readable: named service tags or application security groups as sources, specific ports, and no 'Any to Any' except the defaults.",
    tip: "Firewall rules decide which packets get in.",
    predict: { question: "The VMs have no public IP. How does the viewer's event still reach them?",
      options: ["It cannot; VMs need public IPs for web traffic", "Through the load balancer's public IP, which forwards to the private IPs", "Through the NAT gateway"], answer: 1,
      explain: "Inbound traffic arrives at the load balancer's public IP and is forwarded to private IPs. The NAT gateway only handles traffic going out. Giving every VM a public IP would expose each one to scanning." },
    decode: { parts: [{ name: "NSG nsg-app (inbound)", share: 100, fields: [
      f("100 allow", "AzureLoadBalancer + Internet → 8443/TCP", "The event path. Matches, so the packet is allowed.", true),
      f("110 allow", "10.20.3.0/26 → 22/TCP", "SSH only from the Bastion subnet.", true),
      f("4096 deny", "Any → Any", "An explicit catch-all deny, so intent is obvious when reading.", true),
      f("65000+", "default rules", "Allow VNet-to-VNet and load balancer probes, deny the rest.")
    ] }], raw: "Priority Name             Source              Dest           Port  Proto Action\n100      allow-lb-https   Internet            10.20.1.0/24   8443  TCP   Allow\n110      allow-bastion    10.20.3.0/26        10.20.1.0/24   22    TCP   Allow\n4096     deny-all         *                   *              *     *     Deny" } });

  S.push({ n: 6, from: "vm2", to: "pdns", type: "req", ms: 2, info: "pg-events.postgres.database.azure.com → 10.20.2.5",
    caption: "The app wants to save the event to the database. It looks up the database's normal public name, and the private DNS zone linked to this VNet answers with a private IP, 10.20.2.5.",
    why: "The app uses the same name everywhere. Inside the VNet the name resolves to the private endpoint, so traffic never leaves your network.",
    deep: "Creating a private endpoint gives the service a network interface with an IP from snet-data. A private DNS zone such as privatelink.postgres.database.azure.com, linked to the VNet, holds an A record for it. Azure's resolver at 168.63.129.16 checks linked private zones first. Without the zone link the name resolves to the public IP, and since public access is disabled, the connection fails.",
    say: "Every private endpoint comes with its private DNS zone and VNet link in the same Terraform module, because a private endpoint without DNS is the most common broken setup.",
    tip: "Private DNS turns the public name into a private IP.",
    decode: { parts: [{ name: "Resolution inside the VNet", share: 100, fields: [
      f("Asked", "pg-events.postgres.database.azure.com", "The name in the app's connection string.", true),
      f("CNAME", "pg-events.privatelink.postgres.database.azure.com", "Azure adds this alias for services with private endpoints."),
      f("Answer", "10.20.2.5", "From the private DNS zone linked to vnet-events-prod.", true),
      f("Resolver", "168.63.129.16", "Azure's built-in DNS for VNets. AWS uses the VPC base address + 2 (for example 10.20.0.2).")
    ] }], raw: "vm-ingest-02:~$ nslookup pg-events.postgres.database.azure.com\nServer:   127.0.0.53\nNon-authoritative answer:\npg-events.postgres.database.azure.com  canonical name = pg-events.privatelink.postgres.database.azure.com\nName:    pg-events.privatelink.postgres.database.azure.com\nAddress: 10.20.2.5" } });

  S.push({ n: 7, from: "vm1", to: "db", type: "write", ms: 4, info: "TCP 10.20.1.4 → 10.20.2.5:5432 (private)",
    caption: "The VM connects to 10.20.2.5 on port 5432. The data subnet's NSG allows 5432 only from snet-app, and the row is written.",
    why: "Two layers of protection: the database has no public route at all, and inside the VNet only the app subnet may talk to it.",
    deep: "Traffic between subnets of the same VNet is routed automatically by the system routes; no gateway needed. The NSG on snet-data has 'allow 5432 from 10.20.1.0/24' and denies everything else. TLS is still used inside the network: private does not mean unencrypted.",
    say: "Network isolation and encryption are layers, not alternatives: private endpoints plus TLS plus identity-based login.",
    tip: "App subnet to data subnet, private all the way.",
    decode: { parts: [{ name: "Path", share: 100, fields: [
      f("Route", "VNet local (system route)", "Subnets in one VNet reach each other without extra configuration.", true),
      f("NSG nsg-data", "allow 10.20.1.0/24 → 5432", "Only the app tier may talk to the database.", true),
      f("Public access", "Disabled", "Even with the password, the internet cannot reach this server.", true)
    ] }], raw: "Network Watcher · IP flow verify\n  Source 10.20.1.4:40112 → 10.20.2.5:5432 TCP  Direction: Outbound\n  Result: Access allowed  Rule: nsg-data/allow-app-pg" } });

  S.push({ n: 8, from: "db", to: "vm1", type: "resp", ms: 3, info: "COMMIT ok",
    caption: "The database confirms the write. The reply passes the NSG without a rule of its own, because NSGs are stateful.",
    why: "Stateful means you write rules for who starts a connection; replies come back on the same connection automatically.",
    deep: "AWS network ACLs are the exception: they are stateless, so you must allow the reply traffic (ephemeral ports 1024-65535) explicitly. That is why most AWS teams use security groups and leave NACLs at default.",
    say: "Security groups and NSGs are stateful, NACLs are stateless; I mostly rely on the stateful layer and keep NACLs simple.",
    tip: "Replies need no extra rule.",
    decode: { parts: [{ name: "Reply", share: 100, fields: [f("Result", "INSERT 0 1 · COMMIT", "One row saved.", true), f("Stateful", "yes (NSG / SG)", "The return path is allowed because the connection was allowed.")] }], raw: "INSERT 0 1\nCOMMIT\n(flow 10.20.2.5:5432 → 10.20.1.4:40112 matched existing connection)" } });

  S.push({ n: 9, from: "vm1", to: "lb", type: "resp", ms: 9, info: "202 Accepted → back to the viewer",
    caption: "The VM answers 202 Accepted. The reply goes back through the load balancer and the internet to the phone. Total time from Play: about 60 ms, mostly the 4G link.",
    why: "Inside the region everything took a few milliseconds. Distance and mobile networks dominate end-to-end latency.",
    deep: "The VM sees the viewer's real source IP (Azure Load Balancer does not hide it), which matters for rate limiting and fraud checks. A layer 7 gateway would add an X-Forwarded-For header instead.",
    say: "I measure latency per hop: DNS, connect, TLS, server time. Usually the network outside my control is the biggest share, so I cut round trips rather than CPU.",
    tip: "Reply retraces the path.",
    decode: { parts: [{ name: "Timing (E.G.)", share: 100, fields: [
      f("DNS", "18 ms (cached next time)", "", true), f("TCP + TLS", "~45 ms on 4G", "", true), f("LB + VM + DB", "~8 ms", "Inside the region.", true), f("Total", "~70 ms first event, ~15 ms after", "Keep-alive saves the handshakes.", true)
    ] }], raw: "HTTP/1.1 202 Accepted\ncontent-length: 0\nx-request-id: 7c1e…" } });

  S.push({ n: 10, from: "vm1", to: "lake", type: "write", at: EXPORT, ms: 9000, info: "Export to lake via private endpoint 10.20.2.6",
    caption: "At 02:10 the export job copies the night's events to the data lake. The storage account also has a private endpoint and public network access is disabled.",
    why: "Data engineering traffic (exports, Spark reads, Data Factory copies) is the biggest flow in most data platforms. Keeping it private avoids exposure and some egress paths.",
    deep: "Storage has separate endpoints per sub-service (blob, dfs, file…). For ADLS Gen2 you usually need private endpoints for both blob and dfs, each with its own private DNS zone. AWS has a free gateway endpoint for S3 that adds a route instead of an IP; interface endpoints (PrivateLink) work like Azure private endpoints.",
    say: "For the lake I create private endpoints for blob and dfs, link both DNS zones, and disable public network access, then test from inside with nslookup.",
    tip: "The lake is private too.",
    decode: { parts: [{ name: "Private endpoints", share: 100, fields: [
      f("blob", "stevents.privatelink.blob.core.windows.net → 10.20.2.6", "", true),
      f("dfs", "stevents.privatelink.dfs.core.windows.net → 10.20.2.7", "ADLS Gen2 APIs use dfs.", true),
      f("Public network access", "Disabled", "Requests from the internet get 403 even with a valid key.", true)
    ] }], raw: "azcopy copy /data/export/2026-11-19 https://stevents.dfs.core.windows.net/bronze/... \nINFO: 24 files, 3.1 GB, 8.9 s  (resolved to 10.20.2.7)" } });

  S.push({ n: 11, from: "vm2", to: "nat", type: "req", at: PATCH, ms: 30, info: "pip install / apt upgrade → outbound via NAT",
    caption: "At 03:00 the VMs install security updates. They have no public IP, so outbound connections leave through the NAT gateway.",
    why: "Private subnets still need to reach the internet for updates and APIs. NAT gives them a way out without giving anyone a way in.",
    deep: "A NAT gateway replaces the private source IP with its own static public IP and keeps a table of connections so replies come back. Each public IP has 64,512 source ports for these translations (SNAT ports); very chatty apps can run out. For new VNets, Azure no longer gives VMs implicit 'default outbound access', so without NAT, a public IP or a firewall, private VMs simply have no internet. Check the current docs for the exact dates.",
    say: "I give every private subnet an explicit outbound path, usually a NAT gateway, so outbound IPs are known and allow-listable by partners.",
    tip: "Out through NAT, never in.",
    decode: { parts: [{ name: "Translation", share: 100, fields: [
      f("Before", "10.20.1.5:51022 → 151.101.0.223:443", "Private source, pypi.org destination.", true),
      f("After", "4.213.88.20:1024 → 151.101.0.223:443", "NAT's public IP and a SNAT port.", true),
      f("Inbound", "not possible", "NAT only translates connections started from inside.")
    ] }], raw: "Get:1 http://azure.archive.ubuntu.com noble-security InRelease [126 kB]\nFetched 4,210 kB in 2s\nCollecting requests==2.32.3 ... Successfully installed" } });

  S.push({ n: 12, from: "nat", to: "repo", type: "req", ms: 40, info: "From 4.213.88.20 to package mirrors",
    caption: "The package mirror sees the NAT gateway's IP, 4.213.88.20, not the VM. A partner API that only allows known IPs can whitelist exactly this address.",
    why: "A stable outbound IP is often a business requirement: payment and ad partners allow-list it.",
    deep: "Without NAT, outbound IPs can change when VMs are recreated, breaking partner allow-lists. AWS works the same way: private subnets route 0.0.0.0/0 to a NAT gateway in a public subnet, which routes to an internet gateway.",
    say: "Partners allow-list our NAT gateway IP, so scaling or replacing VMs never breaks the integration.",
    tip: "One known outbound address.",
    decode: { parts: [{ name: "Outbound", share: 100, fields: [f("Seen by internet", "4.213.88.20", "", true), f("Cost", "hourly + per GB processed", "NAT is not free; data-heavy flows to Azure services should use private endpoints instead.", true)] }], raw: "access log at mirror: 4.213.88.20 GET /simple/requests/ 200" } });

  S.push({ n: 13, from: "eng", to: "bas", type: "req", at: MORNING, ms: 900, info: "az network bastion ssh (TLS 443 to Bastion)",
    caption: "Next morning the engineer needs to look at a VM. They connect to Azure Bastion over HTTPS after signing in to Azure, not to the VM directly.",
    why: "Port 22 is never exposed. Access goes through an identity check and is logged.",
    deep: "Bastion is a managed jump host in its own subnet (AzureBastionSubnet, at least /26). You authenticate to Azure with Entra ID and MFA, then Bastion opens SSH or RDP to the VM's private IP. AWS equivalents: Systems Manager Session Manager (no inbound port at all) or EC2 Instance Connect Endpoint.",
    say: "Admin access goes through Bastion or Session Manager with MFA and logging; no VM has port 22 or 3389 open to the internet.",
    tip: "Admins enter through a guarded side door.",
    decode: { parts: [{ name: "Admin path", share: 100, fields: [
      f("Step 1", "Sign in to Azure (Entra ID + MFA)", "Identity first; Session 1.4.", true), f("Step 2", "HTTPS 443 to Bastion", "Only Bastion has a public endpoint.", true), f("Step 3", "SSH 22 from 10.20.3.4 to 10.20.1.4", "Allowed by NSG rule 110.", true)
    ] }], raw: "$ az network bastion ssh --name bas-events --resource-group rg-events-prod \\\n    --target-resource-id $VM_ID --auth-type ssh-key --username ananya --ssh-key ~/.ssh/id_ed25519" } });

  S.push({ n: 14, from: "bas", to: "vm1", type: "resp", ms: 200, info: "SSH session on 10.20.1.4",
    caption: "Bastion opens SSH to the VM's private IP. The engineer has a shell. Session 1.3 starts exactly here.",
    why: "You get full admin access with zero inbound exposure on the VM itself.",
    deep: "The NSG on snet-app allows port 22 only from the Bastion subnet. Connection logs go to Azure Monitor, so you can see who opened which session and when.",
    say: "I can show who logged into which VM and when, because every session goes through Bastion and is logged.",
    tip: "A shell, privately.",
    decode: { parts: [{ name: "Session", share: 100, fields: [f("From", "10.20.3.4 (Bastion)", "", true), f("To", "10.20.1.4:22", "", true), f("User", "ananya", "Key-based login, no password.", true)] }], raw: "Welcome to Ubuntu 24.04.1 LTS\nananya@vm-ingest-01:~$" } });

  /* ---------- failures ---------- */
  M.failures = [
    { id: "none", label: "Healthy", note: "" },
    { id: "nsgdb", label: "NSG rule blocks the database port",
      note: "Yesterday someone 'tightened' nsg-data and changed the 5432 rule's source from 10.20.1.0/24 to 10.20.10.0/24 (a typo).",
      fix: "Find it with Network Watcher IP flow verify or the NSG's effective rules, correct the source to the app subnet (better: an application security group, so a typo in a CIDR cannot happen), and make NSG changes only through reviewed Terraform. Add an alert on DB connection failures.",
      patch: {
        7: { type: "fail", info: "SYN to 10.20.2.5:5432 · no reply (NSG deny)", caption: "The VM sends a connection request to the database, and nothing comes back. A denied packet is silently dropped, so the app waits.", why: "A timeout (not 'connection refused') is the classic sign of a firewall drop.",
          decode: fd("Network Watcher · IP flow verify\n  10.20.1.4 → 10.20.2.5:5432 TCP\n  Result: Access denied   Rule: nsg-data/DenyAllInbound (65500)", "Result", "Denied by default rule", "No rule matched the real source subnet, so the default deny applied.") },
        8: { type: "fail", from: "db", info: "Timeout after 30 s", caption: "After 30 seconds the database driver gives up.", why: "Timeouts tie up threads; under match-night load the app slows down for everyone." },
        9: { type: "fail", info: "503 after retries", caption: "The viewer's app gets an error. Well-built apps buffer and retry later.", why: "A one-character typo in a firewall rule became an outage." },
        10: { type: "fail", to: "db", info: "Export also fails: DB unreachable" }
      } },
    { id: "pdns", label: "Private DNS zone not linked to the VNet",
      note: "The database was moved to a private endpoint and public access was switched off, but the privatelink DNS zone was never linked to vnet-events-prod.",
      fix: "Link the private DNS zone to the VNet (or to the hub VNet that hosts your DNS), check with nslookup that the name returns 10.20.2.5, and create endpoint, DNS zone and link together in one Terraform module so they cannot drift apart.",
      patch: {
        6: { type: "fail", info: "Name resolves to public IP 52.172.x.x", caption: "The VM asks for the database name and gets the public IP, because no linked private zone overrides it.", why: "Everything about the endpoint is correct except DNS, so the app goes to the wrong address.",
          decode: fd("$ nslookup pg-events.postgres.database.azure.com\nName: pg-events.privatelink.postgres.database.azure.com\nAddress: 52.172.10.44     <-- public, not 10.20.2.5", "Answer", "public IP", "The privatelink zone exists but is not linked to this VNet.") },
        7: { type: "fail", to: "db", info: "Connection rejected: public network access disabled", caption: "The connection goes toward the public endpoint, which refuses it.", why: "Error messages say 'denied' or 'not allowed', which looks like a password problem but is really DNS." },
        8: null,
        9: { type: "fail", info: "503 · every event fails" }
      } },
    { id: "outbound", label: "No outbound path from the private subnet",
      note: "A new subnet was created for extra VMs before the match. It has no NAT gateway, and the VMs have no public IP.",
      fix: "Attach the NAT gateway to the subnet (or route 0.0.0.0/0 to a firewall). In recent Azure VNets subnets are private by default, so outbound must be designed, not assumed. Bake package installs into the VM image so a match-night scale-out does not depend on reaching the internet.",
      patch: {
        11: { type: "fail", info: "pip install: connection timed out", caption: "The new VMs try to install packages at boot and hang. No route leads to the internet.", why: "Scale-out VMs that cannot finish booting never join the load balancer, so you get less capacity exactly when you need more." },
        12: null
      } },
    { id: "open22", label: "SSH open to the internet on a VM",
      note: "To 'debug quickly', someone gave vm-ingest-01 a public IP and added an NSG rule allowing port 22 from Any.",
      fix: "Remove the public IP and the rule, use Bastion or Session Manager, enforce key-only login, and add an Azure Policy that denies NSG rules allowing 22 or 3389 from the internet. Check sign-in logs on the VM for successful logins you do not recognise.",
      patch: {
        13: [{ n: "12b", from: "edge", to: "vm1", type: "fail", at: MORNING - 3600000, ms: 3600000, info: "4,812 SSH login attempts in 1 hour from 140 IPs",
          caption: "Within minutes of the port opening, automated scanners find it and start guessing usernames and passwords.",
          why: "Every public IP on the internet is scanned constantly. An open admin port is found in minutes, not days.",
          tip: "Open port 22 gets brute-forced.",
          decode: { parts: [{ name: "auth.log", share: 100, fields: [
            f("Attempts", "4,812 / hour", "From 140 different source IPs.", true), f("Usernames tried", "root, admin, ubuntu, test", "Default names first.", true), f("Saved by", "key-only login", "Password login was off, so none succeeded. Do not rely on that alone.")
          ] }], raw: "sshd[2211]: Invalid user admin from 185.220.x.x port 50122\nsshd[2214]: Failed password for root from 45.155.x.x port 39444 ssh2\n... (4,810 more)" } }, {}]
      } }
  ];

  /* ---------- teach content ---------- */
  M.practice = [
    { level: "Easy", task: "For 10.30.0.0/16, how many addresses does it contain? Split it into four /18 subnets and write their ranges. How many usable addresses does an Azure /24 subnet give you?",
      hint1: "Every extra bit in the prefix halves the block.", hint2: "/16 → /18 is 2 more bits, so 4 blocks of 16,384.",
      solution: "65,536 addresses. /18s: 10.30.0.0/18 (10.30.0.0 to 10.30.63.255), 10.30.64.0/18, 10.30.128.0/18, 10.30.192.0/18. An Azure /24 has 256 addresses minus 5 reserved = 251 usable (AWS is the same).",
      why: "Subnet maths comes up in every networking interview and in every VNet design review." },
    { level: "Medium", task: "Design the subnets and NSG rules for this scene's VNet: ingress (Application Gateway), app VMs, data (private endpoints), Bastion. Give each a CIDR and list the inbound allow rules for app and data.",
      hint1: "Bastion needs a subnet named AzureBastionSubnet of at least /26.", hint2: "Write rules by subnet or service tag, not 'Any'.",
      solution: "VNet 10.20.0.0/16. snet-ingress 10.20.0.0/24 (App Gateway needs its own subnet), snet-app 10.20.1.0/24, snet-data 10.20.2.0/24, AzureBastionSubnet 10.20.3.0/26. nsg-app: allow 8443 from snet-ingress (or AzureLoadBalancer with a public LB), allow 22 from 10.20.3.0/26, deny rest. nsg-data: allow 5432 and 443 from snet-app (and from a Spark subnet later), deny rest. Leave room: do not use the whole /16 now.",
      why: "Leaving address space for growth (Databricks, Fabric managed endpoints, a second app) avoids painful re-addressing later." },
    { level: "Hard", task: "A Databricks workspace in another VNet (10.40.0.0/16) must read the lake privately, and later the office network (10.20.0.0/16 on-premises) must reach it over VPN. What goes wrong, and what would you change?",
      hint1: "Compare the office range with vnet-events-prod.", hint2: "Peering and VPN routes cannot handle the same range on both sides.",
      solution: "Peering vnet-events-prod with the Databricks VNet works (no overlap) and the lake private endpoint is reachable if the privatelink DNS zones are linked to the Databricks VNet too. The office uses 10.20.0.0/16, the same as vnet-events-prod, so the VPN cannot route to it: overlapping CIDRs. Fix: re-address one side (painful) or put the shared private endpoints in a hub VNet with a unique range and connect office and spokes to the hub. Prevention: a central IP address plan (IPAM) before any VNet is created.",
      why: "Overlapping ranges are the most expensive networking mistake because the fix is re-addressing live systems." },
    { level: "Debug", task: "A Data Factory copy from the lake fails with 'This request is not authorized to perform this operation' right after the storage account got a private endpoint. The key is correct. Walk through your checks in order.",
      hint1: "DNS, route, firewall, service.", hint2: "Where does the Data Factory runtime run, and which DNS does it use?",
      solution: "1) From the runtime's network, nslookup the dfs and blob names: do they return private IPs? 2) Is the runtime inside a network that can reach the endpoint (managed VNet with a managed private endpoint, or a self-hosted runtime in a peered VNet)? The Azure default runtime runs on the public side and will be blocked. 3) Storage firewall: public access disabled means only private endpoints or trusted-service exceptions work. 4) Then identity. Usual fix: managed VNet integration runtime with managed private endpoints for blob and dfs.",
      why: "The error message says 'not authorized', but the cause is network. Knowing that saves hours." }
  ];

  M.mistakes = [
    { m: "Giving VMs, databases or storage public IPs or public access 'for now'.", fix: "Default to private. Use a load balancer or gateway for inbound and private endpoints for data services." },
    { m: "Creating a private endpoint and forgetting private DNS.", fix: "Endpoint, private DNS zone and VNet link always go together. Test with nslookup from inside." },
    { m: "Using the same 10.0.0.0/16 everywhere.", fix: "Keep a central address plan. Every VNet, office and partner network gets a unique range." },
    { m: "NSG rules from 'Any' because the right source was hard to find.", fix: "Use service tags (AzureLoadBalancer, Storage), application security groups, or subnet ranges." },
    { m: "Opening 22 or 3389 to the internet to debug.", fix: "Bastion, Session Manager or Instance Connect Endpoint. Deny such rules with policy." },
    { m: "Reading 'not authorized' as a password problem.", fix: "With private endpoints and firewalls, check DNS and network path before credentials." },
    { m: "Assuming private VMs can always reach the internet.", fix: "Design outbound explicitly: NAT gateway or firewall. Newer VNets have no implicit outbound." }
  ];

  M.daily = [
    { p: "'Could not connect to server: timeout' from a notebook to Azure SQL.", fix: "Timeout means a drop: check NSG or SQL firewall rules and whether the notebook's network can reach the private endpoint." },
    { p: "Spark job is fine in dev, fails in prod with name resolution errors.", fix: "Prod has private endpoints; the cluster's VNet is not linked to the privatelink zones. Link them or use a central DNS resolver." },
    { p: "Partner API rejects requests after you rebuilt the VMs.", fix: "Outbound IP changed. Use a NAT gateway with a static IP and give the partner that IP." },
    { p: "Security asks for a list of everything reachable from the internet.", fix: "List public IPs and their NSG rules (az network public-ip list, Defender for Cloud), or AWS: Elastic IPs, internet-facing LBs, security groups with 0.0.0.0/0." },
    { p: "Cross-region copy is slow and the bill shows bandwidth charges.", fix: "Inter-region traffic is billed and has ~20 ms+ latency. Keep compute with the data, or replicate once on a schedule." }
  ];

  M.interview = [
    { q: "Walk me through what happens when a user opens your app, from DNS to the database.",
      a: "DNS resolves the app's name to the public IP of a load balancer or gateway. The client opens TCP to 443 and does a TLS handshake. The load balancer picks a healthy backend by health probe and forwards to its private IP; the subnet's NSG or security group allows only that port from the load balancer. The app resolves the database name through private DNS to a private endpoint IP and connects on its port; the data subnet only allows the app subnet. The reply returns on the same connection, allowed because the rules are stateful.",
      followUp: "Where would you add a web application firewall? (A layer 7 gateway in front: Application Gateway WAF or Front Door, AWS WAF on ALB or CloudFront.)" },
    { q: "What is CIDR, and how would you plan address space for a data platform?",
      a: "CIDR writes a network as an address and a prefix length: 10.20.0.0/16 fixes 16 bits and leaves 65,536 addresses. I plan from a central range so environments, regions and on-prem never overlap, give each environment a /16 or /20, split subnets by role with room to grow, and remember that Azure and AWS reserve 5 addresses per subnet and that services like Databricks or App Gateway need dedicated subnets.",
      followUp: "What breaks with overlapping ranges? (Peering and VPN routing between them.)" },
    { q: "Security group vs NACL vs NSG?",
      a: "An Azure NSG is a stateful set of prioritised allow or deny rules attached to a subnet or NIC. An AWS security group is stateful, allow-only, attached to an instance or ENI, and can reference other security groups. An AWS NACL is stateless, at subnet level, with numbered allow and deny rules, so return traffic must be allowed too. I use NSGs or security groups as the main control and keep NACLs minimal.",
      trap: "Trap: saying NACLs are stateful. They are not; forgetting ephemeral return ports breaks connections." },
    { q: "How do you connect a private data service like a storage account or S3 without the internet?",
      a: "On Azure, a private endpoint gives the service a private IP in my subnet, a privatelink DNS zone linked to the VNet makes the normal name resolve to it, and I disable public network access. On AWS, a gateway endpoint for S3 or DynamoDB adds a route, and interface endpoints (PrivateLink) work like Azure private endpoints. Then I prove it with nslookup and a test from inside.",
      followUp: "What is the difference from an Azure service endpoint? (Service endpoints keep the public IP but allow traffic from a subnet over the backbone; private endpoints give a real private IP.)" },
    { q: "Layer 4 vs layer 7 load balancing, and which Azure and AWS services?",
      a: "Layer 4 forwards TCP or UDP by IP and port, very fast, protocol-agnostic: Azure Load Balancer, AWS NLB. Layer 7 understands HTTP: path and host routing, TLS termination, header rewrites, WAF: Application Gateway and Front Door, AWS ALB and CloudFront. I choose L7 for web APIs with routing or WAF needs, L4 for raw throughput or non-HTTP.",
      followUp: "Which is global? (Front Door and CloudFront run at edge locations; Load Balancer, App Gateway, ALB and NLB are regional.)" },
    { q: "A pipeline suddenly cannot reach a database. How do you debug?",
      a: "In order: DNS (does the name resolve to the expected, probably private, IP from where the pipeline runs), route (is there a path: same VNet, peering, NAT), firewall (NSG, security group, database firewall: a timeout suggests a drop, 'refused' suggests nothing listening), then the service and credentials. Tools: nslookup, nc -zv host port, Network Watcher IP flow verify or AWS Reachability Analyzer, and flow logs.",
      followUp: "What changed recently? (Always check recent changes to NSGs, DNS and endpoints first.)" }
  ];

  M.spoken60 = "Networking in the cloud is about deciding who can reach what. I create a private network, a VNet or VPC, with an address range from a central plan so nothing overlaps, and split it into subnets by role. Compute and data have only private IPs. Inbound traffic comes through one public entry point, a load balancer or a layer 7 gateway, and NSGs or security groups allow just the ports needed, from specific sources. Data services sit behind private endpoints, with private DNS so their normal names resolve to private IPs, and public access switched off. Outbound goes through a NAT gateway with a known IP. Admins use Bastion or Session Manager, never an open SSH port. And when something does not connect, I check DNS, then routes, then firewall rules, then the service.";

  M.glossary = [
    { term: "IP address", plain: "A machine's address on a network.", formal: "IPv4: 32-bit number written as four bytes, e.g. 10.20.1.4.", example: "The VM's private IP 10.20.1.4." },
    { term: "CIDR", plain: "A way to write a block of addresses.", formal: "Address/prefix length; the prefix bits are fixed, the rest vary.", example: "10.20.0.0/16 = 65,536 addresses." },
    { term: "Private IP ranges", plain: "Addresses only used inside networks.", formal: "RFC 1918: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.", example: "Every VNet in this course uses 10.x." },
    { term: "VNet / VPC", plain: "Your own private network in the cloud.", formal: "An isolated virtual network with your address space, subnets and routing.", example: "vnet-events-prod." },
    { term: "Subnet", plain: "A slice of the VNet for one role.", formal: "A sub-range of the VNet's address space to which rules and routes are attached.", example: "snet-app 10.20.1.0/24." },
    { term: "NSG / security group", plain: "Firewall rules for a subnet or machine.", formal: "Stateful allow/deny rules on source, destination, port and protocol.", example: "Allow 5432 from snet-app only." },
    { term: "NACL", plain: "AWS subnet-level stateless filter.", formal: "Numbered allow/deny rules evaluated in order, both directions separately.", example: "Default NACL allows all." },
    { term: "DNS", plain: "Phone book from names to IPs.", formal: "Hierarchical naming system; records A, AAAA, CNAME, MX, TXT with a TTL.", example: "events.streamco.in → 20.193.45.10." },
    { term: "Private endpoint", plain: "A private IP for a PaaS service in your subnet.", formal: "A NIC that maps to a specific service resource over Private Link.", example: "PostgreSQL at 10.20.2.5." },
    { term: "Private DNS zone", plain: "Internal phone book that overrides public names.", formal: "A DNS zone resolvable only from linked VNets.", example: "privatelink.postgres.database.azure.com." },
    { term: "Load balancer", plain: "Spreads incoming traffic across healthy servers.", formal: "Distributes flows (L4) or requests (L7) to a backend pool using health probes.", example: "lb-events-prod." },
    { term: "NAT gateway", plain: "Shared exit to the internet for private machines.", formal: "Source network address translation to a static public IP for outbound flows.", example: "Updates leave from 4.213.88.20." },
    { term: "Bastion", plain: "Guarded door for admin logins.", formal: "Managed jump service providing SSH/RDP to private IPs over TLS after cloud sign-in.", example: "Azure Bastion, AWS Session Manager." },
    { term: "Port", plain: "Which program on a machine you want.", formal: "16-bit number in TCP/UDP headers identifying the service endpoint.", example: "443 HTTPS, 22 SSH, 5432 PostgreSQL." },
    { term: "Peering", plain: "Joining two VNets privately.", formal: "Non-transitive private routing between two virtual networks; ranges must not overlap.", example: "vnet-events-prod ↔ vnet-databricks." }
  ];

  M.flashcards = [
    { q: "/24 has how many addresses? How many usable in Azure/AWS?", a: "256; 251 (5 reserved)." },
    { q: "Three private IPv4 ranges?", a: "10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16." },
    { q: "Stateful or stateless: NSG, security group, NACL?", a: "Stateful, stateful, stateless." },
    { q: "Timeout vs connection refused?", a: "Timeout: packet dropped (firewall/route). Refused: reached the host, nothing listening." },
    { q: "Private endpoint needs what to work by name?", a: "A privatelink private DNS zone linked to the VNet." },
    { q: "Port for PostgreSQL? SQL Server? SSH?", a: "5432, 1433, 22." },
    { q: "L4 vs L7 on Azure?", a: "Azure Load Balancer vs Application Gateway / Front Door." },
    { q: "L4 vs L7 on AWS?", a: "NLB vs ALB / CloudFront." },
    { q: "How do private VMs reach the internet?", a: "NAT gateway (or firewall), never a public IP each." },
    { q: "Order of network debugging?", a: "DNS, route, firewall, service." },
    { q: "Why lower DNS TTL before a migration?", a: "So clients pick up the new IP within minutes." },
    { q: "What breaks with overlapping CIDRs?", a: "Peering and VPN routing." }
  ];

  M.cheatsheet = [
    "/16 = 65,536 · /20 = 4,096 · /24 = 256 (251 usable) · /26 = 64 · /28 = 16",
    "Private: 10/8 · 172.16/12 · 192.168/16",
    "Inbound:  DNS → public IP → LB/gateway → NSG → private IP",
    "Data:     private endpoint + privatelink DNS zone + public access OFF",
    "Outbound: private subnet → NAT gateway (static IP) → internet",
    "Admin:    Bastion / Session Manager · never 22 or 3389 open",
    "Rules:    specific source + port · stateful NSG/SG · NACL stateless",
    "Debug:    nslookup · nc -zv host port · IP flow verify / Reachability Analyzer · flow logs"
  ];

  M.checklist = [
    { kind: "Explain", text: "CIDR, private ranges and subnet sizes, with the 5 reserved addresses" },
    { kind: "Explain", text: "The path of a request from DNS to a private database, naming each control" },
    { kind: "Explain", text: "Private endpoint plus private DNS, and why public access is disabled" },
    { kind: "Do", text: "Create a VNet, subnets and NSG rules from the CLI, and read effective rules" },
    { kind: "Do", text: "Resolve names and test ports with nslookup and nc" },
    { kind: "Debug", text: "Tell a DNS problem from a firewall drop from a 'refused'" }
  ];

  M.summary = [
    "Every cloud workload lives in a VNet or VPC that you design: unique address range, subnets by role, room to grow.",
    "Only entry points (load balancer, gateway, Bastion) and exits (NAT) have public IPs. Compute and data stay private.",
    "NSGs and security groups are stateful allow rules on source, port and protocol. Narrow sources, no 'Any'.",
    "Private endpoints give PaaS data services a private IP; private DNS makes their usual names resolve to it.",
    "Layer 4 balances by IP and port; layer 7 understands HTTP and adds routing, TLS offload and WAF.",
    "Debug connectivity in order: DNS, route, firewall, service. 'Not authorized' after a network change is often the network."
  ];

  M.teachBack = "In chat, explain in your own words: why did the database connection fail in the 'Private DNS zone not linked' variant even though the endpoint, the NSG and the password were all correct? Then say what a NAT gateway does and does not allow.";

  M.next = { id: "s3", label: "Session 1.3", how: "Take the checkpoint quiz, send me your score and Lab 1.2 results, then say \"next\".", title: "Linux, CLI and scripting", text: "Next we go through that Bastion session into the VM itself: the shell, files and permissions, logs, cron, a bash script that fails safely and a Python check, all to fix a failed nightly export. It opens with recall questions from 1.1 and 1.2." };

  /* ---------- compare ---------- */
  M.compare = {
    bars: [
      { title: "Round-trip latency by distance", sub: "Milliseconds, typical ranges, log scale (E.G., measure your own)", log: true,
        rows: [
          { label: "Same zone", value: 0.5, show: "< 1 ms" },
          { label: "Across zones, one region", value: 1.5, show: "~1 to 2 ms", color: "var(--c-resp)" },
          { label: "Pune ↔ Chennai regions", value: 22, show: "~20 to 25 ms", color: "var(--c-write)" },
          { label: "Viewer on 4G ↔ region", value: 45, show: "~30 to 60 ms", color: "var(--c-write)" },
          { label: "India ↔ Europe", value: 120, show: "~110 to 140 ms", color: "var(--c-fail)" },
          { label: "India ↔ US East", value: 210, show: "~190 to 230 ms", color: "var(--c-fail)" }
        ],
        read: "Inside one region everything is a few milliseconds. Crossing regions adds tens to hundreds, which is why compute sits next to the data and why chatty jobs across regions are slow." },
      { title: "Addresses per subnet size", sub: "Total addresses (usable in Azure/AWS = total minus 5)", log: true,
        rows: [{ label: "/28", value: 16, show: "16 (11 usable)" }, { label: "/26", value: 64, show: "64 (59) · Bastion minimum" }, { label: "/24", value: 256, show: "256 (251)" }, { label: "/20", value: 4096, show: "4,096 (4,091)" }, { label: "/16", value: 65536, show: "65,536 · a whole VNet" }],
        read: "Each bit off the prefix doubles the size. Databricks and AKS can need hundreds of IPs per subnet, so size data subnets generously." }
    ],
    tables: [
      { title: "The same network pieces on Azure and AWS",
        head: ["Concept", "Azure", "AWS", "Same / different"],
        rows: [
          ["Private network", "Virtual Network (VNet)", "VPC", "Same idea. Azure subnets span all zones; AWS subnets live in one AZ."],
          ["Firewall on resources", "NSG (subnet or NIC, allow + deny, priorities)", "Security group (ENI, allow only, can reference other SGs)", "Both stateful"],
          ["Subnet filter", "NSG on the subnet", "Network ACL (stateless)", "Different: NACLs need return rules"],
          ["L4 load balancer", "Azure Load Balancer", "Network Load Balancer", "Same"],
          ["L7 load balancer", "Application Gateway (regional), Front Door (global)", "Application Load Balancer, CloudFront", "Same idea"],
          ["Private PaaS access", "Private Endpoint + Private DNS zone", "Interface endpoint (PrivateLink); gateway endpoint for S3/DynamoDB", "AWS gateway endpoints are route-based and free"],
          ["Outbound internet", "NAT Gateway on subnet", "NAT Gateway in public subnet + route table", "AWS needs an internet gateway and explicit routes"],
          ["Admin access", "Azure Bastion", "Session Manager, EC2 Instance Connect Endpoint", "Session Manager needs no inbound port"],
          ["DNS", "Azure DNS, Private DNS zones, Private Resolver", "Route 53, private hosted zones, Resolver", "Same idea"],
          ["Diagnostics", "Network Watcher, NSG/VNet flow logs", "Reachability Analyzer, VPC Flow Logs", "Same idea"]
        ] },
      { title: "Which entry point?",
        head: ["Need", "Pick", "Why"],
        rows: [
          ["TCP/UDP at high throughput, any protocol", "L4 load balancer", "Fast, simple, keeps client IP"],
          ["HTTP API with path routing, TLS offload, WAF", "Application Gateway / ALB", "Reads HTTP"],
          ["Global users, caching, edge TLS", "Front Door / CloudFront", "Runs at edge locations"],
          ["Partners call you privately", "Private Link service / endpoint service", "No internet path at all"],
          ["Admins log in", "Bastion / Session Manager", "Identity + logging, no open ports"]
        ] },
      { title: "Ports you will meet in data work",
        head: ["Port", "Protocol", "Used by", "Expose to internet?"],
        rows: [["443", "HTTPS", "APIs, storage, every cloud service", "Only on entry points"], ["22", "SSH", "Linux admin, git over SSH", "Never"], ["3389", "RDP", "Windows admin", "Never"], ["5432", "PostgreSQL", "App and pipeline databases", "Never"], ["1433", "SQL Server / Azure SQL", "Warehouses, ADF sources", "Never"], ["9092 / 9093", "Kafka", "Streaming (Event Hubs Kafka endpoint uses 9093)", "Never"], ["53", "DNS (UDP/TCP)", "Name resolution", "Only DNS servers"]] }
    ]
  };

  /* ---------- lab ---------- */
  M.lab = {
    title: "Lab 1.2 · Build a private network, then prove what can and cannot connect",
    time: "about 35 minutes · ₹0 if you use the free-tier B1s VM and delete it the same day (VNets, subnets and NSGs are free)",
    intro: "You will check your budget, create a VNet with app and data subnets and NSG rules from Cloud Shell, launch a free-tier VM with no public IP, test DNS and ports from inside it without opening SSH, and delete everything.",
    steps: [
      { t: "Budget check", body: "Portal → Cost Management → Budgets. Confirm your ₹500 monthly budget from Lab 1.1 still exists with alerts at 50, 80 and 100%. If not, create it now before anything else." },
      { t: "Subnet maths first", body: "In Cloud Shell (Bash), let Python check your CIDR plan. Note the usable count Azure gives you (total minus 5).",
        code: "python3 - <<'EOF'\nimport ipaddress\nvnet = ipaddress.ip_network('10.20.0.0/16')\nfor s in list(vnet.subnets(new_prefix=24))[:3]:\n    print(s, s.num_addresses, 'usable in Azure:', s.num_addresses - 5)\nEOF" },
      { t: "Create the network", body: "One resource group for the lab. A VNet, two subnets and an NSG on the app subnet that allows only SSH from a pretend Bastion range.",
        code: "az group create -n rg-cloud-s12 -l centralindia --tags course=cloud session=1.2\naz network vnet create -g rg-cloud-s12 -n vnet-lab --address-prefixes 10.20.0.0/16 \\\n  --subnet-name snet-app --subnet-prefixes 10.20.1.0/24\naz network vnet subnet create -g rg-cloud-s12 --vnet-name vnet-lab -n snet-data --address-prefixes 10.20.2.0/24\naz network nsg create -g rg-cloud-s12 -n nsg-app\naz network nsg rule create -g rg-cloud-s12 --nsg-name nsg-app -n allow-bastion-ssh --priority 110 \\\n  --source-address-prefixes 10.20.3.0/26 --destination-port-ranges 22 --protocol Tcp --access Allow\naz network vnet subnet update -g rg-cloud-s12 --vnet-name vnet-lab -n snet-app --network-security-group nsg-app" },
      { t: "A VM with no public IP", body: "Standard_B1s is in the 12-month free allowance for new accounts (check your offer). --public-ip-address \"\" means no public IP at all.",
        code: "az vm create -g rg-cloud-s12 -n vm-lab --image Ubuntu2404 --size Standard_B1s \\\n  --vnet-name vnet-lab --subnet snet-app --public-ip-address \"\" --nsg \"\" \\\n  --admin-username azureuser --generate-ssh-keys\naz vm list-ip-addresses -g rg-cloud-s12 -n vm-lab -o table   # only a private IP" },
      { t: "Test from inside without SSH", body: "Run commands inside the VM through the Azure control plane (no network path needed). Does the VM have internet? Write down what you see and why, then compare with the 'No outbound path' failure.",
        code: "az vm run-command invoke -g rg-cloud-s12 -n vm-lab --command-id RunShellScript --scripts \\\n  \"hostname -I; nslookup microsoft.com | tail -2; timeout 5 curl -sI https://pypi.org | head -1 || echo NO-OUTBOUND\"" },
      { t: "Read the rules like the platform does", body: "List effective NSG rules on the VM's NIC, then ask Network Watcher whether port 22 from the internet would be allowed.",
        code: "NIC=$(az vm show -g rg-cloud-s12 -n vm-lab --query 'networkProfile.networkInterfaces[0].id' -o tsv)\naz network nic list-effective-nsg --ids $NIC -o table 2>/dev/null | head -20\nIP=$(az vm list-ip-addresses -g rg-cloud-s12 -n vm-lab --query '[0].virtualMachine.network.privateIpAddresses[0]' -o tsv)\naz network watcher test-ip-flow -g rg-cloud-s12 --vm vm-lab --direction Inbound --protocol TCP \\\n  --local $IP:22 --remote 203.0.113.10:50000" },
      { t: "Clean up", body: "Delete the whole group (VM, disk, NIC, VNet, NSG). Network Watcher may have created NetworkWatcherRG; it is free, you can leave it.",
        code: "az group delete -n rg-cloud-s12 --yes --no-wait\naz group list -o table" }
    ],
    done: "Send in chat: the usable count for a /24, whether the VM reached pypi.org and why, the IP flow verify result for port 22 from 203.0.113.10 and which rule decided it, and confirmation the group is deleted."
  };

  /* ---------- quiz ---------- */
  M.quiz = {
    pass: 5,
    items: [
      { q: "Your Spark cluster times out connecting to Azure SQL at 10.20.2.9:1433. DNS returns the right private IP. What is the most likely cause?",
        options: ["Wrong password", "An NSG or SQL firewall rule dropping the traffic", "The database is out of storage"], answer: 1,
        explain: "A timeout with correct DNS points to a drop on the path: NSG, route or service firewall. A wrong password gives a fast login error, not a timeout." },
      { q: "How many usable IPs does an Azure /26 subnet have?",
        options: ["64", "59", "62"], answer: 1,
        explain: "64 addresses minus the 5 Azure reserves = 59. (Classic networking textbooks say 62 because they reserve only 2.)" },
      { q: "A storage account has a private endpoint and public access disabled. From your laptop at home, what happens with a valid key?",
        options: ["It works, the key is enough", "It is refused, because your laptop is not on the private network", "It works but slowly"], answer: 1,
        explain: "With public network access disabled, only traffic through the private endpoint (or explicitly allowed paths) is accepted, whatever the credentials." },
      { q: "Which AWS control is stateless?",
        options: ["Security group", "Network ACL", "NSG"], answer: 1,
        explain: "Network ACLs evaluate each direction separately, so return traffic needs its own rule. Security groups and Azure NSGs are stateful. NSG is Azure, not AWS." },
      { q: "You need /v1/events and /v1/search routed to different backends with a WAF in front. Which service on Azure?",
        options: ["Azure Load Balancer", "Application Gateway (with WAF)", "NAT gateway"], answer: 1,
        explain: "Path routing and WAF are layer 7 features: Application Gateway (or Front Door for global). Load Balancer is layer 4 and NAT is outbound only." },
      { q: "Why do private VMs in a new subnet fail to install packages at boot?",
        options: ["Ubuntu mirrors block Azure", "The subnet has no outbound path such as a NAT gateway", "B1s VMs cannot use the internet"], answer: 1,
        explain: "Private subnets need an explicit outbound path. Newer Azure VNets do not give implicit default outbound access, so attach a NAT gateway or route through a firewall." }
    ]
  };
})();
