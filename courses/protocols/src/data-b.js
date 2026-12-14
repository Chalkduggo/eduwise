/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 20-minute lab",
  title: "The journey of one HTTPS request",
  subtitle: "One dashboard request from your laptop to a server and back: DNS, TCP, TLS 1.3 and HTTP/2, every round trip counted",
  scenario: "You open a sales dashboard at https://bi.example.com on office Wi-Fi (an example site; all addresses here are reserved documentation addresses). The page asks for one tile's data: GET /api/dashboards/sales/tiles?region=south. Follow that single request from the moment you press Enter until the tile is drawn: the browser finds the server's address with DNS, opens a TCP connection, sets up encryption with TLS, sends the HTTP request through a load balancer to an API server, and gets 14 KB of JSON back. The clock at the top counts milliseconds, so you can see where the time really goes.",
  fits: "Every later module zooms into one part of this journey: addresses and NAT (Module 2), TCP and UDP (3), DNS (4), TLS (5), HTTP versions (6). Learn the whole path once, so each deep dive has a place to land. It is also the most common networking interview question: 'what happens when you type a URL and press Enter?'",
  whyDefault: "Protocols are agreements about who sends what, in which order, with which fields. Seeing one real request end to end shows why there are several protocols (each solves one problem) and why distance, not bandwidth, usually decides how fast a dashboard feels.",
  goal: [
    "Name the layers (link, internet, transport, security, application) and say which question each one answers, using one packet as the example",
    "Walk through DNS, the TCP handshake, the TLS 1.3 handshake and an HTTP request in order, naming what each step sends",
    "Count round trips to explain why a request takes the time it does, and say what HTTP/3, connection reuse and DNS caching save",
    "Tell four failures apart from their symptoms: DNS failure, packet loss, certificate error, and a 502 from a load balancer"
  ],
  essential: [
    ["Essential", "Layers: each one wraps the one above (encapsulation). Link = next hop, IP = which computer, TCP/UDP port = which program, TLS = private and authentic, HTTP/DNS = what you want"],
    ["Essential", "Order of a first visit: DNS lookup, TCP handshake, TLS handshake, then the HTTP request. Nothing useful moves until the first three finish"],
    ["Essential", "A round trip (RTT) is the time for a message to go and the reply to come back. A new HTTPS connection costs about 3 RTTs before the first response byte (1 with DNS cached removed, see the chart)"],
    ["Essential", "TLS proves the server's identity with a certificate for the exact host name and encrypts everything after the handshake. The host name itself (SNI) is still visible to the network"],
    ["Essential", "Status codes tell you who failed: a 502 or 504 comes from the proxy or load balancer, a 500 from the application"],
    ["Good to know", "UDP (used by classic DNS) has no handshake and no retransmission: if a reply is lost, the asker just waits and retries"],
    ["Good to know", "Packet loss costs a timeout (about 1 s for a lost handshake packet), often far more than the round trip itself"],
    ["Optional now", "Byte-level header formats, congestion-control algorithms and the TLS key schedule: Modules 3 and 5 cover them"]
  ],
  preCheck: [
    { q: "You type bi.example.com. What does your computer need before it can send anything to that server?",
      options: ["Nothing, the name is enough for routers", "The server's IP address, found with DNS", "The server's certificate"], answer: 1,
      explain: "Routers move packets by IP address, not by name. DNS turns the name into an address first. The certificate comes later, inside the TLS handshake." },
    { q: "Which comes first on a brand-new HTTPS connection?",
      options: ["TLS handshake, then TCP handshake", "HTTP request, then TLS", "TCP handshake, then TLS handshake, then the HTTP request"], answer: 2,
      explain: "TLS needs a reliable byte stream to run on, and TCP provides it, so TCP connects first. HTTP is only sent once TLS has set up the keys. (HTTP/3 merges the first two, Module 6.)" },
    { q: "A dashboard is slow only for colleagues in another country, and the server is quiet. The most likely cause?",
      options: ["Their bandwidth is too low", "Round-trip time: every handshake and request pays the distance several times", "The server CPU"], answer: 1,
      explain: "Small API responses are limited by latency, not bandwidth. A request that needs 4 round trips over a 200 ms path waits 800 ms before the server does any work. You will see this with the RTT slider." }
  ],
  analogy: {
    text: "Sending a request is like ordering from a supplier you have never used. First you look up their address in a directory (DNS). Then you phone and agree you can hear each other (the TCP handshake: 'hello?', 'hello, I hear you', 'great'). Then you check their company ID and agree a secret code so nobody listening can understand or alter the order (TLS). Only then do you place the order (HTTP). The parcel itself travels inside nested envelopes: the order form (HTTP) goes in a sealed security pouch (TLS), inside a numbered courier box (TCP, so missing boxes are noticed and resent), inside a shipping label with the street address (IP), handed to the van going to the next depot (Wi-Fi or Ethernet). Each depot only reads the outer label it needs.",
    breaksWhen: "Phone calls are one continuous line, but the internet sends separate packets that can take different routes, arrive out of order or vanish, and TCP has to repair that silently. And a real directory lookup is slow once; DNS answers are cached for minutes, so the 'directory' step usually costs nothing on the second visit."
  },
  overview: {
    simple: "A network protocol is a set of rules two computers agree on, like the etiquette of a phone call: who speaks first, what each message must contain, and what to do if something is missed. Opening one dashboard tile uses several protocols in a stack. DNS finds the server's address from its name. TCP sets up a reliable connection so nothing gets lost or jumbled. TLS checks you are really talking to bi.example.com and encrypts the conversation. HTTP carries the actual question ('give me the south region tiles') and the answer. Each one does one job and relies on the one below it. Most of the waiting is not the data travelling; it is the back-and-forth needed to set all this up.",
    detailed: "The TCP/IP model has four layers, and security sits between transport and application. Link (Wi-Fi 802.11, Ethernet) moves a frame to the next device by MAC address. Internet (IPv4, IPv6) moves a packet across many routers by IP address; each router decrements TTL. Transport (TCP, UDP) delivers to a program by port: TCP gives an ordered, reliable byte stream after a 3-way handshake (SYN, SYN-ACK, ACK); UDP sends independent datagrams. TLS 1.3 runs on TCP: ClientHello (with SNI, ALPN and a key share), the server's flight (ServerHello, then encrypted certificate, CertificateVerify, Finished), and the client's Finished, 1 RTT in total. HTTP/2 then multiplexes requests as frames on that one connection. On a first visit at 40 ms RTT, E.G.: DNS about 1 RTT on a cache miss, TCP 1, TLS 1, request 1, plus server time. A load balancer usually ends TLS and forwards plain or re-encrypted HTTP to a backend over a pooled connection.",
    interview: "Structure the answer by layer and in time order, and quantify it: 'Resolve the name with DNS, usually cached; TCP handshake, one round trip; TLS 1.3, one more; then the HTTP request, one more, plus server time. So a cold HTTPS request is about 3 RTTs plus DNS before the first byte, and a reused connection is 1.' Then show depth where they push: SNI is plaintext, so the network sees the host but not the path; the certificate must match the host name and chain to a trusted root; the load balancer terminates TLS, so the app sees X-Forwarded-For, not the client IP. Name the trade-offs: TLS 1.2 adds an RTT, HTTP/3 over QUIC merges transport and crypto setup, TCP's initial window (about 14 KB) is why small responses arrive in one RTT and big ones ramp up. Strong candidates also explain failures by symptom: timeout vs connection refused, ERR_NAME_NOT_RESOLVED, certificate errors, and 502 vs 504."
  },
  tradeoffs: [
    "TCP vs UDP: TCP gives reliability and ordering for a handshake's worth of latency and head-of-line blocking; UDP is instant and lightweight but the application must handle loss (DNS retries, video skips frames, QUIC rebuilds reliability itself)",
    "TLS everywhere vs plain HTTP inside the network: terminating TLS at the load balancer is simpler and lets it route by path, but traffic to the backend is readable inside the network unless you re-encrypt or use mutual TLS",
    "New connection vs reuse: keep-alive and HTTP/2 multiplexing remove 2 to 3 RTTs per request, at the cost of keeping idle connections and state on both ends",
    "DNS TTL long vs short: a long TTL (hours) means fewer lookups and resilience to DNS outages; a short TTL (30 to 60 s) lets you move traffic quickly during failover, with more lookups",
    "Closer servers vs one region: a CDN or regional deployment cuts RTT for every handshake, but adds cache invalidation and data-residency questions"
  ],
  facts: {
    problem: "Two programs on different machines, on networks run by different companies, need to find each other, exchange data reliably and privately, and agree what the data means. Each protocol solves one slice of that.",
    useWhen: "Reading this flow pays off whenever an API call, dashboard, data pipeline or connector is slow or fails: you can tell whether time goes to DNS, connecting, the handshake, the server or the download, and which layer an error comes from.",
    avoidWhen: "Do not guess bandwidth or server CPU first for slow small requests; measure the phases (curl -w, browser DevTools Timing tab). Do not treat HTTPS as hiding everything: the destination IP and host name are still visible.",
    numbers: "E.G. same city 5 to 20 ms RTT, across a continent 40 to 80 ms, India to US East coast about 200 to 250 ms. Cold HTTPS request about 3 RTT plus DNS before the first byte. TCP initial window 10 segments, about 14 KB. A lost handshake packet costs about 1 s (initial retransmission timeout). DNS TTLs commonly 60 to 3,600 s.",
    tools: "curl -v and curl -w timings, browser DevTools Network and Timing tabs, nslookup or dig, ping and traceroute, openssl s_client, Wireshark. On the server: load balancer access logs and health checks.",
    failsHow: "Name not resolving (wrong record, resolver down, VPN DNS), connection timing out (firewall dropping packets) vs refused (nothing listening), packet loss adding seconds, certificate expired or for the wrong name, proxy errors 502, 503 and 504, and MTU problems where small requests work but large ones hang."
  },
  layers: { link: ["os", "router"], net: ["os", "router", "internet", "lb"], trans: ["os", "lb", "server"], sec: ["browser", "lb"], app: ["browser", "resolver", "authdns", "lb", "server"] },
  seqOrder: ["browser", "os", "router", "resolver", "authdns", "internet", "lb", "server"],
  zones: [
    { id: "lapz", x: 12, y: 18, w: 136, h: 470, label: "YOUR LAPTOP", cls: "az" },
    { id: "lanz", x: 156, y: 18, w: 144, h: 470, label: "OFFICE WI-FI", cls: "region" },
    { id: "netz", x: 308, y: 18, w: 300, h: 470, label: "INTERNET · DNS", cls: "az" },
    { id: "srvz", x: 616, y: 18, w: 252, h: 470, label: "SERVER SIDE · bi.example.com", cls: "region" }
  ],
  nodes: [
    { id: "browser", kind: "laptop", label: "Browser", short: "Browser", sub: "dashboard tab", x: 80, y: 120 },
    { id: "os", kind: "chip", label: "OS network stack", short: "OS stack", sub: "192.168.1.23", x: 80, y: 340 },
    { id: "router", kind: "gateway", label: "Wi-Fi router", short: "Router", sub: "NAT · 198.51.100.7", x: 228, y: 340 },
    { id: "resolver", kind: "cloud", label: "DNS resolver", short: "Resolver", sub: "1.1.1.1 · cache", x: 385, y: 115 },
    { id: "authdns", kind: "doc", label: "Authoritative DNS", short: "Auth DNS", sub: "ns1.example.com", x: 530, y: 115 },
    { id: "internet", kind: "cloud", label: "Internet routers", short: "Internet", sub: "ISP · ~12 hops", x: 458, y: 340 },
    { id: "lb", kind: "gateway", label: "Load balancer", short: "LB", sub: "203.0.113.50:443", x: 680, y: 340 },
    { id: "server", kind: "fleet", label: "API servers", short: "API", sub: "10.0.2.15:8080", x: 805, y: 200 }
  ],
  links: [
    { from: "browser", to: "os" }, { from: "os", to: "router" }, { from: "router", to: "resolver" }, { from: "resolver", to: "authdns" },
    { from: "resolver", to: "os" }, { from: "router", to: "internet" }, { from: "internet", to: "lb" }, { from: "os", to: "lb" },
    { from: "lb", to: "server" }, { from: "os", to: "internet" }
  ],
  infoAt: [14, 508],
  load: { min: 5, max: 320, start: 50, unit: "ms round-trip time to the server" },
  loadModel: function (n, f) {
    var fmt = window.COURSE.fmtDur, SRV = 120, id = f.id, use = {};
    var dns = n, setup = 2 * n, req = n, total = dns + setup + req + SRV;
    use.resolver = dns / total; use.internet = (setup + req) / total; use.server = SRV / total;
    if (id === "dnsfail") {
      use.resolver = null; use.internet = 0; use.server = 0;
      return { use: use, ok: false, line1: "RESOLVER UNREACHABLE · WAITING ON A TIMEOUT, NOT ON DISTANCE",
        line2: "E.G. a typical stub timeout is about 5 s per try, so the round trip (" + fmt(n) + ") hardly matters. Nothing after DNS can start." };
    }
    if (id === "synloss") {
      return { use: use, ok: false, line1: "ONE LOST HANDSHAKE PACKET · +1 S RETRANSMISSION TIMEOUT",
        line2: "First byte after about " + fmt(total + 1000) + " instead of " + fmt(total) + ". At this RTT the timeout costs " + Math.round(1000 / n) + "× a round trip." };
    }
    if (id === "certfail") {
      use.server = 0;
      return { use: use, ok: false, line1: "CERTIFICATE REJECTED AFTER " + fmt(dns + setup) + " · NO REQUEST SENT",
        line2: "DNS, TCP and the TLS server flight all worked. The browser stops locally; the server never sees the HTTP request." };
    }
    if (id === "serverdown") {
      use.server = null;
      return { use: use, ok: false, line1: "BACKEND DOWN · LOAD BALANCER ANSWERS 502 AFTER ABOUT " + fmt(dns + setup + req),
        line2: "Every network step worked. The error comes from the load balancer, so the app logs show nothing." };
    }
    if (id === "firewall") {
      use.internet = 1; use.server = 0;
      return { use: use, ok: false, line1: "SYN DROPPED SILENTLY · RETRIES AT 1, 3, 7, 15 S …",
        line2: "A drop gives no answer, so the client waits through its retries (roughly 20 s to 2 min, depending on OS and browser) before ERR_CONNECTION_TIMED_OUT." };
    }
    var line2 = n <= 15 ? "Close by, the round trips are cheap and the server's " + SRV + " ms is the biggest part. Optimise the query or cache first." :
      n >= 150 ? "Far away, " + Math.round(100 * (dns + setup + req) / total) + "% of the wait is round trips. Reuse connections, cache DNS, use HTTP/3 or serve from a closer region." :
      "E.G. TLS 1.2 would add " + fmt(n) + "; HTTP/3 (QUIC) would save " + fmt(n) + "; a reused connection needs only " + fmt(req + SRV) + ".";
    return { use: use, ok: true, line1: fmt(n).toUpperCase() + " RTT · 4 ROUND TRIPS + " + SRV + " MS SERVER = " + fmt(total).toUpperCase() + " TO FIRST BYTE",
      line2: line2 + " (Bars: share of the wait.)" };
  },
  steps: []
};
