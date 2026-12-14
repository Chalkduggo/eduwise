/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Protocol", "An agreed set of rules for a conversation between computers.", "A specification of message formats, their order, and the actions taken on sending, receiving or missing them.", "TCP says: SYN first, then SYN-ACK, then ACK."),
    g("Layer / stack", "Protocols stacked so each does one job and relies on the one below.", "A layered architecture (TCP/IP: link, internet, transport, application) where each layer offers a service to the layer above.", "HTTP relies on TLS, which relies on TCP, which relies on IP."),
    g("Encapsulation", "Putting a message inside the envelope of the layer below.", "Each layer prepends its header (and sometimes a trailer) to the payload from the layer above.", "DNS question inside UDP inside IP inside a Wi-Fi frame."),
    g("Packet / segment / frame", "Names for a chunk of data at different layers.", "Frame = link layer unit, packet = IP unit, segment = TCP unit (datagram for UDP).", "One 1,500-byte Ethernet frame carries one IP packet carrying one TCP segment."),
    g("IP address", "The number that identifies a computer on a network.", "A 32-bit (IPv4) or 128-bit (IPv6) address used by routers to forward packets.", "203.0.113.50 for the load balancer."),
    g("MAC address", "The hardware address of a network card, used only on the local network.", "A 48-bit link-layer address used to deliver frames to the next hop.", "The router's a4:2b:b0:11:22:33."),
    g("Port", "A number that says which program on a computer should get the data.", "A 16-bit transport-layer identifier; together with IPs and protocol it identifies a connection.", "443 for HTTPS, 53 for DNS, 52188 for the browser's side."),
    g("DNS", "The internet's phone book: turns names into addresses.", "A distributed, hierarchical, cached naming system queried by resolvers from authoritative servers.", "bi.example.com → 203.0.113.50."),
    g("Recursive resolver", "The DNS server that does the looking-up for you.", "A server that resolves queries on behalf of clients by querying authoritative servers and caching results.", "1.1.1.1, or your company's internal DNS."),
    g("Authoritative server", "The DNS server that owns the official answer for a domain.", "A name server that holds the zone data for a domain and answers with the AA flag.", "ns1.example.com for example.com."),
    g("TTL (DNS)", "How long an answer may be cached.", "Time to live in seconds attached to each DNS record.", "300 s on bi.example.com."),
    g("TTL (IP)", "A hop counter that stops packets looping forever.", "An 8-bit IP header field decremented by each router; the packet is dropped at 0.", "Starts at 64 on Linux and macOS, 128 on Windows."),
    g("NAT", "The router swapping private addresses for one shared public address.", "Network Address Translation rewrites addresses and ports and keeps a mapping table per flow.", "192.168.1.23:52144 ↔ 198.51.100.7:61001."),
    g("TCP", "A protocol that delivers a reliable, ordered stream of bytes.", "A connection-oriented transport with handshakes, sequence numbers, acknowledgements, retransmission, flow and congestion control.", "The connection the dashboard request uses."),
    g("UDP", "A protocol that just sends single messages, no guarantees.", "A connectionless transport with ports and a checksum, no ordering or retransmission.", "Classic DNS queries; QUIC runs on it."),
    g("Three-way handshake", "TCP's 'hello? / hello, I hear you / great' before talking.", "SYN, SYN-ACK, ACK, exchanging initial sequence numbers and options.", "Steps 7 to 9."),
    g("RTT (round-trip time)", "How long a message takes to get there and back.", "The time from sending a packet to receiving its response, measured by TCP for its timers.", "40 ms in the scenario; ping shows it."),
    g("TLS", "The layer that makes a connection private and proves who the server is.", "Transport Layer Security: authenticated key exchange, then encryption and integrity of application data.", "TLS 1.3 handshake in steps 9 to 11."),
    g("Certificate", "A signed ID card that says 'this key belongs to bi.example.com'.", "An X.509 document binding a public key to names, signed by a certificate authority, with validity dates.", "Leaf for bi.example.com, signed by an intermediate CA."),
    g("SNI", "The site name the browser tells the server at the start of TLS.", "Server Name Indication, a ClientHello extension, visible on the wire unless Encrypted Client Hello is used.", "server_name: bi.example.com."),
    g("ALPN", "How client and server agree which protocol to speak after TLS.", "Application-Layer Protocol Negotiation, a TLS extension listing protocols such as h2 and http/1.1.", "Both chose h2 (HTTP/2)."),
    g("HTTP/2", "A faster way of sending HTTP, many requests at once on one connection.", "A binary framing of HTTP semantics with multiplexed streams and HPACK header compression.", "Tile requests on streams 1, 3, 5 …"),
    g("Load balancer", "The front door that spreads requests across servers.", "A proxy (layer 4 or 7) that distributes connections or requests to healthy backends, often terminating TLS.", "203.0.113.50 forwarding to 10.0.2.15:8080."),
    g("Initial congestion window", "How much TCP may send on a new connection before hearing back.", "The starting cwnd, 10 segments by default on modern systems (RFC 6928).", "Why the 14 KB response arrives in one flight."),
    g("Status code", "A three-digit result of an HTTP request.", "1xx informational, 2xx success, 3xx redirect, 4xx client error, 5xx server or gateway error.", "200 OK; 502 Bad Gateway from the load balancer.")
  ];

  M.flashcards = [
    { q: "The four TCP/IP layers, plus where TLS sits?", a: "Link, internet (IP), transport (TCP/UDP), application. TLS sits between transport and application." },
    { q: "Order of a cold HTTPS request?", a: "DNS lookup → TCP handshake → TLS handshake → HTTP request → response." },
    { q: "Round trips before the first byte, cold HTTPS with TLS 1.3?", a: "About 3 (TCP 1, TLS 1, request 1) plus DNS if not cached. Reused connection: 1." },
    { q: "Why does classic DNS use UDP?", a: "One small question, one small answer: a handshake would double the cost, and a lost reply is just asked again." },
    { q: "What does NAT do?", a: "Rewrites private source addresses and ports to the router's public ones and keeps a table to send replies back." },
    { q: "What does the IP TTL do?", a: "Each router subtracts 1; at 0 the packet is dropped. Stops routing loops (and makes traceroute possible)." },
    { q: "SYN, SYN-ACK, ACK: what is exchanged?", a: "Each side's random initial sequence number, acknowledged by the other, plus options such as MSS and window scale." },
    { q: "What does the client check on a certificate?", a: "Chains to a trusted root, the host name is in the SAN, it is within its dates, and the handshake signature is valid." },
    { q: "What can the network still see over HTTPS?", a: "IP addresses, ports, the SNI host name (unless ECH), DNS queries (unless encrypted DNS), sizes and timing." },
    { q: "Timeout vs connection refused?", a: "Timeout: no answer, packets dropped (firewall, routing). Refused: a TCP reset, the host is up but nothing listens on that port." },
    { q: "502 vs 504 vs 500?", a: "502: proxy got a bad or no response (refused/reset). 504: backend too slow for the proxy's timeout. 500: the application itself failed." },
    { q: "Why does a 14 KB response arrive in one round trip?", a: "TCP's initial congestion window is 10 segments, about 14.6 KB, so it can all be sent before the first ACK." }
  ];

  M.summary = [
    "A protocol is a set of rules for a conversation. The stack splits the job: link (next hop), IP (which computer), TCP/UDP ports (which program), TLS (trust and privacy), HTTP or DNS (meaning).",
    "Encapsulation: each layer wraps the one above with its own header, and each device reads only the header it needs.",
    "DNS turns names into addresses through a recursive resolver and an authoritative server, and every answer has a TTL that sets how long caches keep it.",
    "TCP opens with a three-way handshake (1 RTT). TLS 1.3 adds 1 RTT and proves identity with a certificate checked locally. Then HTTP runs inside.",
    "A cold HTTPS request costs about 3 round trips plus DNS before the first byte; a reused connection costs 1. Distance, not bandwidth, decides small-request speed.",
    "Load balancers usually terminate TLS and forward to backends, adding X-Forwarded-For. 502, 503 and 504 come from them, 500 from the app.",
    "Failures announce their layer: name not resolved (DNS), timeout (dropped packets), refused (nothing listening), certificate error (TLS), 5xx (proxy or app)."
  ];

  M.cheatsheet = [
    "LAYERS    link (MAC, Wi-Fi/Ethernet) · internet (IP, TTL) · transport (TCP/UDP, ports) · TLS · app (HTTP, DNS)",
    "ORDER     DNS → TCP SYN / SYN-ACK / ACK → TLS ClientHello / server flight / Finished → HTTP request → response",
    "RTTs      cold HTTPS ≈ DNS + 3 RTT to first byte · reused ≈ 1 RTT · TLS 1.2 +1 · HTTP/3 −1",
    "PORTS     53 DNS · 80 HTTP · 443 HTTPS · 22 SSH · 25/587 SMTP · 993 IMAPS · 5432 Postgres · 1433 SQL Server",
    "PRIVATE   10.0.0.0/8 · 172.16.0.0/12 · 192.168.0.0/16 · NAT maps them to a public IP",
    "TLS SEES  network still sees IP, port, SNI, sizes, timing · hidden: path, headers, body",
    "CERT OK   chain to trusted root · name in SAN · in date · signature valid",
    "ERRORS    NAME_NOT_RESOLVED=DNS · TIMED_OUT=dropped · REFUSED=no listener · CERT_*=TLS · 502/503/504=proxy · 500=app",
    "TOOLS     nslookup/dig · ping · tracert/traceroute · curl -v · curl -w timings · Test-NetConnection -Port · openssl s_client",
    "NUMBERS   E.G. RTT city 5-20 ms · continent 40-80 ms · India↔US 200-250 ms · init cwnd ≈ 14 KB · first RTO ≈ 1 s"
  ];

  M.checklist = [
    { kind: "Explain", text: "the layers and encapsulation, using the DNS packet as the example" },
    { kind: "Explain", text: "the order DNS, TCP, TLS, HTTP and what each handshake message carries" },
    { kind: "Explain", text: "what a certificate proves and what HTTPS does and does not hide" },
    { kind: "Do", text: "count round trips to estimate a request's time at a given RTT" },
    { kind: "Do", text: "measure DNS, connect, TLS and first-byte times with curl -w and Python (Lab 1)" },
    { kind: "Debug", text: "tell DNS failure, timeout, refused, certificate error and 502/504 apart from the message alone" },
    { kind: "Debug", text: "explain why one lost packet adds about a second" }
  ];

  M.teachBack = "In chat, explain in your own words: why does the first tile take about 327 ms but the next ones only about 160 ms each, even though the server work is the same? Then: in the 'Port 443 blocked' replay the browser waited many seconds, but in 'Backend server down' it got an error almost instantly. Why the difference, and which team would you call for each?";

  M.whatChanged = "What changed: one tile took about 327 ms, and more than half of it was round trips, not data or server work. You saw each layer add its own envelope, DNS find the address and cache it, TCP and TLS each spend a round trip before a single byte of the request moved, the load balancer end TLS and pass the request on, and the 14 KB answer fit in one flight. The next tiles reuse this connection and skip almost all of it.";

  M.progressNote = "PROGRESS NOTE · Network Protocols course\nDone: Module 1 (layers and encapsulation, DNS resolution and TTL, NAT, TCP handshake, TLS 1.3 handshake and certificate checks, HTTP/2 through a load balancer, round-trip counting, failure symptoms)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMy timings (dns / connect / tls / first byte): [paste]\nMini-project 1 (one work tool traced phase by phase): [sent / not sent]\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 2", title: "Addresses: IP, subnets, DHCP, ARP and NAT",
    text: "We zoom into the first few metres of this journey: how your laptop gets 192.168.1.23 from DHCP, finds the router's MAC with ARP, decides 'local or via the router' with a subnet mask, and how NAT, private ranges, IPv6 and ICMP (ping and traceroute) work. You will read your own ipconfig output and trace a real route.",
    how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 1 timings, then say \"next module\". Module 2 opens with recall questions from this one." };
})();
