/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 25-minute lab",
  title: "Foundations",
  subtitle: "One dashboard request, end to end",
  scenario: "An analyst in Pune opens the Revenue dashboard. One tile asks the API for 30 days of EMEA revenue. Follow that request from the laptop through DNS, a load balancer, three API servers, Redis and Postgres, and back. Then a second analyst asks for the same tile one second later and gets it from cache. The What-breaks menu replays the same flow with the cache down, the database down, a user in São Paulo, and an AI summary tile that calls an LLM.",
  fits: "Module 1 is the measuring tape for the whole course. Every later module changes one box in this scene: more API servers (Module 2), smarter caching and a CDN (3), replicas and shards (4), a queue (5), the API contract (6), what happens when copies disagree (7), timeouts and failover (8), LLM calls (9). Each change is judged with the numbers you learn here: latency, throughput, p99 and utilisation.",
  whyDefault: "Following one request end to end shows where time goes and which box fills up first. Every design choice later is an answer to one of those two questions.",
  goal: [
    "Name every hop a web request makes and roughly how long each takes, and split total time into network and server time",
    "Tell latency from throughput, read p50 vs p99, and use Little's law to link them",
    "Estimate average and peak requests per second, and storage, from a one-line brief",
    "Say where the bottleneck is as load grows, why latency explodes near 100% busy, and name the first fix"
  ],
  essential: [
    ["Essential", "Latency is time per request; throughput is requests per second. More servers raise throughput, not single-request speed"],
    ["Essential", "Report percentiles (p50, p99), never only the average"],
    ["Essential", "Total time = network (DNS, handshakes, round trips) + server (queueing, compute, cache, database)"],
    ["Essential", "Napkin maths: requests a day ÷ ~100,000 = average per second; multiply by a peak factor"],
    ["Essential", "The bottleneck is the busiest stage; latency rises sharply near 100% busy, so plan peaks at 60 to 70%"],
    ["Good to know", "The 5-step design method: requirements, capacity, architecture and data flow, API and storage, scale and trade-offs"],
    ["Good to know", "An LLM call is a slow, costly, rate-limited dependency: seconds, not milliseconds (Module 9 goes deep)"],
    ["Optional now", "Queueing theory beyond base ÷ (1 − utilisation): M/M/1 and friends are interview trivia, not daily tools"]
  ],
  preCheck: [
    { q: "A query takes 200 ms. Your server can work on 50 of them at once. Roughly how many per second can it serve?",
      options: ["50", "250", "10,000"], answer: 1,
      explain: "Each slot finishes 5 queries a second (1 ÷ 0.2 s). 50 slots × 5 = 250 per second. That is Little's law, and Module 1 uses it a lot." },
    { q: "Which is usually slowest?",
      options: ["Reading a key from Redis in the same data centre", "A round trip from Mumbai to a server in Virginia", "Reading a value from RAM"], answer: 1,
      explain: "A trip across the world is about 200 ms or more. Redis in the same data centre is about 0.5 ms, and RAM is about 100 ns. Distance beats almost everything." },
    { q: "Your dashboard p50 is 120 ms and p99 is 4 s. What does that mean?",
      options: ["Half the requests take 4 s", "1 in 100 requests takes 4 s or more", "The average is 4 s"], answer: 1,
      explain: "p99 means 99% of requests are faster than this value, so 1 in 100 is that slow or slower. A dashboard with 8 tiles meets a slow request far more often than 1 in 100." }
  ],
  analogy: {
    text: "Think of a café. Latency is how long you wait for your coffee. Throughput is how many coffees the café serves in an hour. A faster barista cuts latency. More baristas raise throughput but do not make your coffee faster. The pastry case by the till is the cache: grab and go, no kitchen trip. And when the queue reaches the door, everyone waits much longer, even though each barista is working at the same speed.",
    breaksWhen: "The analogy breaks at distance. In a café everyone stands at the same counter. On the internet some customers are 200 ms away, and no barista can fix that. Only moving the counter closer (a CDN, an edge or a nearer region) does."
  },
  overview: {
    simple: "Every click on a dashboard becomes a request that travels from the browser, through the internet, to a server, often to a cache or database, and back. System design is deciding what those stops are, how big each is, and what happens when one is slow or gone. Before drawing boxes you need two words and one habit: latency (how long one request takes), throughput (how many requests you can handle per second), and quick estimation (doing the maths on a napkin before you build).",
    detailed: "End-to-end latency is the sum of network time (DNS, TCP and TLS handshakes, one-way trips) and server time (queueing, compute, cache and database calls). Throughput is capped by the slowest stage, the bottleneck. Little's law links them: requests in flight = throughput × latency. As a stage approaches full utilisation, waiting time grows sharply (roughly base ÷ (1 − utilisation)), so a system at 90% busy feels about 10× slower than an idle one. Latency is measured as percentiles (p50, p95, p99) because averages hide the slow tail users notice. An LLM call fits the same model, with different numbers: seconds of latency, a per-token cost, and a provider rate limit that acts as a hard capacity cap.",
    interview: "Run the round in five steps: clarify requirements (functional, and non-functional targets such as p99 under 300 ms and 99.9% availability), estimate capacity (users, peak requests per second, read to write ratio, data per year), sketch the architecture and data flow, define the API and storage, then scale and name trade-offs. Say where time goes: for a far user, round trips dominate, so reach for a CDN, connection reuse or a closer region. For a heavy query, the database dominates, so reach for a cache or a pre-aggregated table. Always name the bottleneck and what changes at 10× load."
  },
  tradeoffs: [
    "Cache TTL: longer means fewer database reads but staler numbers. The business decides how stale is acceptable.",
    "Pre-aggregating in the warehouse: much faster reads, but more pipeline work and a refresh delay.",
    "Adding a region: lower latency for far users, but data sync, cost and operational load go up.",
    "Running hotter (80 to 90% busy) saves servers but buys a slow, fragile p99. Most teams plan peaks at 60 to 70%.",
    "Short timeouts fail fast and protect the system, but too short and you fail requests that would have succeeded."
  ],
  facts: {
    problem: "You cannot design or defend a system without knowing how long things take and how much traffic to expect.",
    useWhen: "At the start of every design, every capacity plan, and every 'why is this slow' investigation.",
    avoidWhen: "Never skip it. Do avoid false precision: round to powers of ten and say so.",
    numbers: "RAM read ~100 ns · SSD read ~100 µs · same-DC round trip ~0.5 ms · Redis GET ~0.5 ms · same-region user RTT 20–40 ms · cross-continent RTT 150–250 ms · hosted LLM answer 1–10 s. Rough orders of magnitude.",
    tools: "Browser DevTools network tab, curl -w timing, k6 or Locust for load, APM traces (Datadog, Grafana Tempo, Jaeger, OpenTelemetry), EXPLAIN ANALYZE.",
    failsHow: "Averages hide a slow p99. A stage near 100% busy queues work and latency explodes. Chatty pages multiply round trips. Long timeouts on a dead dependency freeze every worker."
  },
  layers: { client: ["client"], edge: ["dns", "lb"], app: ["app"], data: ["cache", "db"], ai: ["llm"] },
  seqOrder: ["client", "dns", "lb", "app", "cache", "db", "llm"],
  infoAt: [14, 22],
  nodes: [
    { id: "client", kind: "laptop", label: "Analyst browser", short: "Browser", sub: "Pune office, Wi-Fi", x: 90, y: 300 },
    { id: "dns", kind: "cloud", label: "DNS resolver", short: "DNS", sub: "1.1.1.1", x: 250, y: 120 },
    { id: "lb", kind: "gateway", label: "Load balancer", short: "LB", sub: "203.0.113.10 · 40k req/s", x: 330, y: 300 },
    { id: "app", kind: "fleet", label: "API servers ×3", short: "API ×3", sub: "10.0.2.11–13 · 2k req/s each", x: 545, y: 300 },
    { id: "cache", kind: "chip", label: "Redis cache", short: "Redis", sub: "10.0.3.5 · 64 GB", x: 755, y: 150 },
    { id: "db", kind: "cylinder", label: "Postgres primary", short: "Postgres", sub: "10.0.4.7 · 1.5k agg queries/s", x: 755, y: 420 },
    { id: "llm", kind: "cloud", label: "LLM API", short: "LLM", sub: "hosted model · E.G. 20 calls/s quota", x: 545, y: 450 }
  ],
  links: [
    { from: "client", to: "dns" }, { from: "client", to: "lb" }, { from: "lb", to: "app" },
    { from: "app", to: "cache" }, { from: "app", to: "db" }, { from: "app", to: "llm" }
  ],
  load: { min: 10, max: 20000, start: 35, unit: "req/s" },
  /* E.G. capacities: LB 40k, API tier 6k, Redis 80k, Postgres 1.5k aggregate queries/s, LLM quota 20 calls/s */
  loadModel: function (n, f) {
    var id = f.id, hit = id === "cache" ? 0 : 0.9, use = {}, fmt = window.COURSE.fmtDur;
    use.lb = n / 40000; use.app = n / 6000;
    use.cache = id === "cache" ? null : n / 80000;
    use.db = id === "db" ? null : n * (1 - hit) / 1500;
    use.llm = id === "ai" ? (n / 8) / 20 : 0;
    var q = function (base, u) { return u >= 1 ? Infinity : base / (1 - u); };
    var est = q(2, use.app) + (hit ? 1 : 50) + (id === "db" ? 2000 : (1 - hit) * q(85, use.db));
    if (id === "ai") est += q(2400, Math.min(use.llm, 1)) / 8;
    var line1 = "LOAD " + n.toLocaleString("en-US") + " REQ/S · HIT RATIO " + Math.round(hit * 100) + "%" + (id === "ai" ? " · 1 IN 8 TILES CALLS THE LLM" : "");
    if (!isFinite(est)) return { use: use, ok: false, line1: line1, line2: id === "ai" && use.llm >= 1 ? "LLM quota exceeded: calls get 429 Too Many Requests. Cache summaries, queue them, or raise the quota." : "Over capacity: the queue grows without limit and requests time out." };
    return { use: use, ok: est < 300, line1: line1,
      line2: "Est. avg server time ≈ " + fmt(est) + (id === "slow" ? " (plus 150 ms per round trip of distance)" : "") + " · E.G. model: base ÷ (1 − utilisation)" };
  },
  steps: []
};
