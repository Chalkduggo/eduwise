/* ===== Module 1: practice, mistakes, daily problems, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.practice = [
    { level: "Easy", task: "Your internal BI tool has 2,000 analysts. Each opens about 20 dashboard views a day, and each view loads 8 tiles (one API call per tile). What is the average request rate per second?",
      hint1: "Start with requests per day: users × views × tiles.", hint2: "A day has 86,400 seconds; round it to ~100,000 for napkin maths.",
      solution: "2,000 × 20 × 8 = 320,000 requests a day. 320,000 ÷ 86,400 ≈ 3.7 req/s average.",
      why: "Internal tools are often tiny in raw traffic. Knowing that stops you over-engineering. The interesting number is the peak, which is the next exercise." },
    { level: "Medium", task: "Most analysts open dashboards between 9:00 and 9:30 on Monday. Estimate the peak req/s and say whether one Postgres (1,500 aggregate queries/s) survives with and without a 90% cache hit ratio.",
      hint1: "Assume a big share of the day's traffic lands in that half hour.", hint2: "Try: 40% of 320k in 1,800 s. Then the DB sees all of it (no cache) or 10% (cache).",
      solution: "0.4 × 320,000 ÷ 1,800 ≈ 71 req/s peak. Without cache the DB sees ~71 queries/s: fine. With cache, ~7/s. The DB survives either way; the cache is about latency here, not capacity.",
      why: "Peak to average ratios of 10× to 20× are common for office-hours tools. Always size for the peak and say the ratio out loud." },
    { level: "Interview", task: "Design brief: 'A public dashboard of live election results, 5 million viewers on the night, refreshing every 30 seconds.' Give req/s, the bottleneck, and your first two design moves.",
      hint1: "5M viewers ÷ 30 s refresh.", hint2: "Can the answer be the same for everyone? What does that let you do?",
      solution: "5,000,000 ÷ 30 ≈ 167,000 req/s. Postgres at 1,500/s fails 100×. But every viewer sees the same numbers, so compute once every few seconds and serve the result from a CDN with a 5 to 10 s TTL. The origin then sees a few requests per second per edge location.",
      why: "Same answer for everyone is the strongest caching signal there is. Spotting it turns an impossible load into a trivial one." },
    { level: "Debug", task: "After a deploy, the revenue tile's p50 stays at 30 ms but p99 jumps from 250 ms to 3 s. Redis hit ratio fell from 90% to 60%. What most likely broke, and how would you confirm it?",
      hint1: "Which requests are slow: hits or misses?", hint2: "What would make the same request miss the cache when it used to hit?",
      solution: "Misses are slow (they hit the DB), and there are four times more of them. Likely the deploy changed the cache key (for example, added a timestamp or user id), so keys no longer match. Confirm by comparing GET keys in logs before and after, and checking Redis keyspace growth.",
      why: "p50 healthy with p99 broken usually means a subset of requests takes a slow path. Find what changed the share of requests on that path." },
    { level: "Medium", task: "Storage brief: the BI tool logs every tile request for an audit trail, about 400 bytes per log line, 320,000 requests a day. How much storage per year, and per year with 3 replicas?",
      hint1: "Bytes per day = requests × bytes per line.", hint2: "Then × 365, and round: 1 GB ≈ 10^9 bytes.",
      solution: "320,000 × 400 B = 128 MB a day. × 365 ≈ 47 GB a year. With 3 copies ≈ 140 GB. Small: one database or a cheap object store handles it for years.",
      why: "Storage maths decides early whether you need sharding or a data lake. Here you do not, and saying so with numbers is the senior move." },
    { level: "Interview", task: "AI brief: the product team wants an 'Explain this tile' button that sends the tile's data to an LLM. 2,000 analysts, about 30 clicks each a day, 70% of clicks in the 2 morning hours. The provider gives you 20 calls a second and each answer takes about 2.5 s. Will it fit? What do you build first?",
      hint1: "Clicks per day, then the share in the 7,200-second peak window.", hint2: "Little's law: calls in flight = rate × time each takes. And how many of these clicks ask the exact same question?",
      solution: "2,000 × 30 = 60,000 a day. Peak: 0.7 × 60,000 ÷ 7,200 ≈ 5.8 calls/s, under the 20/s quota. In flight ≈ 5.8 × 2.5 ≈ 15 open calls, so the API servers must not block a thread per call. First moves: cache answers by tile and data version (many analysts open the same tiles), stream the text, and set a timeout with a fallback (the chart still loads). Then add a gateway for per-team quotas and cost tracking.",
      why: "LLM features fail on rate limits and cost long before they fail on CPU. The same napkin maths applies; the units are calls, tokens and seconds." }
  ];

  M.mistakes = [
    { m: "Designing before estimating.", fix: "Spend the first 3 minutes on users, req/s, read/write ratio and data size. The numbers pick the architecture." },
    { m: "Quoting the average latency.", fix: "Report p50 and p99. A page with 8 tiles hits a p99 request on about 8% of loads (1 − 0.99⁸)." },
    { m: "Treating latency and throughput as the same thing.", fix: "More servers raise throughput. They do not make one request faster. Caching and shorter paths do." },
    { m: "Running stages at 90%+ utilisation to 'save money'.", fix: "Queueing makes latency explode near full load. Plan for ~60 to 70% at peak." },
    { m: "Ignoring network round trips.", fix: "Count them. Handshakes and chatty APIs often cost more than the server work." },
    { m: "Long default timeouts.", fix: "A 30 s timeout on a dead dependency freezes every thread. Set timeouts per call, close to normal p99 × 2 to 3." },
    { m: "Treating an LLM call like a database call.", fix: "It takes seconds, costs per token and has a provider quota. Stream, cache, time out with a fallback, and track cost per feature." }
  ];

  M.daily = [
    { p: "A stakeholder says the dashboard is slow, but your API's own latency graph looks fine.", fix: "Your graph measures server time. Ask for a DevTools waterfall or real-user timings: the gap is network, often handshakes, too many calls per page, or a far-away office." },
    { p: "Monday 9:00 the database CPU hits 95% and every tile slows down.", fix: "Peak is 10 to 20× average for office tools. Check the cache hit ratio first (did keys change or expire together at 9:00?), then pre-aggregate the heaviest tiles or add a read replica." },
    { p: "A tile sometimes spins for 30 seconds and then fails.", fix: "A timeout is set too long on some dependency. Set per-call timeouts close to 2 to 3 × normal p99, and return a clear error or the last cached value." }
  ];

  M.interview = [
    { q: "What is the difference between latency and throughput?",
      a: "Latency is how long one request takes, measured per request and reported as percentiles. Throughput is how many requests the system completes per second. They are linked by Little's law: in-flight requests equal throughput times latency. Adding servers raises throughput; it does not cut a single request's latency.",
      followUp: "If latency doubles and you keep the same number of workers, what happens to throughput? (It halves.)" },
    { q: "How would you estimate the QPS for a new feature?",
      a: "Daily active users times actions per user per day gives requests per day. Divide by about 100,000 seconds for the average, then multiply by a peak factor, usually 2× to 10×, more for spiky events. I'd state each assumption so we can correct it.",
      followUp: "What is the read to write ratio, and why does it matter? (It decides whether caching or write scaling is the main problem.)" },
    { q: "Why do we care about p99 and not the average?",
      a: "Averages hide the slow tail, and the tail is what users feel. A page that fans out to 10 calls will hit a p99 request about 10% of the time. So p99 of the backend becomes close to p90 of the page.",
      followUp: "How would you cut tail latency? (Timeouts, hedged requests, removing slow outliers, caching.)",
      trap: "Trap: saying 'p99 means 99% of users are happy'. It is per request, not per user, and a heavy user makes many requests." },
    { q: "A dashboard is slow. Where do you start?",
      a: "Split client-seen time into network and server time, using Server-Timing headers or traces. If network dominates, cut round trips or move closer. If server dominates, find the slow span, usually a DB query, and look at its plan, then caching or pre-aggregation.",
      followUp: "The DB query is fast in isolation but slow in production. Why? (Contention, cold cache, lock waits, or the DB is near saturation and queueing.)" },
    { q: "What happens to latency as a server approaches 100% CPU?",
      a: "It does not rise linearly; it climbs sharply, because requests start waiting in a queue. A simple model is base latency divided by one minus utilisation, so at 90% busy you are around 10× base. That's why I plan peak load at roughly 60 to 70%.",
      followUp: "How would you detect this before users do? (Track utilisation and queue depth, alert on p99 rising.)",
      trap: "Trap: '50% CPU means we can double traffic.' Not if latency targets matter; queueing kicks in before 100%." },
    { q: "Walk me through how you would structure a 45-minute system design round.",
      a: "Five steps. First, requirements: what it must do, and the non-functional targets, such as p99 under 300 ms, 99.9% available, a million daily users. Second, capacity: requests per second at peak, read to write ratio, storage per year. Third, a high-level architecture and the main data flow. Fourth, the API and the data model. Fifth, scale and trade-offs: name the bottleneck, what breaks at 10×, and what I would change. I keep about 5 minutes each for the first two and spend most of the time on three to five.",
      followUp: "The interviewer skips requirements and says 'just design it'. What do you do? (Ask two quick questions anyway: scale and the one most important feature. State assumptions out loud.)",
      trap: "Trap: jumping to microservices, Kafka and Kubernetes before any number is on the board." }
  ];

  M.spoken60 = "Before I draw anything, let me size it. Say 2,000 analysts, 20 views a day, 8 tiles each: about 320,000 requests a day, roughly 4 per second on average and maybe 70 at the Monday morning peak. Reads dominate, writes are near zero. A request goes browser, DNS, load balancer, a stateless API tier, Redis, then Postgres on a miss. On a cold load about half the 200 milliseconds is network setup and half is one aggregate query. So I'd reuse connections, cache aggregates with a TTL the business agrees to, and pre-aggregate daily totals if queries grow. The bottleneck today is the database at about 1,500 queries a second; with a 90% hit ratio that is far above our peak. If traffic grew 100×, I'd add read replicas and an edge cache before anything else.";
})();
