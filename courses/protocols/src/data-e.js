/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function cut(from, to) { var o = {}; for (var i = from; i <= to; i++) o[i] = null; return o; }
  function merge(a, b) { Object.keys(b).forEach(function (k) { a[k] = b[k]; }); return a; }

  M.failures = [
    { id: "none", label: "Healthy (cold first visit)", note: "" },
    { id: "dnsfail", label: "DNS resolver unreachable", killNodes: ["resolver"],
      note: "The office's DNS resolver is down (or a VPN has changed the DNS settings to a resolver you cannot reach). Watch how far the request gets.",
      fix: "Diagnose: nslookup bi.example.com fails, but ping 203.0.113.50 or curl --resolve bi.example.com:443:203.0.113.50 https://bi.example.com works, so the network is fine and naming is broken. Fix: configure a second resolver (most networks hand out two by DHCP), check VPN split-DNS settings, and remember that already-cached names keep working until their TTL expires, which is why only some sites break.",
      patch: merge({
        3: { type: "fail", ms: 5000, info: "Query to 1.1.1.1:53 · no reply · UDP has no handshake, so silence is the only signal · E.G. 5 s timeout",
             caption: "The question leaves through NAT, but no answer ever comes back. With UDP there is no 'connection refused', so the laptop simply waits for its timeout.",
             why: "UDP gives no feedback. The cost of a failure is the timeout, not the distance." },
        4: null, 5: null,
        6: { from: "os", to: "browser", type: "fail", ms: 5, info: "Retries exhausted · browser shows ERR_NAME_NOT_RESOLVED (or DNS_PROBE_FINISHED_…)",
             caption: "After its retries the OS gives up and the browser shows a name-resolution error. No TCP packet was ever sent to the server.",
             why: "The error name tells you the layer: a DNS error means the server was never contacted, so its logs will be empty." }
      }, cut(7, 16)) },
    { id: "synloss", label: "Packet lost (SYN-ACK dropped)", killNodes: [],
      note: "A busy router somewhere on the path drops the server's SYN-ACK. Nobody is told: the packet simply never arrives.",
      fix: "TCP recovers by itself: after its retransmission timeout (about 1 s for a first handshake packet) the client resends the SYN and the handshake continues. The cost is the timeout, 25× this path's round trip. Occasional loss is normal; persistent loss of 1 to 2% makes everything feel slow. Diagnose with ping (loss %) or mtr to see where along the path it starts, and with retransmission counts in Wireshark or ss -ti.",
      patch: {
        8: [
          { from: "lb", to: "internet", type: "fail", ms: 10, info: "SYN-ACK dropped by a congested router · no error message is sent",
            caption: "The SYN-ACK leaves the load balancer and is dropped halfway, at a router whose queue is full.", why: "Loss is silent. Only a timer on the sender's side can notice it." },
          { from: "os", to: "lb", type: "write", ms: 1020, info: "Client heard nothing · retransmits SYN after ~1 s (initial RTO) · same sequence number",
            caption: "Your laptop has waited about a second with no reply, so it sends the same SYN again.", why: "TCP does not know the round trip yet, so its first timer is a conservative 1 s, far more than the 40 ms path." },
          { from: "lb", to: "os", type: "write", ms: 20, info: "SYN-ACK arrives this time · handshake continues · total now ~1 s slower",
            caption: "The second SYN-ACK gets through and the handshake carries on as normal, just a second late.", why: "Reliability came from the protocol, not the network: TCP repaired the loss, at a cost in time." }
        ]
      } },
    { id: "certfail", label: "Expired certificate", killNodes: [],
      note: "The certificate on the load balancer expired two days ago: the auto-renewal job failed and nobody noticed the alert.",
      fix: "Fix: renew and deploy the certificate (ideally automated with ACME, such as Let's Encrypt, or the cloud's certificate manager, which renews by itself), and monitor expiry with an alert at 30 and 7 days. Never tell users to click through the warning: the check is what protects them from impostors. Diagnose with: openssl s_client -connect bi.example.com:443 -servername bi.example.com, then look at notAfter.",
      patch: merge({
        10: { type: "write", info: "Same server flight · Certificate notAfter = 2026-11-18 (two days ago)",
              caption: "The handshake proceeds normally. The load balancer sends its certificate as usual; it does not check its own expiry.", why: "Servers happily serve expired certificates. Only the client's check catches it." },
        11: [
          { type: "fail", info: "Verification fails: certificate expired · NET::ERR_CERT_DATE_INVALID",
            caption: "Your laptop checks the dates and refuses. The browser shows a full-page warning instead of the dashboard.", why: "An expired certificate can no longer be trusted to be current, so the client must stop before sending anything private." },
          { from: "os", to: "lb", type: "fail", ms: 20, info: "TLS alert certificate_expired · connection closed · no HTTP request ever sent",
            caption: "The client tells the server why it is hanging up and closes the connection. Your cookie and request never left the laptop.", why: "Failing closed protects your session cookie from a possible impostor." }
        ]
      }, cut(12, 16)) },
    { id: "serverdown", label: "Backend server down", killNodes: ["server"],
      note: "The only API server crashed a moment ago and the load balancer's health check has not removed it yet. Everything on the network side works.",
      fix: "Fix: run at least two backends across zones, keep health checks fast (E.G. every 5 to 10 s, 2 failures to remove), and let the app restart automatically. Read the status code to find the layer: 502 Bad Gateway = the LB got no valid answer (refused or reset), 503 = no healthy target or overloaded, 504 = the backend took longer than the LB's timeout. A 5xx with nothing in the app's logs points to the LB or network between them.",
      patch: merge({
        13: { type: "fail", info: "LB connects to 10.0.2.15:8080 → TCP RST (connection refused): nothing is listening",
              caption: "The load balancer tries the API server, but the process is gone, so the machine answers with a reset: connection refused.", why: "Refused is fast and clear: the machine is up, the program is not." },
        14: null,
        15: { type: "fail", info: "HTTP/2 :status 502 Bad Gateway · generated by the load balancer, not the app",
              caption: "The load balancer has nothing to forward, so it answers for itself: 502 Bad Gateway.", why: "The status code tells you who spoke. The app did not fail with a 500; the hop in front of it did." },
        16: { type: "fail", info: "Tile shows an error · retry succeeds once the health check removes the target or a second server takes over",
              caption: "The dashboard tile shows an error. DNS, TCP and TLS all worked perfectly.", why: "Network fine, application tier down: a different team and a different fix." }
      }, {}) },
    { id: "firewall", label: "Port 443 blocked by a firewall", killNodes: [],
      note: "A new firewall rule on the company network silently drops outgoing traffic to 203.0.113.50 (for example, a security group or proxy policy that was not updated after a migration).",
      fix: "Diagnose: a timeout (no answer) means something is dropping packets; 'connection refused' would mean the server answered with a reset. Test with curl -v --connect-timeout 5 https://bi.example.com or Test-NetConnection bi.example.com -Port 443 (Windows). Fix the rule, or use the approved proxy. Firewalls that reject (send a reset) fail fast; firewalls that drop fail slowly but reveal less.",
      patch: merge({
        7: [
          { from: "os", to: "internet", type: "fail", ms: 1000, info: "SYN to 203.0.113.50:443 dropped by a firewall · no reply, no RST",
            caption: "The SYN leaves, but a firewall throws it away without a word.", why: "Dropping gives the sender nothing to react to, so it must wait." },
          { from: "os", to: "internet", type: "fail", ms: 19000, info: "Retries with backoff: E.G. at 1, 3, 7, 15 s … each dropped",
            caption: "The laptop keeps retrying, waiting twice as long each time (exponential backoff). Every retry is dropped.", why: "Backoff avoids flooding a network that may be congested, but makes a blocked port feel like a hang." },
          { from: "os", to: "browser", type: "fail", ms: 5, info: "ERR_CONNECTION_TIMED_OUT · E.G. after ~20 s to 2 min, depending on OS and browser",
            caption: "Eventually the browser gives up with a timeout error. The server never saw a single packet.", why: "Timeout vs refused is the first thing to tell apart when a connection fails." }
        ]
      }, cut(8, 16)) }
  ];

  M.practice = [
    { level: "Easy", task: "Put these in the order they happen for a first visit to https://reports.example.org/q3 and name the protocol of each:\n(a) ClientHello  (b) GET /q3  (c) SYN  (d) 'reports.example.org A?'  (e) SYN-ACK  (f) certificate check  (g) ACK",
      hint1: "Name first, then connection, then security, then the request.",
      hint2: "The TCP handshake is SYN, SYN-ACK, ACK. TLS starts with the ClientHello and the certificate is checked before HTTP.",
      solution: "(d) DNS → (c) TCP SYN → (e) TCP SYN-ACK → (g) TCP ACK → (a) TLS ClientHello → (f) TLS certificate check → (b) HTTP GET. The ACK and ClientHello usually travel in the same flight.",
      why: "Interviewers and incident calls both start from this order. If you know it, every error message maps to a step." },
    { level: "Easy", task: "For each item, say which layer it belongs to (link, internet, transport, security, application) and what question it answers:\nMAC address · IP address · port 443 · TTL 64 · SNI · Cache-Control · sequence number · certificate SAN",
      hint1: "Ask: is this about the next hop, the destination machine, the program, trust, or meaning?",
      hint2: "TTL is in the IP header; the sequence number is TCP; SNI and SAN are TLS.",
      solution: "MAC: link, which device on this local network. IP address: internet, which computer anywhere. TTL: internet, how many more routers before the packet is dropped. Port 443: transport, which program on that computer. Sequence number: transport, which bytes arrived and in what order. SNI: security, which site the client wants a certificate for. Certificate SAN: security, which names the certificate is valid for. Cache-Control: application, how long the response may be reused.",
      why: "Placing a field in its layer tells you which device reads it and which tool shows it." },
    { level: "Medium", task: "Your colleague in London (RTT 150 ms to the server) says the dashboard takes 'about a second' for the first tile, while you (RTT 40 ms) see about 0.33 s. The server takes 120 ms either way. Using the round-trip counting from this module, is their number plausible? What two changes would help them most?",
      hint1: "Count the round trips on a cold visit: DNS, TCP, TLS, request.",
      hint2: "4 × 150 ms + 120 ms server + a little browser time.",
      solution: "Yes. About 4 RTT × 150 = 600 ms, plus 120 ms server, plus ~30 ms browser ≈ 750 ms, and more if DNS also misses further up or a packet is lost, so ~1 s is plausible. Best fixes: keep connections warm and reused (the next tiles then cost 1 RTT each, in parallel over HTTP/2), and move the TLS endpoint closer to them (a CDN or regional load balancer, so handshakes happen over a 10 to 20 ms path). HTTP/3 would save another round trip on cold connections. A faster server alone would save at most 120 ms.",
      why: "This is how you argue with numbers about latency instead of guessing, and it is a classic system-design follow-up." },
    { level: "Interview", task: "'What happens when you type a URL into a browser and press Enter?' Answer in under 2 minutes, then name two places you would go deeper if the interviewer said 'more detail'.",
      hint1: "Use the five layers and time order. Quantify in round trips.",
      hint2: "Deeper options: DNS caching and TTL, the TLS 1.3 handshake and certificate validation, TCP slow start, load balancer termination, HTTP/2 multiplexing.",
      solution: "Model: 'The browser parses the URL; https means TLS on port 443. It resolves the host with DNS, from cache if possible, otherwise via a recursive resolver that asks the authoritative server; the answer has a TTL. It opens a TCP connection: SYN, SYN-ACK, ACK, one round trip. TLS 1.3: ClientHello with SNI, ALPN and a key share; the server replies with its key share, certificate and signature; the client verifies the chain, name and dates. One round trip. Then the HTTP/2 GET goes over the encrypted connection, usually to a load balancer that terminates TLS and forwards to a backend. The response comes back, the browser renders it and fetches other resources over the same connection. A cold HTTPS request is about 3 round trips plus DNS before the first byte.' Then offer depth on TLS validation and TCP slow start, or on the load balancer's 502/504 behaviour.",
      why: "The structure (layers, order, numbers, offer to go deeper) is what separates a strong answer from a list of buzzwords." },
    { level: "Debug", task: "A scheduled pipeline that calls a partner's API started failing at 02:00. Its log shows, in order:\n  requests.exceptions.ConnectTimeout: HTTPSConnectionPool(host='api.partner.example', port=443): Max retries exceeded … (connect timeout=10)\nnslookup api.partner.example from the same machine returns 192.0.2.80 instantly, and the same request works from your laptop. Which layer is failing, what are the likely causes, and what would you check first?",
      hint1: "DNS works (nslookup answers). Was the TCP connection made?",
      hint2: "A connect timeout means the SYN got no answer. What drops packets on one machine's path but not your laptop's?",
      solution: "The failure is at the transport/network level: DNS succeeded, but the TCP handshake to 192.0.2.80:443 never completed (a connect timeout, not 'refused', and not a TLS or HTTP error). Likely causes: an egress firewall rule or security group on the pipeline's network, the partner allowlisting source IPs and your pipeline's outbound NAT IP having changed at 02:00, a missing route or proxy setting on that server, or the partner moving to a new IP while that machine still has the old one cached. First checks: Test-NetConnection api.partner.example -Port 443 or curl -v --connect-timeout 5 from that machine; compare the resolved IP with the laptop's; check the outbound public IP (and whether the partner allowlists it); check recent firewall or network changes around 02:00.",
      why: "Reading the exception type to find the layer saves hours: ConnectTimeout, ConnectionRefused, SSLError and HTTP 5xx each point to different teams." },
    { level: "Mini-project", task: "Mini-project 1 (keep it, Modules 4 to 6 deepen each phase) · Trace one dashboard or tool you use at work, phase by phase. Pick the BI portal or SaaS tool you open every morning. Acceptance criteria: (1) its hostname and the IP it resolves to from your laptop (nslookup); (2) the DNS TTL and what it means for a failover; (3) the TLS version and certificate issuer and expiry date (browser padlock, or the lab script); (4) the HTTP version the browser used (DevTools, Network tab, Protocol column); (5) your four timings from the Lab 1 script for it, and how many round trips they suggest; (6) one failure from this module and the exact error you would expect to see for it on this tool.",
      hint1: "Everything except the timings is visible in the browser: padlock for the certificate, DevTools Network tab for the protocol (right-click the column header to add Protocol).",
      hint2: "Divide the connect time by the TLS time. TLS 1.3 adds about one round trip, so the two should be close.",
      solution: "A strong answer: 'bi.mycompany.com resolves to 20.x.x.x (a load balancer in Central India), TTL 300 s, so a DNS failover takes up to 5 minutes to reach everyone. TLS 1.3, issuer DigiCert, expires 14 Mar 2027. Protocol h2. Timings: DNS 18 ms, connect 31 ms, TLS 33 ms, first byte 410 ms. Connect ≈ TLS ≈ one RTT of about 30 ms, so the server is in India; the 410 ms first byte is the backend, not the network. If the certificate expired, the browser would show NET::ERR_CERT_DATE_INVALID before any data loads, and the Python lab would raise SSLCertVerificationError.'",
      why: "'What happens when you type a URL' is a classic interview question. Answering it with real numbers from a tool you use every day is far stronger than the textbook version." }
  ];

  M.mistakes = [
    { m: "Thinking HTTPS hides which site you visit.", fix: "It hides the path, query, headers and body. The destination IP, the SNI host name (unless ECH is used) and DNS queries (unless DoH/DoT) are visible to the network." },
    { m: "Blaming bandwidth for slow small requests.", fix: "Count round trips. A 14 KB API call is limited by RTT and handshakes, not by megabits per second." },
    { m: "Treating every connection error as 'the server is down'.", fix: "Read the layer: name not resolved = DNS, timeout = dropped packets, refused = nothing listening, certificate error = TLS, 502/503/504 = proxy or load balancer, 500 = the application." },
    { m: "Expecting a DNS change to take effect immediately.", fix: "Caches keep the old answer until its TTL runs out (browser, OS and resolver). Lower the TTL a day before a planned move." },
    { m: "Mixing up the order: TLS before TCP, or HTTP before TLS.", fix: "TCP first (a reliable stream), then TLS on top, then HTTP inside. HTTP/3 is the exception: QUIC merges transport and TLS over UDP." },
    { m: "Disabling certificate checks (verify=False, -k) to 'make it work'.", fix: "Find out why it fails: wrong name, expired, missing intermediate, or a corporate inspection root that needs adding to the trust store. Turning checks off removes the protection against impostors." },
    { m: "Trusting the client IP the app sees behind a load balancer.", fix: "The app sees the LB's address. Use X-Forwarded-For, but only the entry added by your own LB; anything further left can be faked by the client." },
    { m: "Opening a new connection for every API call in a script.", fix: "Use a session or client that keeps connections alive (requests.Session, httpx.Client). It removes 2 to 3 round trips per call." }
  ];

  M.daily = [
    { p: "A Power BI or Fabric refresh against an on-premises or partner API is slow, and every call takes about the same time regardless of data size.", fix: "Suspect round trips, not data. Check whether each call opens a new connection (connection reuse), where the gateway sits relative to the API (RTT), and whether paging makes hundreds of sequential calls. Batch or parallelise calls, and keep the gateway close to the source." },
    { p: "A Python job using requests works on your laptop but gets SSLError: CERTIFICATE_VERIFY_FAILED on a company server.", fix: "Usually a TLS-inspecting proxy whose root certificate is in Windows' store but not in Python's certifi bundle. Point REQUESTS_CA_BUNDLE (or the client's verify=) at the company root, or install a package that uses the OS store, such as truststore. Do not set verify=False." },
    { p: "After a migration, half the team reaches the new server and half the old one.", fix: "DNS caching: different resolvers and laptops hold the old record until its TTL expires. Check the TTL with dig or nslookup -debug, wait it out or flush caches (ipconfig /flushdns), and lower TTLs before the next move." },
    { p: "A dashboard API returns intermittent 504s under load.", fix: "The load balancer's timeout fired before the backend answered. Look at the backend's slow queries and the LB idle and request timeouts, not at DNS or TLS." }
  ];

  M.interview = [
    { q: "What happens when you type a URL into a browser and press Enter?",
      a: "I would walk it in order and count round trips. The browser parses the URL: https means TLS on port 443. It resolves the host name with DNS, from its cache, the OS cache, or a recursive resolver that asks the authoritative server, and the answer comes with a TTL. Then it opens TCP with the three-way handshake, one round trip. Then TLS 1.3: the ClientHello carries the server name, supported ciphers and a key share, the server replies with its own key share, its certificate and a signature, and the client checks the certificate chains to a trusted root, matches the name and is in date. One more round trip. Then it sends the HTTP request, usually HTTP/2, to a load balancer that terminates TLS and forwards to a backend. The response comes back, the browser renders it and reuses the connection for everything else. So a cold HTTPS request is about three round trips plus DNS before the first byte.",
      followUp: "Where does most of the time go for a user far away? (Round trips: each handshake pays the distance. Fixes are connection reuse, a closer TLS endpoint such as a CDN, HTTP/3, and DNS caching.)",
      trap: "Trap: skipping TCP and TLS, or putting TLS before TCP. Also do not claim HTTPS hides the domain: SNI and DNS can reveal it." },
    { q: "What is the difference between TCP and UDP, and why does DNS use UDP?",
      a: "TCP is connection-oriented: a handshake, then an ordered, reliable byte stream with retransmission, flow control and congestion control. UDP just sends independent datagrams with no handshake, ordering or retransmission. Classic DNS uses UDP because a lookup is one small question and one small answer; a handshake would double the cost, and if the reply is lost the client simply asks again. DNS falls back to TCP for large responses and zone transfers, and encrypted DNS runs over TLS, HTTPS or QUIC.",
      followUp: "If UDP is unreliable, how does HTTP/3 work over it? (QUIC builds reliability, ordering per stream, congestion control and TLS 1.3 into its own layer on top of UDP, and avoids TCP's head-of-line blocking across streams.)" },
    { q: "Explain the TCP three-way handshake. Why three messages and not two?",
      a: "The client sends a SYN with its initial sequence number, the server replies with a SYN-ACK that acknowledges that number and offers its own, and the client ACKs the server's number. Each side needs to know the other received its starting number, so both directions must be confirmed: two messages would only prove the client's direction. The random initial sequence numbers also protect against old packets from a previous connection being accepted and make spoofing harder.",
      followUp: "What happens if the SYN-ACK is lost? (The client retransmits the SYN after its retransmission timeout, about 1 s at first, then backs off. That second of waiting is why loss hurts latency so much.)" },
    { q: "What does TLS actually protect, and what does the certificate prove?",
      a: "TLS gives confidentiality, integrity and server authentication for the bytes over the connection. The key exchange gives both sides a shared secret without sending it, so the content is encrypted and any tampering is detected. The certificate binds a public key to a host name, signed by a certificate authority the client already trusts; the server proves it holds the matching private key by signing the handshake. What it does not hide: the IP addresses, the host name in SNI unless ECH is used, and the size and timing of traffic.",
      followUp: "Why is TLS 1.3 faster than 1.2? (The client sends its key share in the first message and the server can answer with everything at once, so the handshake is one round trip instead of two; resumption can even allow 0-RTT data, with replay caveats.)",
      trap: "Trap: saying the certificate encrypts the data. The certificate is for authentication; the data is encrypted with session keys from the key exchange." },
    { q: "A user reports 'the site does not load'. How do you narrow down which layer is failing?",
      a: "I go up the stack using the exact error. Does the name resolve? nslookup or dig: if not, it is DNS. Does a TCP connection open? curl -v or Test-NetConnection to port 443: a timeout means something drops packets, like a firewall; refused means the host answered but nothing listens on that port. Does TLS complete? curl -v or openssl s_client shows certificate errors such as expiry or a name mismatch. Then the HTTP status: 502, 503 or 504 come from a proxy or load balancer, 500 from the application, 4xx means the request itself is wrong. Checking from two networks tells me whether it is the user's side or the server's.",
      followUp: "What is the difference between a 502 and a 504? (502: the proxy got an invalid response or the connection was refused or reset; 504: the backend did not answer before the proxy's timeout.)" },
    { q: "Why does a load balancer usually terminate TLS, and what are the consequences?",
      a: "Terminating TLS at the load balancer means certificates live in one place, the LB can read the HTTP request to route by host or path, add headers and apply rate limits or a web application firewall, and backends do not spend CPU on handshakes. The consequences: the backend sees the LB's IP, so the client IP arrives in X-Forwarded-For, which you must only trust from your own LB; and traffic between LB and backend is unencrypted unless you re-encrypt or use mutual TLS, which many compliance regimes now expect.",
      followUp: "What is TLS passthrough and when would you use it? (The LB forwards encrypted bytes at layer 4 without decrypting, so the backend terminates TLS. Used for end-to-end encryption or mutual TLS with clients, at the cost of no HTTP-level routing at the LB.)" }
  ];

  M.spoken60 = "When I explain what happens on a request, I go layer by layer in time order and count round trips. First DNS turns the name into an address, usually from a cache; on a miss a recursive resolver asks the authoritative server, and the answer carries a TTL. Then TCP opens a connection with SYN, SYN-ACK, ACK: one round trip. Then TLS 1.3: the client sends a hello with the server name and its key share, the server sends its key share, certificate and a signature, and the client checks the certificate is for that name, in date and chains to a trusted root. One more round trip. Only then does the HTTP request go, typically HTTP/2, to a load balancer that terminates TLS and forwards to a backend. So a cold HTTPS call is about three round trips plus DNS before the first byte, and that is why distance, connection reuse and HTTP/3 matter more than bandwidth for small API calls. When something breaks, the error tells me the layer: a name error is DNS, a timeout is dropped packets, refused means nothing is listening, a certificate error is TLS, and a 502 or 504 comes from the load balancer rather than the app.";
})();
