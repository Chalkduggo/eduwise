/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.glossary = [
    { term: "Latency", plain: "How long one request takes, start to finish.", formal: "Elapsed time between sending a request and receiving the full response.", example: "The first revenue tile: ~202 ms." },
    { term: "Throughput", plain: "How many requests the system finishes per second.", formal: "Completed operations per unit time, capped by the slowest stage.", example: "Postgres: ~1,500 aggregate queries/s." },
    { term: "RTT", plain: "Time for a message to go there and come back.", formal: "Round-trip time between two hosts.", example: "Pune to the data centre: ~30 ms." },
    { term: "Percentile (p50, p99)", plain: "p99 = 99 out of 100 requests are faster than this.", formal: "The value below which a given share of samples fall.", example: "p50 = 30 ms, p99 = 250 ms." },
    { term: "Bottleneck", plain: "The stage that fills up first.", formal: "The component with the highest utilisation; it limits system throughput.", example: "Postgres at high load; API servers at very high load with cache." },
    { term: "Utilisation", plain: "How busy a stage is, as a percentage.", formal: "Offered load ÷ capacity.", example: "200 queries/s on a 1,500/s DB = 13%." },
    { term: "Little's law", plain: "Requests in flight = rate × time each takes.", formal: "L = λ × W, for a stable system.", example: "250 req/s × 0.2 s = 50 in flight." },
    { term: "Cache hit ratio", plain: "Share of reads answered by the cache.", formal: "hits ÷ (hits + misses).", example: "90%: the DB sees 1 in 10 reads." },
    { term: "TTL", plain: "How long a stored answer stays valid.", formal: "Time to live: expiry duration for a cached entry or DNS record.", example: "SET … EX 300 keeps the key 5 minutes." },
    { term: "Back-of-envelope", plain: "Quick rounded maths to size a system.", formal: "Order-of-magnitude estimation of load, storage and bandwidth.", example: "320k requests/day ≈ 4 req/s." },
    { term: "DNS", plain: "The internet's phone book: name in, address out.", formal: "Domain Name System: resolves hostnames to IP addresses, with answers cached for a TTL.", example: "dash.example.com → 203.0.113.10." },
    { term: "TLS handshake", plain: "The greeting where browser and server agree on encryption.", formal: "Key exchange and certificate check before encrypted data flows; TLS 1.3 costs one round trip.", example: "~30 ms at 30 ms RTT." },
    { term: "Load balancer", plain: "A traffic officer that spreads requests over servers.", formal: "A proxy that distributes connections or requests across a pool of healthy back ends.", example: "least_conn over api-1..3." },
    { term: "Cache-aside", plain: "Check the cache; on a miss, read the database and fill the cache yourself.", formal: "Lazy-loading caching pattern where the application owns reads and fills.", example: "GET rev:emea:30d, then SET … EX 300." },
    { term: "Non-functional requirement", plain: "How well it must work, not what it does.", formal: "Targets for latency, availability, durability, scale, cost and security.", example: "p99 under 300 ms; 99.9% available during office hours." },
    { term: "SLO", plain: "A promise about performance you measure yourself against.", formal: "Service level objective: a target value for a service level indicator over a window.", example: "99% of tile requests under 300 ms over 28 days." },
    { term: "Peak factor", plain: "How much busier the busiest moment is than the average.", formal: "Peak load ÷ average load over the same period.", example: "71 req/s at 9:00 vs 3.7 average ≈ 19×." },
    { term: "Token (LLM)", plain: "A chunk of text, roughly three quarters of a word, that models read and write.", formal: "The unit of LLM input and output; drives cost, latency and context limits.", example: "30 rows of revenue ≈ 900 input tokens." },
    { term: "Time to first token", plain: "How long before the model's first word appears.", formal: "Latency from request to the first streamed output token; dominated by reading the input.", example: "≈ 0.5 s in the AI summary replay." }
  ];

  M.flashcards = [
    { q: "Latency vs throughput, in one line?", a: "Time per request vs requests per second." },
    { q: "Little's law?", a: "In flight = throughput × latency." },
    { q: "Seconds in a day, for napkin maths?", a: "86,400, round to ~100k." },
    { q: "Same-DC round trip?", a: "About 0.5 ms." },
    { q: "Cross-continent round trip?", a: "About 150 to 250 ms." },
    { q: "Redis GET inside the DC?", a: "About 0.5 to 1 ms." },
    { q: "What does p99 = 250 ms mean?", a: "1 request in 100 takes 250 ms or longer." },
    { q: "Why plan for ~60–70% utilisation?", a: "Queueing makes latency rise sharply near 100%." },
    { q: "TCP + TLS 1.3 handshake cost?", a: "About 2 round trips before data moves." },
    { q: "90% cache hit ratio does what to DB load?", a: "Cuts it 10×." },
    { q: "The 5 steps of a design round?", a: "Requirements, capacity, architecture and data flow, API and storage, scale and trade-offs." },
    { q: "Storage per year, napkin formula?", a: "Items per day × bytes each × 365 (× replicas)." },
    { q: "LLM call: three numbers to know?", a: "Seconds of latency (time to first token + tokens ÷ tokens per second), cost per token, provider quota." }
  ];

  M.summary = [
    "Latency is time per request; throughput is requests per second. Little's law links them: in flight = throughput × latency.",
    "Total time = network (DNS, TCP + TLS handshakes, one-way trips) + server (queueing, compute, cache, database). Measure both halves separately.",
    "Report p50 and p99. A page with 8 tiles meets its backend's p99 on about 8% of loads.",
    "Estimate first: requests a day ÷ ~100,000 = average per second, × a peak factor (10 to 20 for office tools). Storage = items × bytes × 365.",
    "The bottleneck is the busiest stage. Latency ≈ base ÷ (1 − utilisation), so plan peaks at 60 to 70%.",
    "A 90% cache hit ratio cuts database reads 10× and makes a hit about 6× faster end to end here.",
    "Distance is a floor no server can beat: only a closer edge or region lowers it. Short timeouts make failures fast and honest.",
    "An LLM call is a slow, costly, rate-limited dependency. Stream it, cache it, time it out with a fallback."
  ];

  M.cheatsheet = [
    "req/day = users × actions × calls per action",
    "avg req/s ≈ req/day ÷ 100,000",
    "peak ≈ avg × 2–10 (office tools: 10–20)",
    "storage/yr = rows/day × bytes/row × 365",
    "in flight = req/s × latency (s)",
    "latency ≈ base ÷ (1 − utilisation)",
    "RAM 100 ns · SSD 100 µs · DC RTT 0.5 ms · region RTT 30 ms · global 150+ ms",
    "Total time = network (DNS + handshakes + trips) + server (queue + compute + I/O)",
    "LLM time ≈ time to first token + output tokens ÷ tokens per second",
    "Design round: requirements → capacity → architecture → API + storage → scale + trade-offs"
  ];

  M.checklist = [
    { kind: "Explain", text: "Latency vs throughput, with Little's law" },
    { kind: "Explain", text: "Why p99 matters more than the average" },
    { kind: "Do", text: "Estimate average and peak req/s from a brief" },
    { kind: "Do", text: "Split a slow request into network and server time" },
    { kind: "Debug", text: "Find the bottleneck as load rises" },
    { kind: "Debug", text: "Explain what happens when the cache or DB dies" }
  ];

  M.teachBack = "In chat, explain in your own words: in the healthy flow the first tile took about 202 ms and the second about 33 ms. Where did the 170 ms go? Then, in the Cache-down replay, why does the database become the bottleneck at a fraction of the usual traffic, and what would you change first?";

  M.whatChanged = "What changed: you followed one request through every hop and split its 202 ms into network and server time, then watched a cache hit cut the second request to 33 ms. You broke the cache, the database and the distance, and saw an LLM call outweigh everything else. Move the Load slider to see which box fills first.";

  M.progressNote = "PROGRESS NOTE · System Design course\nDone: Module 1 (latency vs throughput, p50/p99, Little's law, network vs server time, estimation, utilisation, the 5-step method, LLM calls as dependencies)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nLab numbers: index speed-up [x], queue at 90% busy [x] slower\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 2", title: "Scaling and load balancing",
    text: "You will push the Load slider past 6,000 req/s, watch the API tier saturate, and learn vertical vs horizontal scaling, stateless servers, load-balancing algorithms, health checks and autoscaling, with the same dashboard as the scenario.",
    how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 1 numbers, then say \"next module\". Module 2 opens with 3 recall questions from this one." };
})();
