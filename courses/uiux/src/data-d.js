/* ===== Module 1 steps 8-15 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 8, from: "control", to: "app", type: "write", ms: 20, info: "App state: region = north · URL becomes …/pulse?region=north&week=2026-W47 · history entry added",
    caption: "Behind the screen, the app records the new filter and writes it into the page address, so the view can be shared, bookmarked or undone with the browser's back button.",
    why: "UX is not only pixels. Putting the state in the URL means the manager can paste this exact view into the sales-call chat, and Back does what people expect.",
    deep: "Design decisions live in the front-end architecture too. A filter that is only in memory disappears on refresh, cannot be shared and breaks the Back button, which violates users' expectations from every other website (Jakob's law again). Writing filter state to the URL (a query string or a saved-view id) makes views shareable and reproducible, which for data tools matters a lot: 'look at this' only works if the other person sees the same thing. It also gives analytics a clean event to count, which you will use in Module 10 to measure how often people use each filter.",
    say: "Filter state goes in the URL so views are shareable and the Back button works, because users expect both from every other site.",
    tip: "State in the URL: shareable, undoable.",
    decode: {
      parts: [{ name: "State", share: 50, fields: [
        f("Before", "{ region: 'all', week: '2026-W47' }", "What the page was showing.", true),
        f("After", "{ region: 'north', week: '2026-W47' }", "Exactly one thing changed. Small, predictable state changes are easy to explain and undo.", true)
      ] }, { name: "URL and history", share: 50, fields: [
        f("Address", "/pulse?region=north&week=2026-W47", "Paste it anywhere and the other person sees the same view.", true),
        f("History", "pushState, one entry per filter change", "Back returns to All regions, as users expect.")
      ] }],
      raw: "history.pushState({ region: 'north' }, '', '/pulse?region=north&week=2026-W47')\nanalytics.track('filter_set', { control: 'region', value: 'north', tiles_affected: 7 })"
    }
  });

  S.push({
    n: 9, from: "app", to: "feedback", type: "resp", ms: 30, info: "7 affected tiles switch to skeletons · unaffected tiles stay · small note 'Updating for North…' under the filter bar",
    caption: "The tiles that will change are replaced by grey placeholder shapes, and a short note says the dashboard is updating for North. Tiles that do not depend on region stay as they are.",
    why: "The data will take about 1.8 seconds, past the 1-second limit. In-place loading shows exactly which numbers are about to change, so nobody reads an old number as the new answer.",
    deep: "Choosing the loading pattern is a design decision with real consequences on data products. A full-page spinner blocks everything and hides what is changing. No indicator at all leaves old numbers on screen that look current: the worst case for a decision tool. Skeleton screens (grey shapes the size of the coming content) in only the affected tiles keep the layout stable, show what is loading and set expectations. Between about 1 and 10 seconds an indeterminate indicator is fine; beyond about 10 seconds, show real progress and let users keep working. Avoid layout shift when the data lands: reserve the space in advance so nothing jumps under the user's pointer.",
    say: "Past one second I show in-place loading only where data will change, so stale numbers are never mistaken for fresh ones.",
    tip: "Loading state: show what is changing.",
    predict: { question: "The North data will take about 1.8 seconds to arrive. What should the dashboard show meanwhile?",
      options: ["Nothing: 1.8 s is fast, and a flash of loading would look worse", "A loading state inside the tiles that will change, with the old numbers removed or clearly dimmed", "A full-page spinner that blocks the whole dashboard until everything is ready"], answer: 1,
      explain: "1.8 s is past the 1-second limit, so users notice the wait and start doubting. Worse, without a loading state the old All-regions numbers stay on screen looking like the North answer. In-place skeletons show exactly what is changing and keep everything else usable. A full-page spinner hides the parts that are not changing and makes the wait feel longer. Replay 'No loading feedback' to see what happens otherwise." },
    decode: {
      parts: [{ name: "What changes", share: 55, fields: [
        f("Affected tiles", "7 of 12 → skeletons", "Only the tiles that depend on region. The rest stay readable.", true),
        f("Old numbers", "Removed while loading", "The most important rule for data UIs: never leave a stale number looking current."),
        f("Note", "Updating for North…", "Words say what is happening and for which filter.")
      ] }, { name: "Why this pattern", share: 45, fields: [
        f("Expected wait", "≈ 1.8 s (p50); 2.5 s or more at p95", "Between 1 and 10 s: an in-place indicator is enough.", true),
        f("Layout", "Skeletons the same size as the tiles", "No jump when data lands, so no misclicks.")
      ] }],
      raw: "<section class=\"tile\" aria-busy=\"true\">\n  <div class=\"skeleton skeleton-number\"></div>\n  <div class=\"skeleton skeleton-chart\"></div>\n</section>\n<p role=\"status\" class=\"note\">Updating for North…</p>   <- announced to screen readers"
    }
  });

  S.push({
    n: 10, from: "app", to: "api", type: "write", ms: 400, info: "GET /v1/metrics?region=north&week=2026-W47&tiles=7 · one batched request, not seven",
    caption: "The app asks the metrics service for the seven numbers and charts that depend on region, in one request.",
    why: "Speed is a UX feature. One batched request instead of seven separate ones cuts the wait, and the wait is what the user experiences.",
    deep: "Perceived performance is part of the design brief, so UX people should know roughly where the time goes. Here the network and API add about 400 ms and the warehouse query adds about 1.4 s. Design levers: batch requests, cache the most common views (All regions, each region for this week), prefetch likely next views (the region a user usually picks), and return the headline KPI first so the most important tile fills earliest. A useful habit is to agree a performance budget with engineers, for example 'filter results in under 1 s for p50 and 3 s for p95', and treat breaking it as a UX bug.",
    say: "Perceived speed is a UX requirement, so I agree a performance budget with engineering and design the loading order around what users need first.",
    tip: "Speed is part of the design.",
    decode: {
      parts: [{ name: "Request", share: 60, fields: [
        f("Endpoint", "GET /v1/metrics", "One endpoint returns every tile's numbers, so there is one wait, not seven.", true),
        f("Filters", "region=north · week=2026-W47", "The same state the URL holds, so the screen and the data always agree.", true),
        f("Tiles", "7", "Only what changed. Unaffected tiles are not refetched.", true)
      ] }, { name: "Budget", share: 40, fields: [
        f("Network + API", "≈ 400 ms", "Plausible for a cloud API from an office network.", true),
        f("Agreed budget", "p50 < 1 s · p95 < 3 s", "A design target written down with engineers. Today the p50 misses it, so loading states matter.", true)
      ] }],
      raw: "GET /v1/metrics?region=north&week=2026-W47&tiles=kpi,trend,top,margin,orders,aov,returns HTTP/2\nHost: api.revenuepulse.example\nAccept: application/json\n(E.G. request; the UX point is one request, filtered, for the changed tiles only)"
    }
  });

  S.push({
    n: 11, from: "api", to: "wh", type: "write", ms: 1400, info: "Warehouse query on fact_sales for North, week 47 · 1.4 s · not cached because North was not pre-computed",
    caption: "The metrics service asks the warehouse to add up this week's North sales by channel. This is the slow part: about 1.4 seconds.",
    why: "The user cannot see this step, but they feel it. Knowing it is the bottleneck tells you whether to fix the wait (cache, pre-compute) or design for it (loading states), and usually both.",
    deep: "For Suman's world this step is familiar: a query over a fact table grouped by channel and day, with a region filter. Pre-aggregating common slices (each region by week) in a summary table or a cached semantic-model query would make it near-instant. The UX lesson is that designers and data engineers share the latency problem. A dashboard that is usually 300 ms but sometimes 8 s needs the loading design for the 8 s case, because that is when people make mistakes. p95 and p99, not the average, decide whether the experience feels reliable.",
    say: "I look at p95 latency, not the average, because the slow cases are where users click twice or misread stale data.",
    tip: "Users feel p95, not the average.",
    decode: {
      parts: [{ name: "Query", share: 60, fields: [
        f("Table", "fact_sales (≈ 40M rows)", "The sales fact table, filtered to one region and one week.", true),
        f("Grouping", "channel, day", "Exactly the breakdown the trend chart needs.", true),
        f("Time", "1.4 s", "Most of the 1.8 s total wait.", true)
      ] }, { name: "Design levers", share: 40, fields: [
        f("Pre-compute", "region × week summary table", "Turns the common filter into a lookup.", true),
        f("Design for slow", "Skeletons and a status note (step 9)", "Covers the slow cases you cannot remove.")
      ] }],
      raw: "SELECT channel, sale_date, SUM(net_revenue) AS revenue\nFROM fact_sales\nWHERE region = 'North' AND iso_week = '2026-W47'\nGROUP BY channel, sale_date;\n-- 1.4 s (E.G.), 2 channels × 7 days = 14 rows back"
    }
  });

  S.push({
    n: 12, from: "feedback", to: "chart", type: "resp", ms: 300, info: "Data arrives at t+14.3 s · skeletons replaced, no layout shift · KPI now 'North £318k ▼ 12%' · changed tiles flash softly once",
    caption: "The numbers arrive. Each skeleton is replaced by its real tile in the same spot, the North figures appear, and the tiles that changed glow briefly so the eye notices them.",
    why: "The update itself is feedback: it should be obvious that the dashboard now shows North, and which numbers changed, without the user hunting for it.",
    deep: "Good result feedback answers three questions: did it work, what changed, and what am I looking at now. The filter chip already says 'Region: North'; the KPI tile's title now says 'North revenue' rather than just 'Revenue', so a screenshot is never ambiguous. A short, subtle highlight on changed tiles uses motion as a signal (people notice change in peripheral vision), but it must be brief and respect the reduced-motion setting. No layout shift: the chart stays where the user expects it.",
    say: "The result must say what it shows in words, like 'North revenue', so the screen and any screenshot of it are never ambiguous.",
    tip: "Result feedback: what changed?",
    decode: {
      parts: [{ name: "The update", share: 60, fields: [
        f("KPI", "North revenue £318k ▼ 12% vs wk 46", "The title names the filter, not only the chip. Self-describing tiles survive screenshots.", true),
        f("Chart", "North · Retail vs Online, 13 weeks", "Now shows the breakdown the user will need next.", true),
        f("Highlight", "Soft glow on 7 tiles, 600 ms, once", "Draws the eye to what changed. Off when reduced motion is on.", true)
      ] }, { name: "Timing", share: 40, fields: [
        f("Click to result", "≈ 2 s", "Over the 1 s limit, but the loading state made the wait clear and safe.", true),
        f("Layout shift", "0", "Tiles do not move, so nothing jumps under the pointer.")
      ] }],
      raw: "{ \"region\": \"north\", \"week\": \"2026-W47\",\n  \"kpi\": { \"revenue\": 318200, \"vs_prev\": -0.12 },\n  \"trend\": { \"retail\": [..13 weeks..], \"online\": [..13 weeks..] },\n  \"annotations\": [{ \"date\": \"2026-11-18\", \"text\": \"Leeds store closed for refit, 18–24 Nov\" }] }"
    }
  });

  S.push({
    n: 13, from: "chart", to: "eye", type: "resp", ms: 6000, info: "Stage 6 · Interpret: Retail line drops 21%, Online up 2% · lines labelled directly, not by colour alone · annotation: Leeds store closed 18–24 Nov",
    caption: "The manager reads the chart. Two lines, each labelled at its end. Retail falls sharply this week; Online is slightly up. A small note on the chart says the Leeds store was closed for a refit.",
    why: "This is the gulf of evaluation: turning pixels into meaning. Direct labels, a clear comparison and a note that explains the dip let the user understand the result, not just see it.",
    deep: "Interpretation fails more quietly than execution: users rarely complain, they just draw the wrong conclusion. Design for it. Label lines directly at their ends rather than with a separate legend, so no one has to match colours. Use colour plus another cue (line style, label, marker), because colour alone fails for about 8% of men and 0.5% of women of Northern European descent with red-green colour vision deficiency, and in greyscale printouts. Show the comparison the user needs (this week against last, retail against online) rather than raw values. Annotations carry context that numbers cannot. In Module 8 you will cover chart choice in depth; here the point is that the chart is the system's answer to the user's question, so it should be readable in a few seconds.",
    say: "I design for interpretation, not just display: direct labels, colour plus a second cue, the comparison the user needs and an annotation for context.",
    tip: "Gulf of evaluation: what does it mean?",
    decode: {
      parts: [{ name: "Reading aids", share: 60, fields: [
        f("Direct labels", "'Retail ▼ 21%' and 'Online ▲ 2%' at the line ends", "No legend lookup. Works for colour-blind users and in print."),
        f("Second cue", "Retail solid, Online dashed", "Line style carries meaning as well as colour."),
        f("Annotation", "Leeds store closed for refit, 18–24 Nov", "Context the numbers cannot give. Often the actual answer.", true)
      ] }, { name: "The story", share: 40, fields: [
        f("Retail", "▼ 21% week on week", "The drop is almost entirely in stores.", true),
        f("Online", "▲ 2%", "Customers did not stop buying; one channel had a problem.", true)
      ] }],
      raw: "Chart spec (E.G.)\n  type: line · x: week (13) · y: revenue £k\n  series: retail (solid, label at end), online (dashed, label at end)\n  colour: two hues with contrast ≥ 3:1 against background\n  annotation: x=2026-11-18 \"Leeds store closed for refit, 18–24 Nov\""
    }
  });

  S.push({
    n: 14, from: "eye", to: "user", type: "hit", ms: 3000, info: "Stage 7 · Compare: 'North is down because Leeds was closed; online is fine' · goal met · time on task ≈ 24 s · 0 errors",
    caption: "The manager compares what they see with what they wanted to know. They have their answer, with a reason they can repeat on the 10:00 call. About 24 seconds, no wrong turns.",
    why: "The task is only a success if the user's goal is met and the answer is right. Speed without correctness is a failure, which is why UX measures both.",
    deep: "The seventh stage closes the loop: the user compares the interpreted result with the original goal and decides whether they are done, need another step (drill into Leeds) or need a different approach. For a decision tool, the key outcome is a correct, confident answer. The core usability metrics map straight onto this: effectiveness (task success: did they get the right answer?), efficiency (time on task, number of steps or errors) and satisfaction (how easy it felt, measured right after the task with the Single Ease Question). These come from ISO 9241-11's definition of usability.",
    say: "Usability means effectiveness, efficiency and satisfaction, so I measure right answers, time and errors, and perceived ease, not just whether people liked it.",
    tip: "Stage 7: goal met, answer right.",
    decode: {
      parts: [{ name: "Outcome", share: 50, fields: [
        f("Answer", "Retail North down 21% because Leeds was closed for a refit; online up 2%", "Correct, and explainable to someone else.", true),
        f("Confidence", "High", "Confidence only matters if the answer is right. Confident wrong answers are the worst outcome."),
        f("Next step", "Maybe drill into Leeds later", "A good design makes the natural next step easy to find.")
      ] }, { name: "Usability measures", share: 50, fields: [
        f("Effectiveness", "Task success: yes", "Right answer, unaided.", true),
        f("Efficiency", "≈ 24 s · 0 errors · 3 actions", "Time on task and errors, compared later across designs.", true),
        f("Satisfaction", "Single Ease Question: 6 of 7", "One question right after the task: overall, how easy was it?", true)
      ] }],
      raw: "Think-aloud: \"Oh, it's the Leeds refit. Online's fine.\n  Good, that's what I'll say on the call.\"\nanalytics: {\"event\":\"session_end\",\"filters_used\":[\"region\"],\"duration_ms\":24000}"
    }
  });

  S.push({
    n: 15, from: "research", to: "log", type: "write", ms: 0, at: 26000, info: "You log Task 1: success · 24 s · 0 errors · SEQ 6/7 · observations with severity · no opinions",
    caption: "You, the UX researcher, watched without helping. Now you write down what happened: success, time, errors, how easy it felt, and anything the user hesitated over, with how serious it is.",
    why: "UX decisions should rest on what people did, not on what anyone thinks. A consistent log lets you compare designs, convince stakeholders and fix the worst problems first.",
    deep: "Observation discipline: record behaviour (where they looked, what they clicked, what they said) separately from your interpretation, and rate each problem's severity. Nielsen's severity scale runs 0 (not a problem) to 4 (usability catastrophe), based on frequency, impact and persistence. Here there is only a minor issue: the participant hovered over the map tile for a moment, expecting it to filter by region (a false affordance worth noting, severity 1). A round of about five users per distinct user group finds most of the big problems in a task (Nielsen and Landauer 1993; this works for qualitative testing of one flow, not for measuring numbers precisely, and not for every kind of study). In Module 3 you will run full test rounds; Lab 1 is a first taste.",
    say: "I log behaviour, then interpretation, then severity on Nielsen's 0 to 4 scale, so fixes are ranked by evidence, not by who argues loudest.",
    tip: "Log what they did, then rate severity.",
    decode: {
      parts: [{ name: "Measures", share: 45, fields: [
        f("Task success", "Yes, unaided", "Binary or graded (success, with help, fail). Defined before the session.", true),
        f("Time on task", "24 s", "From reading the task to stating the answer.", true),
        f("Errors", "0", "Wrong clicks or wrong paths that the user had to recover from.", true),
        f("SEQ", "6 of 7", "Single Ease Question. Averages tend to sit around 5.5 across many studies (MeasuringU).", true)
      ] }, { name: "Observations", share: 55, fields: [
        f("Behaviour", "Hovered the map tile 1 s, expecting a click to filter", "What they did, described neutrally.", true),
        f("Interpretation", "The map looks clickable but is not (false affordance)", "Kept separate from behaviour, so others can disagree with your reading."),
        f("Severity", "1 · cosmetic", "Nielsen scale 0 to 4. Low because it caused no error and no delay.", true)
      ] }],
      raw: "# | Participant | Task | Success | Time | Errors | SEQ | Observation                               | Severity\n1 | P3          | T1   | Yes     | 24 s | 0      | 6   | Hovered map tile, expected region filter  | 1 cosmetic\n\nQuote: \"Oh, it's the Leeds refit.\""
    }
  });
})();
