/* ===== Module 1: compare tab, lab, quiz (part G). Lab script phases.py was run locally on Python 3.13 against a test TLS server; internet timings are E.G. ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.compare = {
    bars: [
      { title: "Time to first byte by setup, same 120 ms of server work",
        sub: "E.G. round-trip counting: DNS 1 RTT on a miss, TCP 1, TLS 1.3 1 (TLS 1.2: 2), request 1. QUIC merges TCP and TLS.",
        linear: { max: 1200, ticks: ["0", "300 ms", "600 ms", "900 ms", "1.2 s"], fmt: window.COURSE.fmtDur },
        series: [["40 ms RTT (same region)", "var(--c-req)"], ["200 ms RTT (India ↔ US East)", "var(--c-write)"]],
        groups: [
          { label: "TLS 1.2 over TCP, DNS not cached", values: [320, 1120], notes: ["5 round trips", "5 round trips"] },
          { label: "TLS 1.3 over TCP, DNS not cached (this module)", values: [280, 920] },
          { label: "TLS 1.3 over TCP, DNS cached", values: [240, 720] },
          { label: "HTTP/3 over QUIC, DNS cached", values: [200, 520], notes: ["", "transport + TLS in one round trip"] },
          { label: "Reused connection (keep-alive / HTTP/2)", values: [160, 320], notes: ["", "only 1 round trip + server"] }
        ],
        note: "At 40 ms the server's 120 ms is a big share, so speeding it up matters. At 200 ms round trips dominate: connection reuse saves 600 ms, more than the server's whole budget." }
    ],
    grid: {
      title: "Which layer answers which question",
      sub: "Main = its core job · Helps = involved · No = does not care. Read across a row to see who to blame when that question goes wrong.",
      lab: { Y: "Main", S: "Helps", P: "No" },
      layers: ["Which device on this Wi-Fi gets the frame?", "Which computer on the internet?", "Which program on that computer?", "Did every byte arrive, in order?", "Is it really bi.example.com, and private?", "What exactly is being asked for?", "What is the address for this name?"],
      cols: ["Link (Wi-Fi, MAC)", "IP", "TCP / UDP", "TLS", "HTTP", "DNS"],
      cells: [
        ["Y", "P", "P", "P", "P", "P"],
        ["S", "Y", "P", "P", "P", "S"],
        ["P", "P", "Y", "P", "P", "P"],
        ["P", "P", "Y", "S", "P", "P"],
        ["P", "P", "P", "Y", "S", "P"],
        ["P", "P", "P", "S", "Y", "P"],
        ["P", "P", "S", "P", "P", "Y"]
      ],
      note: "Each row has one owner. TLS 'helps' integrity because it detects tampering, and HTTP helps identity because :authority must match the certificate. DNS 'helps' IP by supplying the address; UDP or TCP carries DNS itself."
    },
    tables: [
      { title: "Error message → layer → first check",
        head: ["You see", "Layer", "It means", "First check"],
        rows: [
          ["ERR_NAME_NOT_RESOLVED · getaddrinfo failed · NXDOMAIN", "DNS", "No address for the name", "nslookup / dig the name; which resolver; VPN DNS"],
          ["ERR_CONNECTION_TIMED_OUT · ConnectTimeout", "IP / TCP", "SYN got no answer: dropped", "Test-NetConnection -Port 443; firewall, security group, route, proxy"],
          ["ERR_CONNECTION_REFUSED · ConnectionRefusedError", "TCP", "Host replied with RST: nothing listening", "Is the service running on that port? Right port?"],
          ["ERR_CONNECTION_RESET · ConnectionResetError", "TCP", "Connection killed mid-way", "Proxy or firewall in the path, server crash, idle timeout"],
          ["NET::ERR_CERT_DATE_INVALID · CERTIFICATE_VERIFY_FAILED", "TLS", "Certificate expired, wrong name or untrusted root", "openssl s_client; notAfter, SAN, chain, corporate root"],
          ["502 Bad Gateway", "Proxy / LB", "Backend refused, reset or sent garbage", "Backend running? LB target health"],
          ["503 Service Unavailable", "Proxy / LB or app", "No healthy target, or overloaded", "Target count, health checks, autoscaling"],
          ["504 Gateway Timeout", "Proxy / LB", "Backend slower than the LB timeout", "Slow query or job; LB timeout settings"],
          ["500 Internal Server Error", "Application", "The app itself threw an error", "Application logs and traces"]
        ] },
      { title: "Tools and what each one shows",
        head: ["Tool", "Shows", "Example"],
        rows: [
          ["nslookup / dig", "DNS answer, TTL, which resolver answered", "nslookup bi.example.com · dig +trace bi.example.com"],
          ["ping", "Reachability and RTT (ICMP; some hosts block it)", "ping -n 4 example.com (Windows) · ping -c 4 (Mac/Linux)"],
          ["tracert / traceroute", "Each router on the path, using the IP TTL", "tracert example.com"],
          ["Test-NetConnection", "Whether a TCP port opens (Windows PowerShell)", "Test-NetConnection example.com -Port 443"],
          ["curl -v", "Connect, TLS version, ALPN, certificate, headers", "curl.exe -v https://example.com -o NUL"],
          ["curl -w", "Phase timings: DNS, connect, TLS, first byte, total", "see Lab 1, A2"],
          ["openssl s_client", "Full certificate chain and TLS details", "openssl s_client -connect example.com:443 -servername example.com"],
          ["Browser DevTools", "Per-request timing bars, protocol (h2/h3), status", "F12 › Network › click a request › Timing"],
          ["Wireshark", "Every packet, every field (the decode view, for real)", "Module 10"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Time DNS, TCP, TLS and the first byte yourself",
    time: "about 20 minutes · free · curl (built into Windows 10 and 11, macOS and Linux) and Python 3.8 or newer, no extra packages",
    intro: "You will measure the phases from this module on real sites from your own laptop: first with curl's timing variables, then with a 25-line Python script that does DNS, the TCP handshake, the TLS handshake and an HTTP request as separate, timed steps. Your numbers will differ from the examples; the shape is what matters. Everything here is an ordinary web request to public sites.",
    steps: [
      { t: "A1 · Make a folder and check your tools", body: "On Windows use curl.exe (with .exe), because in Windows PowerShell plain 'curl' is a different command.",
        code: "mkdir protocol-lab\ncd protocol-lab\ncurl.exe --version      # Mac/Linux:  curl --version\npython --version        # Mac/Linux:  python3 --version",
        out: "curl 8.x … (any recent version)\nPython 3.13.x   (any 3.8+ is fine)",
        fix: "'python' opens the Microsoft Store or is not recognized: use  py --version  and run scripts with  py  instead." },
      { t: "A2 · Phase timings with curl, twice", body: "curl prints cumulative times in seconds since the start. Subtract neighbours to get each phase: connect − dns = TCP handshake, tls − connect = TLS handshake, ttfb − tls = request + server. Run it twice and compare the dns column.",
        code: "curl.exe -so NUL -w \"dns %{time_namelookup}  connect %{time_connect}  tls %{time_appconnect}  ttfb %{time_starttransfer}  total %{time_total}\\n\" https://example.com\n\n# Mac/Linux: same, but  curl -so /dev/null -w \"…\" https://example.com",
        out: "E.G. first run:   dns 0.031  connect 0.058  tls 0.089  ttfb 0.121  total 0.122\nE.G. second run:  dns 0.002  connect 0.029  tls 0.060  ttfb 0.093  total 0.094\n→ TCP ≈ 27 ms (one RTT), TLS ≈ 31 ms (one RTT), DNS drops to ~0 once the OS has cached it",
        fix: "All zeros except total, or an error about NUL: in PowerShell 7 try  -o $null  or  -o nul.txt  and delete the file.\nA corporate proxy can make every site look the same distance away, because you are really measuring the trip to the proxy. Note it in your results." },
      { t: "A3 · See the handshake with curl -v", body: "Look for the lines that match this module's steps: the IP it connected to, the TLS version, ALPN (h2), and the certificate's subject and expiry.",
        code: "curl.exe -v https://example.com -o NUL 2>&1 | findstr /i \"Connected TLS ALPN subject expire HTTP/\"\n\n# Mac/Linux:\ncurl -v https://example.com -o /dev/null 2>&1 | grep -iE \"connected|TLS|ALPN|subject|expire|HTTP/\"",
        out: "E.G. (wording varies by curl build and OS):\n* Connected to example.com (23.192.228.80) port 443\n* SSL connection using TLSv1.3 / TLS_AES_256_GCM_SHA384\n* ALPN: server accepted h2\n*  subject: CN=*.example.com\n*  expire date: …\n> GET / HTTP/2\n< HTTP/2 200",
        fix: "Windows' built-in curl uses the Windows TLS library (Schannel) and prints fewer certificate lines. That is fine: the Python script in A4 shows the certificate." },
      { t: "A4 · Save and run phases.py on two sites", body: "Save this as phases.py. It does each layer's job as a separate, timed step. Run it for example.com and then for a site you use at work (for example app.powerbi.com or your company's own BI host).",
        code: "import socket, ssl, sys, time\n\n# Time each phase of one HTTPS request: DNS, TCP, TLS, first byte.\nhost = sys.argv[1] if len(sys.argv) > 1 else \"example.com\"\nms = lambda a, b: f\"{(b - a) * 1000:7.1f} ms\"\n\nt0 = time.perf_counter()\nip = socket.getaddrinfo(host, 443, type=socket.SOCK_STREAM)[0][4][0]      # DNS\nt1 = time.perf_counter()\nsock = socket.create_connection((ip, 443), timeout=10)                    # TCP handshake\nt2 = time.perf_counter()\ntls = ssl.create_default_context().wrap_socket(sock, server_hostname=host)  # TLS handshake + cert check\nt3 = time.perf_counter()\ntls.sendall(f\"GET / HTTP/1.1\\r\\nHost: {host}\\r\\nUser-Agent: protocol-lab/1\\r\\nConnection: close\\r\\n\\r\\n\".encode())\nfirst = tls.recv(4096)                                                    # wait for the first bytes\nt4 = time.perf_counter()\n\ncert = tls.getpeercert()\nprint(f\"host {host}  ->  ip {ip}  (port {tls.getpeername()[1]}, my side {tls.getsockname()[1]})\")\nprint(f\"DNS lookup      {ms(t0, t1)}\")\nprint(f\"TCP connect     {ms(t1, t2)}   <- about 1 round trip\")\nprint(f\"TLS handshake   {ms(t2, t3)}   <- {tls.version()}, {tls.cipher()[0]}\")\nprint(f\"First byte      {ms(t3, t4)}   <- 1 round trip + server time\")\nprint(f\"Total           {ms(t0, t4)}\")\nprint(\"cert for        \", [v for k, v in cert.get(\"subjectAltName\", ())][:3])\nprint(\"cert expires    \", cert[\"notAfter\"])\nprint(\"status line     \", first.split(b\"\\r\\n\")[0].decode())\ntls.close()\n\n# run:  python phases.py example.com      then   python phases.py app.powerbi.com",
        out: "Shape verified on Python 3.13 (numbers E.G.):\nhost example.com  ->  ip 23.192.228.80  (port 443, my side 52188)\nDNS lookup         24.6 ms\nTCP connect        28.3 ms   <- about 1 round trip\nTLS handshake      33.9 ms   <- TLSv1.3, TLS_AES_256_GCM_SHA384\nFirst byte         31.2 ms   <- 1 round trip + server time\nTotal             118.0 ms\ncert for         ['*.example.com', 'example.com']\ncert expires     Jan 15 23:59:59 2027 GMT\nstatus line      HTTP/1.1 200 OK",
        fix: "ssl.SSLCertVerificationError: CERTIFICATE_VERIFY_FAILED on a company laptop: a TLS-inspecting proxy re-signs sites with a company root that Python does not know. That is the 'daily work' case in the Mistakes tab; ask IT for the root certificate rather than disabling checks.\nTimeoutError on create_connection: direct connections are blocked and only the proxy is allowed. Note it and move to A5." },
      { t: "A5 · Predict, then break it on purpose", body: "Before running, predict which line fails and which layer it is. Then run it. .invalid is a reserved name that can never exist.",
        code: "python phases.py no-such-host.invalid",
        out: "socket.gaierror: [Errno 11001] getaddrinfo failed           (Windows)\nsocket.gaierror: [Errno 8] nodename nor servname provided    (macOS)\nsocket.gaierror: [Errno -2] Name or service not known        (Linux)\n→ the DNS line fails; no TCP packet is ever sent",
        fix: "Think: what would a timeout on the TCP line mean instead? (DNS worked, packets to the address are dropped: firewall or routing, as in the 'Port 443 blocked' replay.)" }
    ],
    done: "Send me in chat: your two A2 lines, your A4 output for both sites, and your A5 prediction and result. I will check your phase subtraction and tell you what your RTTs say about where those servers are."
  };

  M.quiz = { pass: 4, items: [
    { q: "On a brand-new HTTPS connection with TLS 1.3 and the DNS answer already cached, about how many round trips happen before the first byte of the response?",
      options: ["One", "Three: TCP, TLS, then the request", "Six"], answer: 1,
      explain: "TCP handshake 1, TLS 1.3 handshake 1, request and response 1. Add one more if DNS misses, and one more for TLS 1.2. A reused connection needs only the last one." },
    { q: "Which of these can a network observer still see when you open https://bi.example.com/api/tiles?region=south?",
      options: ["The path /api/tiles and the region", "The host name bi.example.com (via SNI and DNS) and the server's IP, but not the path", "Nothing at all, HTTPS hides everything"], answer: 1,
      explain: "TLS encrypts the HTTP request, so the path, query, headers and body are hidden. The IP addresses, the SNI host name (unless Encrypted Client Hello is used) and plain DNS queries are visible." },
    { q: "A script fails with ConnectTimeout to port 443, but nslookup returns the address instantly. Which layer is the problem most likely at?",
      options: ["DNS", "TCP/IP: packets to that address are being dropped, for example by a firewall", "TLS certificate"], answer: 1,
      explain: "DNS worked, so the name is fine. A timeout (no reply at all) during connect means the SYN was dropped. A refused connection would mean nothing listens; a certificate error would come later, in TLS." },
    { q: "Your browser shows 502 Bad Gateway from the dashboard, and the application's logs show no request at all. What is the best explanation?",
      options: ["The app crashed while handling it and logged nothing", "The load balancer could not get a valid response from a backend (refused, reset or down), so it answered itself", "The DNS record is wrong"], answer: 1,
      explain: "A 502 is generated by the proxy or load balancer. If the backend never received the request, it cannot log it. A wrong DNS record would fail before any HTTP status existed." },
    { q: "Why does classic DNS use UDP rather than TCP?",
      options: ["UDP is encrypted", "A lookup is one small question and answer; a handshake would double the cost, and a lost reply can simply be retried", "TCP cannot carry DNS"], answer: 1,
      explain: "UDP has no handshake, so a lookup costs one round trip. DNS does use TCP for large answers and zone transfers, and encrypted DNS runs over TLS, HTTPS or QUIC. UDP itself is not encrypted." }
  ] };
})();
