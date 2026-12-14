/* ===== Module 1 steps 9-16 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 9, from: "os", to: "lb", type: "write", ms: 20, info: "TCP ACK (connection open) + TLS 1.3 ClientHello · SNI bi.example.com · ALPN h2, http/1.1 · key share · E.G. 0.5 to 1.8 KB",
    caption: "Your laptop completes the TCP handshake with an ACK and, in the same flight, starts the TLS handshake with a ClientHello: 'I want to talk securely to bi.example.com, here are the ciphers I support and my half of a key exchange.'",
    why: "TLS 1.3 sends the key share in the very first message, so the handshake needs only one round trip instead of TLS 1.2's two.",
    deep: "The final ACK of the TCP handshake can travel with or just before the first data, so it costs no extra round trip. The ClientHello lists cipher suites (for TLS 1.3: AES-128-GCM, AES-256-GCM, ChaCha20-Poly1305), supported_versions (TLS 1.3), a key share (an ephemeral public key, usually X25519; recent Chrome and Firefox also send a hybrid post-quantum share, which makes the message about 1.8 KB and two packets), ALPN (which application protocol to use after the handshake: h2 for HTTP/2) and SNI (the host name). SNI is sent in clear text so a server hosting many sites knows which certificate to send; Encrypted Client Hello (ECH) hides it where both sides support it.",
    say: "The ACK completes TCP; the ClientHello carries SNI, ALPN, supported ciphers and a key share, so TLS 1.3 can finish in one round trip.",
    tip: "Handshake 3 of 3 + ClientHello.",
    decode: {
      parts: [{ name: "TCP", share: 15, fields: [
        f("Flags", "ACK (+ PSH with data)", "'Got your SYN-ACK.' The connection is now open."),
        f("Ack number", "3,051,775,921", "Server's number + 1.", true)
      ] }, { name: "ClientHello: visible", share: 40, fields: [
        f("SNI (server_name)", "bi.example.com", "Readable by the network. HTTPS hides the path, not the site name (unless ECH is used)."),
        f("ALPN", "h2, http/1.1", "'After the handshake I would like HTTP/2, or 1.1 if you must.'"),
        f("supported_versions", "TLS 1.3, TLS 1.2", "The client's offer; the server picks one.")
      ] }, { name: "ClientHello: crypto", share: 45, fields: [
        f("Cipher suites", "TLS_AES_128_GCM_SHA256, TLS_AES_256_GCM_SHA384, TLS_CHACHA20_POLY1305_SHA256", "Ways to encrypt and authenticate the data, in order of preference."),
        f("Key share", "x25519: 32-byte public key", "Half of a Diffie-Hellman exchange. Both sides derive the same secret without ever sending it.", true),
        f("Random", "32 random bytes", "Makes every handshake's keys unique.", true)
      ] }],
      raw: "TLSv1.3 Record  Handshake  ClientHello\n  random: 6b1f…(32 bytes)\n  cipher_suites: 0x1301 0x1302 0x1303\n  ext server_name: bi.example.com\n  ext alpn: h2, http/1.1\n  ext supported_versions: TLS1.3, TLS1.2\n  ext key_share: x25519 (32 bytes)   [+ X25519MLKEM768 in recent browsers]\n(E.G., trimmed)"
    }
  });

  S.push({
    n: 10, from: "lb", to: "os", type: "write", ms: 22, info: "ServerHello (TLS 1.3, AES-128-GCM, key share) · then encrypted: EncryptedExtensions (h2) · Certificate chain · CertificateVerify · Finished · E.G. 4.5 KB",
    caption: "The load balancer answers with one flight: it picks TLS 1.3 and a cipher, sends its half of the key exchange, and then, already encrypted, its certificate, a signature proving it owns that certificate, and a Finished check.",
    why: "From the ServerHello onward both sides can compute the same keys, so the certificate travels encrypted. The signature (CertificateVerify) is what proves the server holds the certificate's private key.",
    deep: "ServerHello is the last plaintext handshake message. Both sides combine the two key shares (Diffie-Hellman) into a shared secret and derive handshake keys. Then: EncryptedExtensions confirms ALPN h2; Certificate carries the leaf certificate for bi.example.com plus the intermediate CA certificate; CertificateVerify is a signature over the handshake so far with the leaf's private key; Finished is a MAC over everything, so tampering with any earlier message is detected. The load balancer holds the certificate and key: it terminates TLS. The 2 extra milliseconds are its signing work.",
    say: "The server picks TLS 1.3 and a cipher, sends its key share, then the encrypted certificate chain, a CertificateVerify signature and Finished, all in one flight.",
    tip: "Server proves identity.",
    decode: {
      parts: [{ name: "ServerHello (clear)", share: 25, fields: [
        f("Version", "TLS 1.3", "Chosen from the client's list."),
        f("Cipher", "TLS_AES_128_GCM_SHA256", "Encryption for the rest of the connection."),
        f("Key share", "x25519 public key", "The server's half. Now both sides can derive keys.", true)
      ] }, { name: "Certificate (encrypted)", share: 45, fields: [
        f("Subject / SAN", "bi.example.com", "The name the certificate is valid for. Must match what you typed.", true),
        f("Issuer", "an intermediate CA", "Who vouches for it; the intermediate is signed by a root your OS trusts.", true),
        f("Valid", "2026-09-01 → 2026-11-30", "Outside these dates the browser refuses (try the Expired certificate replay).", true)
      ] }, { name: "Proof (encrypted)", share: 30, fields: [
        f("CertificateVerify", "signature over the handshake", "Only the holder of the private key could make it."),
        f("Finished", "MAC of all handshake messages", "Detects any change to earlier messages.")
      ] }],
      raw: "TLSv1.3 ServerHello  cipher 0x1301  key_share x25519\nChangeCipherSpec (compatibility only)\nApplication Data (encrypted): EncryptedExtensions{alpn h2}\n  Certificate[0] CN=bi.example.com  SAN=bi.example.com\n  Certificate[1] CN=Example Intermediate CA\n  CertificateVerify  ecdsa_secp256r1_sha256\n  Finished\n(E.G., as `openssl s_client -connect bi.example.com:443 -servername bi.example.com` would summarise it)"
    }
  });

  S.push({
    n: 11, from: "os", to: "browser", type: "hit", ms: 3, info: "Verify locally: chain → trusted root · name matches SAN · within dates · signature valid · Finished valid · session keys ready",
    caption: "Your laptop checks the certificate without asking anyone: does it chain to a root certificate already trusted by the OS or browser, is it for bi.example.com, is it in date, and is the signature valid? All yes, so it derives the session keys.",
    why: "Encryption alone is not enough: you could be encrypting to an impostor. The certificate check is what makes it the real bi.example.com.",
    deep: "The trust store ships with the OS or browser (around 150 root CAs). The leaf is signed by the intermediate, the intermediate by a root in the store. The name must match a Subject Alternative Name entry, wildcards cover one label (*.example.com covers bi.example.com, not a.bi.example.com). Revocation checking varies by browser (OCSP stapling, CRLite, CRLSets), so expiry and short certificate lifetimes do most of the work. Company networks that inspect TLS install their own root on managed laptops, which is why a proxy can show you a valid-looking certificate it issued itself.",
    say: "The client validates the chain to a trusted root, the host name against the SAN, the dates and the signature, then derives application keys.",
    tip: "Certificate checked locally.",
    decode: {
      parts: [{ name: "Checks", share: 70, fields: [
        f("Chain", "leaf ← intermediate ← root in trust store", "Each certificate is signed by the next one up."),
        f("Name", "bi.example.com ∈ SAN", "Wrong name gives NET::ERR_CERT_COMMON_NAME_INVALID."),
        f("Dates", "now within notBefore … notAfter", "Expired gives NET::ERR_CERT_DATE_INVALID."),
        f("Signature", "CertificateVerify valid", "Proves the server has the private key.")
      ] }, { name: "Result", share: 30, fields: [
        f("Keys", "application traffic secrets derived", "Everything from now on is encrypted with these."),
        f("Time spent", "about 3 ms", "Pure CPU on the laptop, no network.", true)
      ] }],
      raw: "Certificate chain\n 0 s:CN=bi.example.com        i:CN=Example Intermediate CA\n 1 s:CN=Example Intermediate CA i:CN=Example Root CA   (root found in trust store)\nVerify return code: 0 (ok)\n(E.G.)"
    }
  });

  S.push({
    n: 12, from: "os", to: "lb", type: "req", ms: 20, info: "TLS client Finished + HTTP/2: preface · SETTINGS · HEADERS GET /api/dashboards/sales/tiles?region=south · all encrypted · E.G. 450 bytes",
    caption: "Your laptop sends its own Finished message and, right behind it, the actual request: HTTP/2 GET for the south region tiles, with your login cookie. All of it is encrypted; the network sees only TLS records going to port 443.",
    why: "This is the first byte of real work, about 2.5 round trips after you pressed Enter. Everything before it was finding the server and making the line trustworthy.",
    deep: "HTTP/2 starts with a fixed connection preface and a SETTINGS frame, then a HEADERS frame on stream 1. Headers are lowercase pseudo-headers (:method, :scheme, :authority, :path) plus normal ones, compressed with HPACK. All of this sits inside TLS application-data records (type 23), each with a 16-byte authentication tag. HTTP/2 lets the other tile requests go on streams 3, 5, 7 of this same connection at the same time (multiplexing), so they skip DNS, TCP and TLS entirely.",
    say: "The client sends Finished, then the HTTP/2 preface, SETTINGS and a HEADERS frame for GET on stream 1, all inside TLS records.",
    tip: "First real request.",
    decode: {
      parts: [{ name: "TLS record", share: 20, fields: [
        f("Type", "application_data (23)", "From outside, every record looks the same: size and timing only."),
        f("Visible to network", "IP, port 443, sizes, timing", "Not the path, headers or body.")
      ] }, { name: "HTTP/2 frames", share: 30, fields: [
        f("Preface", "PRI * HTTP/2.0", "Confirms both sides speak HTTP/2, as agreed by ALPN."),
        f("SETTINGS", "max streams, window size", "Each side's limits for this connection."),
        f("HEADERS", "stream 1, END_STREAM", "A GET has no body, so the request ends here.")
      ] }, { name: "The request", share: 50, fields: [
        f(":method / :path", "GET /api/dashboards/sales/tiles?region=south", "What you want.", true),
        f(":authority", "bi.example.com", "The host, so one server can serve many sites."),
        f("cookie", "session=8f3c… (E.G.)", "Who you are. Encrypted on the wire, but never put secrets in the URL: URLs are logged.", true),
        f("accept-encoding", "gzip, br", "'You may compress the answer.'")
      ] }],
      raw: ":method: GET\n:scheme: https\n:authority: bi.example.com\n:path: /api/dashboards/sales/tiles?region=south\naccept: application/json\naccept-encoding: gzip, br\ncookie: session=8f3c… (E.G.)\n\n[HEADERS frame, stream 1, flags END_STREAM|END_HEADERS · HPACK-compressed · inside a TLS record]"
    }
  });

  S.push({
    n: 13, from: "lb", to: "server", type: "req", ms: 1, info: "LB decrypts, picks healthy target 10.0.2.15:8080 · HTTP/1.1 on a pooled keep-alive connection · adds X-Forwarded-For: 198.51.100.7",
    caption: "The load balancer decrypts the request, chooses a healthy API server, and passes the request on inside the private network over a connection it already keeps open.",
    why: "Ending TLS at the load balancer lets it read the path to route requests and spread load. Reusing backend connections means this hop pays no handshakes.",
    deep: "This is a second, separate TCP connection: client ↔ LB and LB ↔ server. The LB often speaks HTTP/1.1 to backends even when clients use HTTP/2. Because the server now sees the LB's address as the source, the LB adds X-Forwarded-For (the client IP, here the office NAT address) and X-Forwarded-Proto: https. Inside the network the hop may be plain HTTP or re-encrypted TLS, which security teams increasingly require. Health checks (E.G. GET /health every 10 s) decide which targets are eligible.",
    say: "The LB terminates TLS, routes to a healthy backend over a pooled connection and adds X-Forwarded-For so the app knows the real client IP.",
    tip: "TLS ends at the LB.",
    decode: {
      parts: [{ name: "Routing", share: 40, fields: [
        f("Target", "10.0.2.15:8080", "Private address inside the server network.", true),
        f("Why this one", "healthy · fewest active requests", "Algorithm E.G. least outstanding requests.", true),
        f("Connection", "reused keep-alive", "No SYN, no TLS on this hop.")
      ] }, { name: "Headers added", share: 60, fields: [
        f("X-Forwarded-For", "198.51.100.7", "The office's public IP. The app must trust this header only from its own LB."),
        f("X-Forwarded-Proto", "https", "Tells the app the user arrived over HTTPS."),
        f("Host", "bi.example.com", "Kept so the app knows which site was asked for.")
      ] }],
      raw: "GET /api/dashboards/sales/tiles?region=south HTTP/1.1\nHost: bi.example.com\nX-Forwarded-For: 198.51.100.7\nX-Forwarded-Proto: https\nAccept: application/json\nAccept-Encoding: gzip, br\nCookie: session=8f3c… (E.G.)\nConnection: keep-alive"
    }
  });

  S.push({
    n: 14, from: "server", to: "lb", type: "resp", ms: 121, info: "API checks session, reads tile aggregates (120 ms) · 200 OK · application/json · gzip 62 KB → 14.2 KB · Cache-Control: private, max-age=60",
    caption: "The API server checks your session, reads the pre-aggregated south region numbers, and answers 200 OK with 62 KB of JSON compressed to about 14 KB.",
    why: "Server time is the one part distance cannot change. Here it is the biggest single block, so caching the aggregate or speeding the query would help as much as any network trick at this RTT.",
    deep: "Status 200 means success; Content-Type says how to read the body; Content-Encoding gzip says it was compressed (JSON compresses well, often 4 to 10×); Cache-Control private, max-age=60 lets your browser, but not shared caches, reuse it for 60 s. The 120 ms here stands for work like querying a warehouse summary table; Modules on system design and databases cover making it faster. A 500 would come from here (the app failed), while a 502 or 504 would come from the LB (it could not get a good answer from here).",
    say: "The backend authenticates the session, runs the query, and returns 200 with gzipped JSON and cache headers.",
    tip: "Server work: 120 ms.",
    decode: {
      parts: [{ name: "Status line", share: 20, fields: [
        f("Status", "200 OK", "Success. 4xx = the client's request was wrong, 5xx = the server side failed.")
      ] }, { name: "Headers", share: 45, fields: [
        f("Content-Type", "application/json", "How to read the body."),
        f("Content-Encoding", "gzip", "Compressed; the browser unzips it."),
        f("Content-Length", "14,220", "Bytes of compressed body.", true),
        f("Cache-Control", "private, max-age=60", "Browser may reuse it for 60 s; shared caches may not store it.")
      ] }, { name: "Body", share: 35, fields: [
        f("Uncompressed", "62 KB JSON · 48 tiles", "Region totals per product line.", true),
        f("Server time", "120 ms", "Session check plus a summary-table query.", true)
      ] }],
      raw: "HTTP/1.1 200 OK\nContent-Type: application/json\nContent-Encoding: gzip\nContent-Length: 14220\nCache-Control: private, max-age=60\nServer-Timing: db;dur=104, app;dur=16\n\n{\"region\":\"south\",\"tiles\":[{\"id\":\"rev_mtd\",\"value\":1843200.5}, …]}   (E.G.)"
    }
  });

  S.push({
    n: 15, from: "lb", to: "os", type: "resp", ms: 20, info: "HTTP/2 HEADERS :status 200 + DATA frames · TLS records · 10 TCP segments ≈ 14.2 KB · fits the initial window, so one flight",
    caption: "The load balancer re-encrypts the answer and sends it to your laptop as HTTP/2 frames inside TLS records inside TCP segments. All 14 KB leave in one burst and arrive half a round trip later.",
    why: "A new TCP connection may only send about 10 packets before hearing an acknowledgement (the initial congestion window). 14 KB fits, so it costs one trip; a 200 KB response would need several.",
    deep: "TCP slow start: the sender begins with an initial window of 10 segments (RFC 6928), about 14.6 KB at an MSS of 1460, and roughly doubles it each round trip while acknowledgements arrive. So response size matters in steps: up to ~14 KB is one flight, ~45 KB about two, ~100 KB about three, unless the connection is already warm. Each TLS 1.3 record adds about 22 bytes; each packet carries 40 bytes of TCP/IP headers. The laptop sends ACKs back as data arrives.",
    say: "The response comes back as HTTP/2 HEADERS and DATA frames. 14 KB fits TCP's initial congestion window of 10 segments, so it arrives in one flight.",
    tip: "Response in one flight.",
    predict: { question: "The compressed response is 14 KB, about 10 packets, on a brand-new connection. How many round trips does it take to deliver?",
      options: ["About one: it fits in TCP's initial window", "Ten: one round trip per packet", "Three: slow start always needs three"], answer: 0,
      explain: "TCP does not wait for an ACK after every packet. It may have a whole window in flight, and a new connection starts at about 10 segments (~14 KB). So this response goes in one burst. Bigger responses grow the window each round trip, which is why compression and small API payloads matter on long paths." },
    decode: {
      parts: [{ name: "HTTP/2", share: 35, fields: [
        f("HEADERS", ":status 200 · stream 1", "The response headers, HPACK-compressed."),
        f("DATA", "14,220 bytes · END_STREAM", "The body, split into frames.")
      ] }, { name: "TLS + TCP", share: 40, fields: [
        f("TLS records", "1 to 2 records, ~22 bytes overhead each", "Encrypted and authenticated."),
        f("TCP segments", "10 × up to 1,460 bytes", "Sent back to back.", true),
        f("Initial cwnd", "10 segments", "Why it fits in one flight.")
      ] }, { name: "Time so far", share: 25, fields: [
        f("Time to first byte", "~297 ms", "DNS 48 + TCP 40 + TLS 42 + request 20 + server 122 + return 20 (E.G.).", true)
      ] }],
      raw: "HEADERS  stream=1  :status=200  content-type=application/json  content-encoding=gzip\nDATA     stream=1  len=14220  flags=END_STREAM\n  → TLS application_data records → 10 TCP segments [P.] seq 1:14221\n(E.G.)"
    }
  });

  S.push({
    n: 16, from: "os", to: "browser", type: "hit", ms: 30, info: "Decrypt · gunzip 14 KB → 62 KB · parse JSON · draw tile · connection kept open for the other tiles · ~327 ms total",
    caption: "The browser decrypts, decompresses and parses the JSON, and draws the tile. The connection stays open, so the next 47 tile requests skip DNS, TCP and TLS and cost one round trip plus server time each, all in parallel on HTTP/2.",
    why: "The expensive part was setting up. Reusing the connection is the single biggest saving in this whole flow.",
    deep: "Total E.G. about 327 ms: roughly 48 DNS, 40 TCP, 45 TLS (including checks), 40 request and response travel, 121 server, 30 browser work. Around 170 ms of it, more than half, was round trips. At 200 ms RTT the same request would take about 1 s, with the server unchanged. Browsers keep idle HTTP/2 connections for a while, and TLS session resumption makes even a later new connection cheaper (Module 5).",
    say: "The browser renders and keeps the connection alive; subsequent requests multiplex over HTTP/2 and pay one RTT plus server time.",
    tip: "Rendered; connection reused.",
    decode: {
      parts: [{ name: "Where the time went", share: 70, fields: [
        f("DNS", "~48 ms", "Cache miss. Zero on a repeat visit within the TTL.", true),
        f("TCP handshake", "~40 ms", "One round trip.", true),
        f("TLS 1.3", "~45 ms", "One round trip plus crypto.", true),
        f("Request + response", "~41 ms", "One round trip plus the LB hop.", true),
        f("Server", "~121 ms", "The only part distance cannot change.", true),
        f("Browser", "~30 ms", "Unzip, parse, draw.", true)
      ] }, { name: "Next request", share: 30, fields: [
        f("Reuses", "same TCP + TLS connection", "HTTP/2 stream 3, 5, 7 …"),
        f("Costs", "≈ 1 RTT + server", "About 160 ms here instead of 327.", true)
      ] }],
      raw: "DevTools › Network › Timing (E.G.)\n  DNS Lookup          48 ms\n  Initial connection  85 ms   (includes SSL)\n  SSL                 45 ms\n  Request sent         0.1 ms\n  Waiting (TTFB)     162 ms\n  Content Download     2 ms"
    }
  });
})();
