/* ===== Module 1 steps 1-8 (part C) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "browser", to: "os", type: "hit", at: 0, ms: 2, info: "Parse URL https://bi.example.com/api/dashboards/sales/tiles?region=south · scheme https → port 443 · no open connection to reuse",
    caption: "The dashboard page asks for the south region tile. The browser splits the URL into parts and checks whether it already has a connection to bi.example.com it could reuse. It does not, so it has to build one from scratch.",
    why: "The URL already decides several protocols: https means TLS on port 443, the host name means a DNS lookup, and the path and query are only for the server.",
    deep: "Scheme https implies TCP port 443 (http would be 80). The browser also checks its HSTS list (sites that must only be used over HTTPS), its HTTP cache, and its own DNS cache. A connection pool is kept per origin (scheme + host + port), so a second tile request a moment later would skip almost everything you are about to see.",
    say: "First the browser parses the URL: scheme, host, port, path. https gives port 443 and TLS; the host needs a DNS lookup; with no pooled connection, it starts cold.",
    tip: "URL parsed; cold start.",
    decode: {
      parts: [{ name: "Who to reach", share: 45, fields: [
        f("Scheme", "https", "Use TLS on top of TCP. The default port follows from it."),
        f("Host", "bi.example.com", "A name for people. Routers need a number, so DNS comes next.", true),
        f("Port", "443 (implied)", "Which program on the server: 443 is the standard HTTPS port.")
      ] }, { name: "What to ask for", share: 55, fields: [
        f("Path", "/api/dashboards/sales/tiles", "Only the server reads this. Inside TLS it is encrypted.", true),
        f("Query", "region=south", "Also encrypted on the wire, but it still ends up in server and proxy logs.", true),
        f("Pooled connection?", "none", "No open connection to this origin yet, so DNS, TCP and TLS all have to run.")
      ] }],
      raw: "https://bi.example.com:443/api/dashboards/sales/tiles?region=south\n└─┬─┘   └──────┬─────┘ └┬┘ └────────────┬────────────┘ └────┬─────┘\nscheme      host      port         path               query\n(TLS)      (DNS)     (TCP)   (HTTP, encrypted)   (HTTP, encrypted)"
    }
  });

  S.push({
    n: 2, from: "os", to: "router", type: "req", ms: 2, info: "DNS query bi.example.com A? · UDP 52144 → 53 · IP 192.168.1.23 → 1.1.1.1 · Wi-Fi frame to the router's MAC · 60-byte packet",
    caption: "The operating system asks a DNS resolver for the server's address. The tiny question is wrapped in envelope after envelope (DNS inside UDP inside IP inside a Wi-Fi frame) and handed to the router, the first hop.",
    why: "This is encapsulation, the core idea of the layer model. Each layer adds its own header with the one piece of information it is responsible for, and ignores the rest.",
    deep: "The OS's stub resolver sends a DNS question to the resolver it was given by DHCP (here 1.1.1.1). Classic DNS uses UDP port 53: one packet out, one packet back, no handshake. Browsers usually ask for A (IPv4) and AAAA (IPv6) records in parallel. The packet is addressed to 1.1.1.1, but the Wi-Fi frame is addressed to the router's MAC address, because the router is only the next hop. The laptop learned that MAC through ARP (Module 2). Sizes, E.G.: DNS 32 bytes + UDP 8 + IPv4 20 = a 60-byte IP packet.",
    say: "The stub resolver sends a DNS query over UDP port 53. It is encapsulated: DNS in UDP in IP in a Wi-Fi frame addressed to the router, the next hop.",
    tip: "DNS question, encapsulated.",
    decode: {
      parts: [{ name: "Wi-Fi frame (link)", share: 20, fields: [
        f("Destination MAC", "a4:2b:b0:11:22:33", "The router's hardware address: only the next hop, not the final destination.", true),
        f("Source MAC", "3c:22:fb:aa:bb:cc", "Your laptop's Wi-Fi card. Changes at every hop.", true)
      ] }, { name: "IP (internet)", share: 25, fields: [
        f("Source IP", "192.168.1.23", "A private address. It is rewritten by NAT at the next step.", true),
        f("Destination IP", "1.1.1.1", "The DNS resolver. Stays the same all the way.", true),
        f("TTL", "64", "Hop limit. Each router subtracts 1; at 0 the packet is dropped, which stops loops.")
      ] }, { name: "UDP (transport)", share: 15, fields: [
        f("Ports", "52144 → 53", "53 is DNS. 52144 is a random port the OS picked so the reply finds this program.", true),
        f("Handshake", "none", "UDP just sends. If it is lost, the asker waits and asks again.")
      ] }, { name: "DNS (application)", share: 40, fields: [
        f("ID", "0x3f1a", "A random number; the answer must carry the same ID.", true),
        f("Flags", "RD = 1", "'Recursion desired': please find the answer for me."),
        f("Question", "bi.example.com · type A · class IN", "'What is the IPv4 address of this name?' An AAAA question for IPv6 usually goes too.")
      ] }],
      raw: "802.11 frame  dst a4:2b:b0:11:22:33  src 3c:22:fb:aa:bb:cc  (E.G.)\n └ IPv4  192.168.1.23 → 1.1.1.1  ttl 64  proto UDP  len 60\n    └ UDP  52144 → 53  len 40\n       └ DNS  id 0x3f1a  flags RD  QUESTION bi.example.com. IN A\n\n$ dig bi.example.com A        # what you would type to send the same question"
    }
  });

  S.push({
    n: 3, from: "router", to: "resolver", type: "req", ms: 8, info: "NAT rewrites source 192.168.1.23:52144 → 198.51.100.7:61001 · forwarded to 1.1.1.1:53",
    caption: "The router swaps your laptop's private address for the office's single public address, notes the swap in a table, and sends the question out to the internet.",
    why: "Private addresses like 192.168.x.x are reused in millions of offices, so they cannot travel on the internet. NAT lets a whole office share one public address.",
    deep: "Network Address Translation keeps a table entry: inside 192.168.1.23:52144 ↔ outside 198.51.100.7:61001 for this flow. When the reply arrives at port 61001, the router uses the entry to send it back to your laptop. Side effects: servers see the office IP, not yours (so IP-based rate limits hit the whole office), and nothing on the internet can start a connection to your laptop. Private ranges: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 (Module 2).",
    say: "The router does NAT: it rewrites the private source address and port to its public one and remembers the mapping so the reply can come back.",
    tip: "NAT: private → public.",
    decode: {
      parts: [{ name: "Before NAT", share: 50, fields: [
        f("Source", "192.168.1.23:52144", "Your laptop, private. Meaningless outside the office.", true),
        f("Destination", "1.1.1.1:53", "Unchanged.")
      ] }, { name: "After NAT", share: 50, fields: [
        f("Source", "198.51.100.7:61001", "The office's public address and a port the router picked.", true),
        f("NAT table entry", "udp 192.168.1.23:52144 ↔ 61001 · expires ~30 s idle", "How the reply finds its way back. UDP entries expire quickly when idle.", true)
      ] }],
      raw: "NAT TABLE (router, E.G.)\nproto  inside              outside              remote        idle\nudp    192.168.1.23:52144  198.51.100.7:61001   1.1.1.1:53    0 s"
    }
  });

  S.push({
    n: 4, from: "resolver", to: "authdns", type: "req", ms: 15, info: "Resolver cache miss · already knows example.com's name servers · asks ns1.example.com: bi.example.com A?",
    caption: "The resolver has no fresh answer cached for this name, so it asks the server that is in charge of example.com's names: the authoritative name server.",
    why: "DNS is a distributed database. Nobody holds every name; each domain's owner runs (or rents) authoritative servers, and resolvers find them and cache what they learn.",
    deep: "A full lookup walks the tree: a root server says who handles .com, a .com server says who handles example.com, and that authoritative server gives the answer. A busy resolver nearly always has the root and .com steps cached, so usually only this last query is needed. The resolver does this work on your behalf (recursive resolution); the authoritative server only answers for its own zone. Many companies use a hosted DNS service such as Route 53, Azure DNS or Cloudflare for the authoritative part.",
    say: "On a cache miss the recursive resolver asks the authoritative server for the zone; the root and TLD referrals are normally already cached.",
    tip: "Recursive lookup.",
    decode: {
      parts: [{ name: "The lookup chain", share: 60, fields: [
        f("Root", "a.root-servers.net", "'Ask the .com servers.' Cached for days, so skipped here."),
        f(".com TLD", "a.gtld-servers.net", "'example.com is served by ns1/ns2.example.com.' Usually cached too."),
        f("Authoritative", "ns1.example.com", "The source of truth for this zone. Asked now.", true)
      ] }, { name: "This query", share: 40, fields: [
        f("Question", "bi.example.com A", "Same question, now asked without recursion: 'tell me what you know'."),
        f("Transport", "UDP 53", "Large answers or zone transfers switch to TCP 53.")
      ] }],
      raw: "$ dig +trace bi.example.com      # shows the whole chain\n.              518400 IN NS a.root-servers.net.\ncom.           172800 IN NS a.gtld-servers.net.\nexample.com.   172800 IN NS ns1.example.com.\n(E.G. output shape, trimmed)"
    }
  });

  S.push({
    n: 5, from: "authdns", to: "resolver", type: "resp", ms: 15, info: "Answer: bi.example.com A 203.0.113.50 · TTL 300 s · flag AA (authoritative)",
    caption: "The authoritative server answers: bi.example.com is at 203.0.113.50, and anyone may cache that answer for 300 seconds.",
    why: "The TTL is the owner's trade-off: longer means fewer lookups, shorter means changes (like a failover to a new address) reach users faster.",
    deep: "The answer carries the original question, the record and its TTL. The AA flag marks it as coming from the authority rather than a cache. Real setups often answer with a CNAME first (bi.example.com → a load balancer's own name) and then the A record; Module 4 follows a CNAME chain. The resolver stores the answer and counts the TTL down, so for the next five minutes everyone who uses this resolver gets it instantly.",
    say: "The authoritative server returns the A record with a TTL of 300 seconds, which sets how long resolvers and clients may cache it.",
    tip: "Address + TTL.",
    decode: {
      parts: [{ name: "Header", share: 25, fields: [
        f("ID", "0x91c4", "Matches the resolver's own query ID.", true),
        f("Flags", "QR AA", "QR = this is a response; AA = authoritative answer."),
        f("RCODE", "NOERROR", "Success. NXDOMAIN would mean 'this name does not exist'.")
      ] }, { name: "Answer", share: 75, fields: [
        f("Name", "bi.example.com", "What was asked."),
        f("Type", "A", "IPv4 address. AAAA would be IPv6."),
        f("TTL", "300", "Seconds this answer may be cached.", true),
        f("Address", "203.0.113.50", "The load balancer's public address (a documentation range, so an example).", true)
      ] }],
      raw: ";; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 37316\n;; flags: qr aa; QUERY: 1, ANSWER: 1\n;; ANSWER SECTION:\nbi.example.com.   300   IN   A   203.0.113.50      (E.G.)"
    }
  });

  S.push({
    n: 6, from: "resolver", to: "os", type: "resp", ms: 8, info: "Reply to 198.51.100.7:61001 → NAT → 192.168.1.23:52144 · OS caches 203.0.113.50 · DNS took ~48 ms (cache miss)",
    caption: "The answer comes back through the router, which uses its NAT table to hand it to your laptop. The OS caches it and gives the address to the browser.",
    why: "This was the slow path. On the next visit within the TTL, the browser or OS cache answers in well under a millisecond and this whole branch disappears.",
    deep: "The router matches port 61001 to the NAT entry and rewrites the destination back to 192.168.1.23:52144. The stub checks the ID and question match what it sent (a basic defence against forged replies). Three caches can now answer next time: the browser's, the OS's, and the resolver's. When a DNS change 'does not work yet', one of these caches is usually still holding the old answer until its TTL runs out.",
    say: "The reply returns through NAT, the OS checks the ID, caches the record and hands the IP to the browser. Cold DNS cost about one RTT plus the resolver's own lookup.",
    tip: "Name resolved and cached.",
    decode: {
      parts: [{ name: "Delivery", share: 45, fields: [
        f("Arrives at", "198.51.100.7:61001", "The router's public side.", true),
        f("NAT rewrite", "→ 192.168.1.23:52144", "Back to the program that asked."),
        f("Check", "ID 0x3f1a matches", "Replies that do not match are ignored.", true)
      ] }, { name: "Caches now holding it", share: 55, fields: [
        f("Browser", "~60 s", "Browsers keep their own short DNS cache.", true),
        f("OS", "up to 300 s", "Shared by every app on the laptop."),
        f("Resolver", "300 s, counting down", "Shared by everyone using 1.1.1.1.")
      ] }],
      raw: "$ nslookup bi.example.com\nServer:   1.1.1.1\nNon-authoritative answer:      <- it came from a resolver, not the authority\nName:     bi.example.com\nAddress:  203.0.113.50         (E.G.)"
    }
  });

  S.push({
    n: 7, from: "os", to: "lb", type: "write", ms: 20, info: "TCP SYN · 192.168.1.23:52188 → 203.0.113.50:443 · seq 1,804,233,111 · MSS 1460 · window scale 7 · SACK ok · 60 bytes",
    caption: "With the address known, your laptop asks to open a TCP connection to port 443: a single small SYN packet ('can we talk?'). It crosses the router (NAT again) and about a dozen internet routers to reach the load balancer.",
    why: "TCP must agree starting sequence numbers in both directions before any data flows. Those numbers are how lost or reordered bytes are detected later.",
    deep: "The SYN carries a random initial sequence number and options: MSS (the largest segment this side accepts, 1460 bytes on a 1500-byte Ethernet MTU), window scaling (to allow windows above 64 KB), SACK permitted (selective acknowledgement of gaps) and timestamps. Each router on the way reads only the IP header, decrements TTL and forwards. Half a round trip later it arrives. A new source port (52188) is used, so NAT creates a new entry.",
    say: "The client sends a SYN with its initial sequence number and options like MSS and window scaling. This starts the three-way handshake.",
    tip: "Handshake 1 of 3: SYN.",
    predict: { question: "The browser now knows the IP. What is the very first packet it sends to 203.0.113.50?",
      options: ["The HTTP GET request, encrypted", "A TCP SYN to port 443", "A TLS ClientHello with the host name"], answer: 1,
      explain: "HTTPS runs TLS on top of TCP, and TCP needs its handshake before it carries any bytes. So the order is SYN, SYN-ACK, ACK, then the ClientHello, then HTTP. (HTTP/3 replaces this with one QUIC handshake over UDP.)" },
    decode: {
      parts: [{ name: "IP", share: 30, fields: [
        f("Source → destination", "192.168.1.23 → 203.0.113.50", "After NAT the source becomes 198.51.100.7.", true),
        f("TTL", "64", "Arrives with about 52 left after ~12 routers.", true)
      ] }, { name: "TCP header", share: 40, fields: [
        f("Ports", "52188 → 443", "443: the HTTPS program on the server. 52188: a fresh random port on yours.", true),
        f("Flags", "SYN", "'I want to connect.' No data yet."),
        f("Sequence number", "1,804,233,111", "Random start point for counting bytes in this direction.", true)
      ] }, { name: "TCP options", share: 30, fields: [
        f("MSS", "1460", "Largest chunk of data per packet: 1500 MTU minus 20 IP and 20 TCP bytes."),
        f("Window scale", "7", "Lets the receive window grow far beyond 64 KB for fast downloads."),
        f("SACK permitted", "yes", "Allows saying 'I got these bytes but not those'.")
      ] }],
      raw: "IP 192.168.1.23.52188 > 203.0.113.50.443: Flags [S], seq 1804233111,\n   win 64240, options [mss 1460,sackOK,TS val 912 ecr 0,nop,wscale 7], length 0\n(tcpdump-style line, E.G.)"
    }
  });

  S.push({
    n: 8, from: "lb", to: "os", type: "write", ms: 20, info: "TCP SYN-ACK · seq 3,051,775,920 · ack 1,804,233,112 · MSS 1460 · one full round trip so far (40 ms)",
    caption: "The load balancer agrees: its SYN-ACK says 'I heard you, and here is my own starting number'. One complete round trip has passed since the SYN.",
    why: "The ack number (client's number plus one) proves the server received the SYN; the server's own sequence number lets the client prove the same back.",
    deep: "The SYN-ACK acknowledges the client's sequence number + 1 and offers the server's random sequence number and options. Now both sides know the path works in both directions. If this packet is lost, the client hears nothing and resends its SYN after a timeout, about 1 second on a first try; try the 'Packet lost' replay. A server that is not listening on 443 would answer with RST instead (connection refused), which is fast; a firewall that drops the SYN gives no answer at all (timeout), which is slow.",
    say: "The server replies SYN-ACK, acknowledging the client's sequence number and sending its own. That is one round trip spent.",
    tip: "Handshake 2 of 3: SYN-ACK.",
    decode: {
      parts: [{ name: "TCP header", share: 60, fields: [
        f("Flags", "SYN, ACK", "'Yes, and I want to connect too.'"),
        f("Sequence number", "3,051,775,920", "The server's random start point.", true),
        f("Ack number", "1,804,233,112", "Client's number + 1: proof the SYN arrived.", true)
      ] }, { name: "What it tells you", share: 40, fields: [
        f("RTT measured", "40 ms", "The OS now knows the round-trip time and sets its timers from it.", true),
        f("If RST instead", "connection refused", "Nothing listening on 443: fast failure, a different bug from a timeout.")
      ] }],
      raw: "IP 203.0.113.50.443 > 192.168.1.23.52188: Flags [S.], seq 3051775920,\n   ack 1804233112, win 65160, options [mss 1460,sackOK,TS val 4410 ecr 912,nop,wscale 9], length 0\n(E.G.)"
    }
  });
})();
