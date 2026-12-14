/* ===== Module 1: compare tab, lab, quiz (part G). Lab outputs are real runs of lab1/export_lab.py ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.compare = {
    bars: [
      { title: "What the analyst waits for",
        sub: "E.G. timings from the scene, log scale. Each gridline is 10× the one before.",
        series: [["Time", "var(--c-req)"]],
        groups: [
          { label: "Sync design · first response", values: [30000], notes: ["504 Gateway Timeout, and no file at all"] },
          { label: "Async design · first response", values: [98], notes: ["202 Accepted with a status URL"] },
          { label: "Async design · PDF in hand", values: [43000], notes: ["email with a signed link"] },
          { label: "Target · acknowledge (p95)", values: [1000] },
          { label: "Target · file (p95)", values: [120000] }
        ],
        note: "The async design answers 300× sooner than the sync one gives up, and still delivers the file well inside its 2-minute target. The sync design never delivers." },
      { title: "Lab 1, measured: dashboards while 8 exports run",
        sub: "Real output of export_lab.py (Python 3.13, 4 API threads, render scaled down to 2 s, timeout 1.5 s). Log scale.",
        series: [["Dashboard request p50", "var(--c-resp)"]],
        groups: [
          { label: "Sync: exports run on the API threads", values: [4150], notes: ["8 of 8 exports timed out too"] },
          { label: "Sync with the timeout raised to 5 s", values: [4150], notes: ["0 exports time out, dashboards just as slow"] },
          { label: "Async: API only enqueues (202 in 2 ms)", values: [150], notes: ["all 8 PDFs ready after 8.0 s with 2 workers"] }
        ],
        note: "Raising the timeout fixes the export error and nothing else: the API threads are still held, so every other user waits. Moving the work off the request path fixes both." }
    ],
    grid: {
      title: "Which connector is good at what",
      sub: "Strong = a natural fit · Mixed = possible with care · Weak = works against you.",
      lab: { Y: "Strong", S: "Mixed", P: "Weak" },
      layers: ["Immediate answer to the caller", "Caller survives the callee being down", "Absorbs bursts of load", "Add a new consumer without touching the producer", "Easy to trace and debug", "Loose coupling to the other side's schema", "Simple to build and run"],
      cols: ["Sync HTTP / gRPC", "Queue (one consumer)", "Pub/sub topic (many)", "Shared database", "File drop / batch"],
      cells: [
        ["Y", "P", "P", "Y", "P"],
        ["P", "Y", "Y", "S", "Y"],
        ["P", "Y", "Y", "P", "Y"],
        ["P", "S", "Y", "S", "S"],
        ["Y", "S", "S", "P", "S"],
        ["S", "Y", "Y", "P", "S"],
        ["Y", "S", "S", "Y", "Y"]
      ],
      note: "No connector wins everywhere. A shared database looks strong on 'immediate' and 'simple' and is the weakest on coupling, which is why it fails late. Pub/sub is how ExportCompleted reaches Billing without Reports knowing Billing exists."
    },
    tables: [
      { title: "The three designs in this module",
        head: ["", "Render in request", "Async + queue (healthy)", "Async, but Billing reads tables"],
        rows: [
          ["First response", "504 after 30 s", "202 in ≈ 98 ms", "202 in ≈ 98 ms"],
          ["File delivered", "never", "≈ 43 s", "≈ 43 s"],
          ["Dashboards at peak", "slow for every tenant", "unaffected", "unaffected"],
          ["Blast radius of a failure", "whole API", "exports only (queue waits)", "billing, silently, weeks later"],
          ["Moving parts", "fewest", "+ queue, + worker", "+ queue, + worker"],
          ["Who notices first", "every user", "on-call, via queue-age alert", "Finance, at invoice time"]
        ] },
      { title: "Quality attribute → common tactics",
        head: ["Quality", "Tactics", "Seen in this module"],
        rows: [
          ["Availability", "redundancy, isolate slow parts behind queues, retries with backoff, dead-letter queues", "8 workers, DLQ, email retries"],
          ["Performance", "move work off the request path, pick the right store, precompute", "202 + worker, warehouse for scans"],
          ["Security", "one auth module, tenant from the token, least privilege, short-lived links", "Auth module, signed link 24 h"],
          ["Modifiability", "modules with public interfaces, private data, events", "Reports owns exports, ExportCompleted"],
          ["Observability", "trace ids across sync and async, SLOs from scenarios", "trace 4bf92f…, queue-age alert"],
          ["Cost", "store per access pattern, lifecycle rules, scale on demand", "S3 30-day expiry, autoscaled workers"]
        ] },
      { title: "ADR template (MADR-style, shortened)",
        head: ["Section", "What to write", "ADR-007 example"],
        rows: [
          ["Title + status", "short decision, Proposed / Accepted / Superseded", "Generate exports asynchronously · Accepted"],
          ["Context", "forces: qualities, constraints, numbers", "render ≈ 40 s, timeout 30 s, peak 20/min"],
          ["Decision", "what we will do, in one paragraph", "202 + queue + render worker"],
          ["Options rejected", "each with the reason", "raise timeout; faster render only"],
          ["Consequences", "good and bad, including new work", "isolation, scaling; + 2 parts, idempotency, status UX"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Feel sync vs async, then write your first ADR",
    time: "about 25 minutes · free · needs Python 3.8 or newer (no extra packages)",
    intro: "Part A runs the scene's two designs as a small simulation: 4 API threads, 8 exports and 20 dashboard requests, with the render scaled down to 2 s and the timeout to 1.5 s. Part B replays the worker crash. Part C is the real architecture work: a quality scenario and an ADR for something in your own job. My outputs below are real runs on Python 3.13.",
    steps: [
      { t: "A1 · Make a folder and check Python", body: "Any Python 3.8 or newer works.",
        code: "mkdir arch-lab\ncd arch-lab\npython --version        # Mac/Linux:  python3 --version",
        out: "Python 3.12.x   (any 3.8+ is fine)",
        fix: "'python' opens the Microsoft Store or is not recognized: use  py --version  and run the scripts with  py  instead.\n'mkdir: already exists': just run  cd arch-lab ." },
      { t: "A2 · Save the simulation", body: "Save this as export_lab.py in arch-lab. sync_run() renders on the API threads; async_run() only enqueues on the API threads and lets 2 worker threads render.",
        code: "import sys, time, queue, threading\nfrom concurrent.futures import ThreadPoolExecutor\n\nRENDER = 2.0      # seconds to render one PDF (stands in for 40 s)\nTIMEOUT = 1.5     # gateway timeout (stands in for 30 s)\nEXPORTS, DASH = 8, 20\nCRASH = \"crash\" in sys.argv\n\ndef p50(xs): return sorted(xs)[len(xs) // 2]\n\ndef sync_run():\n    pool, t0 = ThreadPoolExecutor(4), time.perf_counter()   # 4 API threads\n    def export(): time.sleep(RENDER); return time.perf_counter() - t0\n    def dash(): time.sleep(0.05); return time.perf_counter() - t0\n    ex = [pool.submit(export) for _ in range(EXPORTS)]\n    db = [pool.submit(dash) for _ in range(DASH)]\n    ex_t = [f.result() for f in ex]; db_t = [f.result() for f in db]\n    pool.shutdown()\n    late = sum(t > TIMEOUT for t in ex_t)\n    print(f\"SYNC   exports timed out: {late} of {EXPORTS} · dashboard p50 {p50(db_t):.2f} s\")\n\ndef async_run():\n    jobs, done, tries = queue.Queue(), set(), {}\n    pool, t0 = ThreadPoolExecutor(4), time.perf_counter()\n    def export(i): jobs.put(i); return time.perf_counter() - t0   # 202 Accepted\n    def dash(): time.sleep(0.05); return time.perf_counter() - t0\n    def worker():\n        while True:\n            i = jobs.get()\n            if i is None: break\n            tries[i] = tries.get(i, 0) + 1\n            if i in done:\n                print(f\"  export {i} redelivered, PDF already stored -> skipped (idempotent)\")\n                continue\n            time.sleep(RENDER); done.add(i)            # render + upload PDF\n            if CRASH and i == 3 and tries[i] == 1:\n                print(\"  worker crashed after upload, before ack -> message goes back to the queue\")\n                jobs.put(i)\n    ws = [threading.Thread(target=worker) for _ in range(2)]   # 2 render workers\n    for w in ws: w.start()\n    ex = [pool.submit(export, i) for i in range(EXPORTS)]\n    db = [pool.submit(dash) for _ in range(DASH)]\n    ex_t = [f.result() for f in ex]; db_t = [f.result() for f in db]\n    while len(done) < EXPORTS: time.sleep(0.05)\n    for w in ws: jobs.put(None)\n    for w in ws: w.join()\n    pool.shutdown()\n    print(f\"ASYNC  202 returned in max {max(ex_t)*1000:.0f} ms · dashboard p50 {p50(db_t):.2f} s\"\n          f\" · all {len(done)} PDFs ready after {time.perf_counter() - t0:.1f} s\"\n          f\" · tries for export 3: {tries[3]}\")\n\nsync_run()\nasync_run()\n",
        out: "(no output, it is just saved)",
        fix: "Notepad saved it as export_lab.py.txt: in Save As choose 'All files'.\nKeep the indentation exactly (4 spaces) when you paste." },
      { t: "A3 · Run it", body: "It takes about 12 seconds. Read the two lines side by side.",
        code: "python export_lab.py     # Mac/Linux:  python3 export_lab.py",
        out: "SYNC   exports timed out: 8 of 8 · dashboard p50 4.15 s\nASYNC  202 returned in max 2 ms · dashboard p50 0.15 s · all 8 PDFs ready after 8.0 s · tries for export 3: 1",
        fix: "Your numbers differ by a few hundredths: expected, they are timings.\nThink: why is the dashboard p50 about 4 s in SYNC when each dashboard request only needs 0.05 s? (They wait behind exports for a free API thread.)" },
      { t: "A4 · Predict, then try the two 'quick fixes'", body: "Write down your prediction first. (1) Change TIMEOUT = 1.5 to TIMEOUT = 5.0 and run. (2) Put it back, then change range(2) to range(4) in the worker line and run.",
        code: "TIMEOUT = 5.0                                              # experiment 1\nws = [threading.Thread(target=worker) for _ in range(4)]   # experiment 2",
        out: "1) SYNC   exports timed out: 0 of 8 · dashboard p50 4.15 s\n2) ASYNC  … · dashboard p50 0.15 s · all 8 PDFs ready after 4.0 s",
        fix: "Experiment 1 is the 'raise the timeout' option from ADR-007: errors vanish, dashboards stay 28× slower. That is why it was rejected.\nExperiment 2 is 'autoscale workers': PDFs twice as fast, the API untouched. Scaling the part that does the work is only possible because it is a separate component." },
      { t: "B1 · Crash a worker after it stored the file", body: "The crash flag makes the worker die on export 3 after uploading its PDF but before acknowledging the message, like pod 5 in the step-10 predict.",
        code: "python export_lab.py crash",
        out: "SYNC   exports timed out: 8 of 8 · dashboard p50 4.15 s\n  worker crashed after upload, before ack -> message goes back to the queue\n  export 3 redelivered, PDF already stored -> skipped (idempotent)\nASYNC  202 returned in max 2 ms · dashboard p50 0.15 s · all 8 PDFs ready after 8.0 s · tries for export 3: 2",
        fix: "Think: delete the 'if i in done' check and run again. Export 3 renders twice. In production that is a second email and maybe a double charge: why consumers must be idempotent." },
      { t: "C1 · Write a quality scenario from your own work", body: "Pick one real thing you build or use: a dashboard refresh, a pipeline, an API, a report. Fill in the six parts with numbers.",
        code: "QUALITY SCENARIO · [name]\nSource       [who or what triggers it]\nStimulus     [what happens, with size]\nEnvironment  [normal day / peak / failure]\nArtifact     [which part of the system]\nResponse     [what the system does]\nMeasure      [numbers: p95, % of days, minutes]",
        out: "E.G. Source: nightly sales load · Stimulus: source file 2 h late · Environment: weekday · Artifact: sales mart + dashboard · Response: keep yesterday's data, banner 'as of', alert on-call · Measure: never partial; fresh by 08:00 on 99% of days",
        fix: "Stuck on a number? Ask: what would make a user complain? That threshold is your measure." },
      { t: "C2 · Write ADR-001 for one decision behind it", body: "One page. Pick a decision that already exists (why that refresh schedule, why import vs DirectQuery, why that warehouse) or one you face now.",
        code: "# ADR-001: [short decision]\nStatus: Proposed | Accepted   Date: [yyyy-mm-dd]\n\n## Context\n[the forces: quality scenario from C1, constraints, numbers]\n\n## Decision\n[what we will do]\n\n## Options rejected\n- [option]: [why not]\n- [option]: [why not]\n\n## Consequences\n+ [what gets better]\n- [what it costs, new work it creates]",
        out: "(your ADR, about 15 to 25 lines)",
        fix: "If 'Options rejected' is empty, it is not yet a decision, it is a description. Find at least one real alternative." }
    ],
    done: "Send me in chat: your two A3 lines, what happened to the dashboard number in A4 experiment 1, and your C1 scenario plus C2 ADR. I will review the ADR like an architecture reviewer would. That ADR is Mini-project 1."
  };

  M.quiz = { pass: 4, items: [
    { q: "Which of these is an architecture decision rather than an implementation detail?",
      options: ["Which date-formatting library the PDF uses", "Whether exports run inside the request or behind a queue and worker", "The colour of the export button"], answer: 1,
      explain: "It changes the components, the connectors and the failure behaviour, and it is expensive to reverse. The others can change in an afternoon without touching the structure." },
    { q: "A render takes 40 s; the shared gateway timeout is 30 s. What is the best response?",
      options: ["Raise the timeout to 60 s", "Return 202 with a status URL and render in a separately scaled worker", "Tell users to export smaller reports"], answer: 1,
      explain: "Raising the timeout holds API threads, slows every user at peak, breaks a platform constraint and fails again for the next bigger report. Async changes the shape." },
    { q: "A queue redelivers export 8841 after a worker crash. What makes this safe?",
      options: ["Queues deliver exactly once", "An idempotent worker: check status by export id, write the file under a fixed key, ack only after the work is durable", "Retrying from the API"], answer: 1,
      explain: "Most queues are at-least-once. Safety comes from the consumer's design, not from the queue." },
    { q: "Billing needs to charge for completed exports. Which design keeps the modules independent?",
      options: ["Billing reads reports.exports WHERE status = 'DONE'", "Billing subscribes to ExportCompleted, or calls Reports' public interface", "Reports writes directly into Billing's invoice table"], answer: 1,
      explain: "Contracts (events, interfaces) can be versioned and tested. Tables are private details; reading or writing them across modules is hidden coupling." },
    { q: "Which is a well-formed quality-attribute scenario?",
      options: ["The export must be fast and scalable", "At month-end peak, when an analyst requests a 2 B-row export, the system acknowledges within 1 s p95 and delivers the file within 2 min p95", "Use Kafka for exports"], answer: 1,
      explain: "It has a source, stimulus, environment, response and a measurable response measure. The first has no numbers; the third is a solution, not a requirement." }
  ] };
})();
