/* ===== Module 1 steps (part C). t is computed from ms. ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "client", to: "dns", type: "req", ms: 22, info: "DNS query A dash.example.com",
    caption: "The browser asks DNS which IP address serves dash.example.com.",
    why: "Computers route by IP address, not by name. No address, no request.",
    deep: "A cold lookup can walk root, .com and the domain's name servers, 20 to 120 ms. Browsers and the OS cache the answer for its TTL, so most later requests skip this step entirely.",
    say: "DNS is a one-time cost per TTL. I would keep TTLs short enough to fail over (60 to 300 s) but not so short that every user pays a lookup.",
    tip: "Name to address lookup. Usually cached after the first visit.",
    decode: {
      parts: [{ name: "Question", share: 60, fields: [
        f("QNAME", "dash.example.com", "The name we want an address for.", true),
        f("QTYPE", "A", "Asking for an IPv4 address. AAAA would ask for IPv6."),
        f("Transport", "UDP :53", "Small, fast, no handshake. Falls back to TCP for large answers.")
      ] }, { name: "Timing", share: 40, fields: [
        f("Lookup time", "22 ms", "Cold lookup through the resolver. Cached lookups are ~0 ms.", true)
      ] }],
      raw: "$ dig dash.example.com A\n;; QUESTION SECTION:\n;dash.example.com.   IN  A\n;; Query time: 22 msec\n;; SERVER: 1.1.1.1#53(1.1.1.1)"
    }
  });

  S.push({
    n: 2, from: "dns", to: "client", type: "resp", ms: 1, info: "A 203.0.113.10, TTL 300",
    caption: "DNS answers with the load balancer's address and says the answer is good for 300 seconds.",
    why: "The TTL tells every cache how long it may reuse this answer before asking again.",
    deep: "The IP points at the load balancer, not at a single server. That indirection is what lets you add, remove or replace servers behind it without users noticing.",
    say: "Clients should talk to a stable address in front of the fleet, never to an individual server.",
    tip: "The answer: one IP plus how long to trust it.",
    decode: {
      parts: [{ name: "Answer", share: 100, fields: [
        f("Address", "203.0.113.10", "The load balancer's public IP. 203.0.113.x is a documentation range.", true),
        f("TTL", "300 s", "Caches may reuse this answer for 5 minutes.", true)
      ] }],
      raw: ";; ANSWER SECTION:\ndash.example.com.  300  IN  A  203.0.113.10"
    }
  });

  S.push({
    n: 3, from: "client", to: "lb", type: "req", ms: 60, info: "TCP + TLS 1.3 handshake",
    caption: "Before sending data, the browser opens a TCP connection and agrees encryption keys with TLS.",
    why: "Each handshake costs full round trips. At 30 ms RTT, TCP plus TLS 1.3 is about 60 ms before a single byte of the query moves.",
    deep: "TCP needs one round trip (SYN, SYN-ACK, ACK). TLS 1.3 adds one more. TLS 1.2 adds two. Keep-alive and HTTP/2 reuse one connection for many requests, so a dashboard with 8 tiles pays this once, not 8 times.",
    say: "Round trips, not bandwidth, usually dominate small API calls. I'd reuse connections and put TLS termination close to users.",
    tip: "Setting up a secure connection: 2 round trips.",
    decode: {
      parts: [{ name: "TCP", share: 50, fields: [
        f("SYN / SYN-ACK / ACK", "1 RTT = 30 ms", "Both sides agree to talk and pick sequence numbers.", true)
      ] }, { name: "TLS 1.3", share: 50, fields: [
        f("ClientHello / ServerHello", "1 RTT = 30 ms", "Agree a cipher and exchange keys. Certificate proves the server is really dash.example.com.", true),
        f("Resumption", "0-RTT possible", "A returning client can sometimes send data in the first flight.")
      ] }],
      raw: "$ curl -w 'connect=%{time_connect} tls=%{time_appconnect}\\n' -o /dev/null -s https://dash.example.com/\nconnect=0.031 tls=0.061"
    }
  });

  S.push({
    n: 4, from: "client", to: "lb", type: "req", ms: 15, info: "GET /api/v1/revenue?range=30d&region=emea",
    caption: "The tile sends its HTTPS request: give me 30 days of EMEA revenue.",
    why: "This is the actual work order. Everything before it was setup.",
    deep: "One-way trip is half the RTT, ~15 ms. The request is small (well under 1 KB), so bandwidth is irrelevant here; distance is what costs time.",
    say: "I'd make the API coarse enough that one tile is one call, to avoid chatty round trips.",
    tip: "The real request, about 600 bytes.",
    decode: {
      parts: [{ name: "Request line", share: 35, fields: [
        f("Method", "GET", "Read-only. Safe to retry and safe to cache."),
        f("Path", "/api/v1/revenue", "Versioned path so the API can change without breaking old dashboards.", true),
        f("Query", "range=30d&region=emea", "Parameters. They become part of the cache key later.", true)
      ] }, { name: "Headers", share: 45, fields: [
        f("Authorization", "Bearer eyJ…", "Proves who the analyst is. Checked by the API server.", true),
        f("Accept-Encoding", "gzip, br", "Response may be compressed to save bytes.")
      ] }, { name: "Timing", share: 20, fields: [
        f("One-way", "15 ms", "Half of the 30 ms round trip.", true)
      ] }],
      raw: "GET /api/v1/revenue?range=30d&region=emea HTTP/2\nHost: dash.example.com\nAuthorization: Bearer eyJhbGciOi…\nAccept: application/json\nAccept-Encoding: gzip, br"
    }
  });

  S.push({
    n: 5, from: "lb", to: "app", type: "req", ms: 1, info: "Forward to api-2 (least connections)",
    caption: "The load balancer picks the least busy API server and forwards the request.",
    why: "Spreading load means no single server is the limit, and a dead server can be skipped.",
    deep: "Inside the data centre a hop is ~0.5 ms. Health checks every few seconds remove failed servers from the pool. Module 2 covers algorithms (round robin, least connections, hashing).",
    say: "The LB gives me horizontal scale and failure isolation. I'd keep API servers stateless so any one can serve any request.",
    tip: "Pick a healthy server and pass the request on.",
    decode: {
      parts: [{ name: "Routing", share: 100, fields: [
        f("Algorithm", "least_conn", "Send to the server with the fewest open requests."),
        f("Target", "10.0.2.12:8080 (api-2)", "Private address inside the network.", true),
        f("Added header", "X-Request-Id: 7f3c…", "One id that follows the request through every log line.", true)
      ] }],
      raw: "upstream api { least_conn; server 10.0.2.11:8080; server 10.0.2.12:8080; server 10.0.2.13:8080; }"
    }
  });

  S.push({
    n: 6, from: "app", to: "cache", type: "req", ms: 0.5, info: "GET rev:emea:30d",
    caption: "The API server first asks Redis whether someone already computed this answer.",
    why: "A cache read is ~0.5 ms. The database query it may save is ~85 ms.",
    deep: "This pattern is cache-aside: the app checks the cache, and on a miss reads the DB and fills the cache itself. The key encodes every parameter that changes the answer.",
    say: "Read-heavy, slow-changing data like dashboard aggregates is a textbook cache candidate.",
    tip: "Check the fast store first.",
    decode: {
      parts: [{ name: "Command", share: 100, fields: [
        f("Command", "GET", "Read one value by key. O(1)."),
        f("Key", "rev:emea:30d", "Built from region and range. Missing a parameter here would serve wrong data.", true)
      ] }],
      raw: "redis 10.0.3.5:6379> GET rev:emea:30d"
    }
  });

  S.push({
    n: 7, from: "cache", to: "app", type: "resp", ms: 0.5, info: "(nil), cache MISS",
    caption: "Redis has nothing for that key. It is a cache miss.",
    why: "First request after the key expired. Someone has to pay the full cost once.",
    deep: "Hit ratio is the share of reads served by cache. At 90% hits, the DB sees only 1 in 10 reads, which is why caches raise throughput, not just speed.",
    say: "I'd watch the hit ratio as a key metric. If it drops, the DB load can jump 10×.",
    tip: "Not there. We must compute it.",
    decode: {
      parts: [{ name: "Reply", share: 100, fields: [
        f("Value", "(nil)", "No such key. Either never set or expired."),
        f("Round trip", "~1 ms", "GET out and reply back, inside the data centre.", true)
      ] }],
      raw: "(nil)"
    }
  });

  S.push({
    n: 8, from: "app", to: "db", type: "req", ms: 85, info: "SELECT day, SUM(amount) … GROUP BY day",
    caption: "The API server runs the aggregate query on Postgres.",
    why: "Only the database holds the source of truth, so a miss falls back to it.",
    deep: "Summing ~1.2M order rows for 30 days, using an index on (region, order_date). ~85 ms is plausible; without the index it could be seconds. This is the slowest step in the whole request.",
    say: "The DB is my bottleneck: it can run about 1,500 of these per second. Beyond that I'd add caching, a read replica or a pre-aggregated daily table.",
    tip: "The expensive part: scan and sum many rows.",
    predict: {
      question: "Redis said MISS. What does the API server do next?",
      options: ["Return an empty tile to the analyst", "Query Postgres, then save the result in Redis", "Wait until the cache is filled by someone else"],
      answer: 1,
      explain: "In cache-aside the app owns the fill: read the source of truth, return the answer, and store it so the next reader gets a hit. Returning empty would show wrong data; waiting has no one to wait for."
    },
    decode: {
      parts: [{ name: "Query", share: 55, fields: [
        f("Tables", "fact_orders", "Fact table, one row per order. Familiar from BI.", true),
        f("Filter", "region = 'EMEA' AND order_date >= now() - 30d", "Narrows to the rows this tile needs."),
        f("Group by", "day", "Turns ~1.2M rows into 30 result rows.", true)
      ] }, { name: "Plan", share: 45, fields: [
        f("Access", "Index Scan on ix_orders_region_date", "Jumps straight to EMEA rows by date instead of reading the whole table."),
        f("Execution", "85 ms", "Most of the server-side time.", true)
      ] }],
      raw: "SELECT date_trunc('day', order_date) AS day,\n       SUM(amount) AS revenue\nFROM fact_orders\nWHERE region = 'EMEA'\n  AND order_date >= now() - interval '30 days'\nGROUP BY 1 ORDER BY 1;\n-- Index Scan using ix_orders_region_date  (actual time=0.04..84.9 rows=30)"
    }
  });

  S.push({
    n: 9, from: "db", to: "app", type: "resp", ms: 1, info: "30 rows, 1.9 KB",
    caption: "Postgres returns 30 rows, one per day.",
    why: "Aggregating in the database ships 1.9 KB instead of 1.2M rows.",
    deep: "Pushing work to where the data lives is a core design move. Shipping raw rows to the app would cost network time and app memory.",
    say: "Compute close to the data, then send the small result.",
    tip: "Small result: 30 numbers.",
    decode: {
      parts: [{ name: "Result", share: 100, fields: [
        f("Rows", "30", "One per day."),
        f("Size", "1.9 KB", "Tiny compared to the rows scanned.", true)
      ] }],
      raw: "    day     | revenue\n------------+---------\n 2026-10-21 | 412870.50\n 2026-10-22 | 398114.00\n …(30 rows)"
    }
  });

  S.push({
    n: 10, from: "app", to: "cache", type: "write", ms: 0.5, info: "SET rev:emea:30d EX 300",
    caption: "The API server stores the answer in Redis for 5 minutes.",
    why: "The next 5 minutes of analysts get it in ~1 ms instead of ~85 ms.",
    deep: "The TTL is a freshness contract: the tile may be up to 5 minutes stale. For revenue that refreshes hourly in the warehouse, that is acceptable. Module 3 covers invalidation.",
    say: "TTL is a business decision: how stale can this number be? I'd ask the stakeholder, not guess.",
    tip: "Save it for the next reader, expire in 300 s.",
    decode: {
      parts: [{ name: "Command", share: 100, fields: [
        f("Command", "SET … EX 300", "Store the value and expire it after 300 seconds."),
        f("Value", "JSON, 1.9 KB", "Serialised result.", true)
      ] }],
      raw: "redis> SET rev:emea:30d '{\"rows\":[…]}' EX 300\nOK"
    }
  });

  S.push({
    n: 11, from: "app", to: "lb", type: "resp", ms: 1, info: "200 OK, JSON 2.1 KB",
    caption: "The API server sends the JSON response back through the load balancer.",
    why: "The load balancer holds the client connection, so the answer returns the way it came.",
    deep: "Server time so far is about 89 ms: 1 ms routing, 1 ms cache, 85 ms DB, ~2 ms code. That is what the API's own latency metric would record.",
    say: "I'd log server time separately from client-seen time; the gap is network.",
    tip: "Answer heads back out.",
    decode: {
      parts: [{ name: "Response", share: 100, fields: [
        f("Status", "200 OK", "Success."),
        f("Cache-Control", "private, max-age=60", "The browser may reuse it for 60 s.", true),
        f("Server-Timing", "db;dur=85, cache;dur=1", "Lets DevTools show where time went.", true)
      ] }],
      raw: "HTTP/2 200\ncontent-type: application/json\ncache-control: private, max-age=60\nserver-timing: db;dur=85, cache;dur=1\ncontent-encoding: br\n\n{\"region\":\"EMEA\",\"range\":\"30d\",\"rows\":[…]}"
    }
  });

  S.push({
    n: 12, from: "lb", to: "client", type: "resp", ms: 15, info: "Tile rendered, total ≈ 202 ms",
    caption: "The response reaches the browser and the tile draws. About 202 ms end to end.",
    why: "Of 202 ms, about 113 ms was network and setup, and 89 ms was server work. Both matter.",
    deep: "Cold first load pays DNS and handshakes. The second tile on the same page reuses the connection, so it costs only ~30 ms of network plus server time.",
    say: "To cut this I'd look at both halves: CDN or closer region for network, cache or pre-aggregation for server.",
    tip: "Done. First-ever request, so we paid every setup cost.",
    decode: {
      parts: [{ name: "Network", share: 56, fields: [
        f("DNS", "22 ms", "Once per TTL.", true),
        f("TCP + TLS", "60 ms", "Once per connection.", true),
        f("Request + response trips", "~31 ms", "Every request pays these.", true)
      ] }, { name: "Server", share: 44, fields: [
        f("Server time", "~89 ms", "Routing, cache miss, DB, code.", true)
      ] }],
      raw: "Waterfall (DevTools)\nDNS        ███ 22ms\nConnect    ████████ 60ms\nRequest    ██ 15ms\nWaiting    ████████████ 89ms\nDownload   ██ 16ms"
    }
  });

  S.push({
    n: 13, at: 1000, from: "client", to: "lb", type: "req", ms: 15, info: "Analyst 2: same GET, connection reused",
    caption: "One second later a second analyst opens the same dashboard.",
    why: "Their browser already has DNS cached and a warm connection, so setup costs vanish.",
    deep: "In practice analyst 2 is on another laptop and would do their own DNS and handshake once; we skip it here to isolate the cache effect.",
    say: "Steady-state latency matters more than first-load latency for repeat users.",
    tip: "Second user, no setup cost.",
    decode: {
      parts: [{ name: "Request", share: 100, fields: [
        f("Path", "/api/v1/revenue?range=30d&region=emea", "Exactly the same parameters, so the same cache key.", true)
      ] }],
      raw: "GET /api/v1/revenue?range=30d&region=emea HTTP/2"
    }
  });

  S.push({
    n: 14, from: "app", to: "cache", type: "req", ms: 0.5, info: "GET rev:emea:30d",
    caption: "The load balancer forwards it and the API server checks Redis again.",
    why: "Same key as before. This time it should be there.",
    deep: "The load balancer may pick a different API server (api-3). It does not matter, because the cache is shared and the servers hold no state.",
    say: "Shared cache plus stateless servers means any server can serve a hit.",
    tip: "Same lookup as step 6.",
    predict: {
      question: "Analyst 2 asks for the same tile 1 second later. How long does the server part take now?",
      options: ["About 89 ms, same as before", "About 3 ms", "0 ms, the browser already has it"],
      answer: 1,
      explain: "The key was stored in step 10 with a 300 s TTL, so it is a hit: ~1 ms routing, ~1 ms Redis, ~1 ms code. The browser cache does not help, because analyst 2 is a different browser."
    },
    decode: {
      parts: [{ name: "Command", share: 100, fields: [
        f("Key", "rev:emea:30d", "Matches the key written in step 10.", true)
      ] }],
      raw: "redis> GET rev:emea:30d"
    }
  });

  S.push({
    n: 15, from: "cache", to: "app", type: "hit", ms: 0.5, info: "HIT, 1.9 KB, TTL 299 s left",
    caption: "Cache hit. Redis returns the stored answer in under a millisecond.",
    why: "The database does no work at all for this request.",
    deep: "With a 90% hit ratio the DB load drops 10×. That is the real prize: the same Postgres now supports ten times the users.",
    say: "Caching buys both lower latency and higher throughput at the DB.",
    tip: "Served from memory. DB untouched.",
    decode: {
      parts: [{ name: "Reply", share: 100, fields: [
        f("Value", "JSON, 1.9 KB", "The answer computed in step 8.", true),
        f("TTL remaining", "299 s", "Still fresh by our 5-minute rule.", true)
      ] }],
      raw: "\"{\\\"rows\\\":[…]}\"\nredis> TTL rev:emea:30d\n(integer) 299"
    }
  });

  S.push({
    n: 16, from: "lb", to: "client", type: "resp", ms: 15, info: "200 OK, total ≈ 33 ms",
    caption: "Analyst 2's tile draws in about 33 ms, six times faster than the first.",
    why: "No DNS, no handshake, no database. Only the unavoidable network trips plus a cache read.",
    deep: "The remaining 30 ms is pure distance (one round trip). Getting below that needs a server closer to the user, for example an edge cache or CDN.",
    say: "Once the server is fast, distance is the floor. That's when I'd consider a CDN or multi-region.",
    tip: "Fast path: network round trip plus cache.",
    decode: {
      parts: [{ name: "Network", share: 90, fields: [
        f("Round trip", "~30 ms", "Distance between Pune and the data centre.", true)
      ] }, { name: "Server", share: 10, fields: [
        f("Server time", "~3 ms", "Routing plus cache hit.", true)
      ] }],
      raw: "10.0.2.13 - - [19/Nov/2026:09:14:03 +0530] \"GET /api/v1/revenue?range=30d&region=emea\" 200 2104 rt=0.003 cache=HIT req_id=a91e…"
    }
  });
})();
