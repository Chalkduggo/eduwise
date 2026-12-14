/* ===== Module 1 steps 1-7 (part C) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps, H = 3600000, D = 86400000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "sponsor", to: "fde", type: "req", at: 0, ms: 2 * H, info: "Kickoff: \"We need a late-shipments dashboard for all 12 depots by end of month.\"",
    caption: "The VP of Operations, who signed the contract, opens the kickoff with a clear request: a dashboard of late shipments. You write it down, and you do not start building it yet.",
    why: "A customer's ask is a proposed solution. It tells you where the pain is, not what to build. The FDE's first job is to find the decision behind it.",
    deep: "At kickoff, ask outcome questions before solution questions: What happens today when a shipment is late? Who could have prevented it, and when? What would be different in 90 days if this worked? How will you, the sponsor, report success to your boss? Also identify the cast: the sponsor (owns budget and the goal), the end users (planners), a champion (a respected planner who will try things early), and the gatekeepers (IT, security, data owners). Here the VP's real goal is SLA penalties: E.G. late deliveries at 11.2% cost about $1.8M a year.",
    say: "I treat the dashboard as a hypothesis. At kickoff I ask what decision it should change, who makes it, and what number the sponsor will use to call this a success.",
    tip: "The ask is a solution, not the problem.",
    decode: {
      parts: [{ name: "What was said", share: 40, fields: [
        f("Ask", "Late-shipments dashboard, 12 depots, end of month", "A solution the VP has pictured. Useful, but untested."),
        f("Pain behind it", "SLA penalties, angry key accounts", "The real driver. This is what the sponsor's boss asks about.", true)
      ] }, { name: "What you ask next", share: 60, fields: [
        f("Decision", "Who could have stopped a late load, and when?", "Dashboards help only if someone acts differently after looking."),
        f("Success", "Which number moves in 90 days?", "Get the sponsor to name it now, so value is agreed before you build."),
        f("People", "Sponsor · planners · champion · IT · data owner", "Name each one. Missing a gatekeeper costs weeks later.", true),
        f("Baseline", "Late % 11.2 · penalties ≈ $1.8M/yr", "Without a 'before' number you cannot prove an 'after'.", true)
      ] }],
      raw: "KICKOFF NOTES · Northwind Freight · day 0 (E.G.)\nAttendees: VP Operations (sponsor), Head of Planning, IT manager, you (FDE), account exec\nAsk (verbatim): \"late-shipments dashboard, all 12 depots, end of month\"\nPain: SLA penalties ~ $1.8M/yr, two key accounts threatening to leave\nOpen questions:\n  - who decides carrier per load, and at what time?\n  - what does a planner look at today?\n  - success number the VP will report in Q1?\nNext: shadow planners (Leeds, Bristol) day 1-3 · access request filed today"
    }
  });

  S.push({
    n: 2, from: "fde", to: "it", type: "req", ms: 1 * H, info: "Access request filed on day 0: read-only TMS replica, carrier API keys, SSO group, data residency",
    caption: "Before leaving the kickoff room you file the access request with IT and security. You do not know yet exactly what you will build, but you know which systems hold the data.",
    why: "Access and security review are usually the slowest step in a deployment. Started on day 0 they run in parallel with discovery; started after discovery they eat the pilot.",
    deep: "A good access request is specific and least-privilege, which makes it easy to approve: read-only, a replica rather than the production primary, named tables, a service account rather than your personal login, the network path (private link or VPN into the customer's cloud), SSO for end users through their identity provider (Okta or Microsoft Entra ID), where data will be stored (the platform runs in the customer's own cloud tenant and region), and retention. Attach the vendor's security pack (for example a SOC 2 report and the data-flow diagram) so the reviewer does not have to ask.",
    say: "I file the access request on day 0, scoped to read-only on a replica, so the security review runs in parallel with discovery instead of blocking the build.",
    tip: "Day 0: start the slowest thing.",
    decode: {
      parts: [{ name: "What you ask for", share: 55, fields: [
        f("System", "TMS Postgres read replica", "Read-only replica: no risk of slowing or changing the system planners rely on.", true),
        f("Scope", "tables loads, carriers, depots, stops", "Named tables, not 'the database'. Least privilege gets approved faster.", true),
        f("Identity", "svc_platform_ro + SSO group dispatch-pilot", "A service account for pipelines, SSO for people. Never your personal login in a pipeline.", true)
      ] }, { name: "What security will ask", share: 45, fields: [
        f("Network", "private link into customer VPC", "How bytes travel. Usually decided by their cloud team.", true),
        f("Residency", "UK region, customer cloud tenant", "Where data lives. Often a hard requirement in regulated companies.", true),
        f("Evidence", "SOC 2 report, data-flow diagram", "Send it up front; the review moves at the speed of their questions.")
      ] }],
      raw: "TICKET IT-4471 · Access request · Platform pilot (E.G.)\nRequester: <FDE> on behalf of VP Operations\nSystems:   TMS (Postgres 15) read replica: SELECT on loads, carriers, depots, stops\n           Carrier ETA APIs (2): read keys, stored in customer key vault\nIdentity:  service account svc_platform_ro (no interactive login)\n           SSO group 'dispatch-pilot' (10 planners, 2 depots)\nNetwork:   private endpoint from platform tenant to replica subnet\nData:      stays in customer cloud tenant, UK South; 13-month retention\nAttached:  SOC 2 Type II report, data-flow diagram, DPA\nNeeded by: day 10"
    }
  });

  S.push({
    n: 3, from: "fde", to: "planner", type: "req", at: 1 * D, ms: 3 * D, info: "Shadow 3 planners at 6 AM in Leeds and Bristol: watch the morning dispatch, ask why at each click",
    caption: "You spend three mornings sitting beside dispatch planners from 6 AM. You watch what they open, what they copy, who they phone, and you ask why at each step.",
    why: "People describe their work as it should be; watching shows it as it is. The real problem, and most of the requirements, come from this step.",
    deep: "Shadowing beats interviews because planners skip what feels obvious to them. Write a workflow map with timestamps: 06:05 export yesterday's loads from TMS; 06:20 open four carrier capacity sheets; 06:40 phone two carriers for ETAs; 07:10 paste into a master sheet; 08:30 assignments must be final. Note workarounds (a colour code only one planner understands), the moment of decision (carrier per load), what they wish they knew (which carriers are running late today), and who gets blamed when it goes wrong. Ask permission, take no screenshots of personal data, and thank people: champions are made here.",
    say: "Before building anything I shadow the end users doing the real task and map it with timestamps, because the workflow, not the ask, tells me what to build.",
    tip: "Watch the work, don't just ask about it.",
    predict: { question: "You have the VP's ask and access is being requested. What is the best use of the next three days?",
      options: ["Build the late-shipments dashboard on a sample export so the VP sees progress", "Sit with the planners during the morning dispatch and map what they actually do", "Write a detailed technical design for the platform pipelines"], answer: 1,
      explain: "A demo of the wrong thing feels like progress but sets the wrong expectation. Three mornings of shadowing tell you who decides, when, with what data, and what hurts. Here they reveal that the dashboard is not the job at all (step 4)." },
    decode: {
      parts: [{ name: "Workflow (Leeds, 6 AM)", share: 60, fields: [
        f("06:05", "Export yesterday's loads from TMS to Excel", "Data exists in a system but is used through a copy.", true),
        f("06:20", "Open 4 carrier capacity sheets", "Each carrier emails a sheet; names and formats differ.", true),
        f("06:40", "Phone 2 carriers for today's ETAs", "Live information lives in people's heads and phones.", true),
        f("07:10 → 08:30", "Paste into master sheet, assign carriers", "The decision: which carrier gets which load. Deadline 08:30.", true)
      ] }, { name: "What it tells you", share: 40, fields: [
        f("Time spent", "≈ 2.5 h per planner per day", "Your baseline. 10 pilot planners ≈ 25 hours a day.", true),
        f("Blind spot", "No view of carrier lateness today", "Late loads come from assigning to a carrier already running late."),
        f("Workaround", "Red cells = 'carrier unreliable this week'", "Tribal knowledge. Your app should make it visible to everyone.")
      ] }],
      raw: "SHADOW NOTES · Leeds depot · planner P2 (anonymised) · day 1 (E.G.)\n06:05  TMS > Reports > Loads (yesterday) > Export .xlsx\n06:20  opens Rapid_Haul_capacity.xlsx, BLUELINE wk47.xlsx, coastal.csv, Northstar (email)\n06:40  phones BlueLine: \"two trucks stuck on M62\"\n07:10  pastes everything into MASTER_DISPATCH_v12.xlsx, colours carriers red/amber\n08:20  assigns 46 loads, emails depot leads\nQuote: \"The late report tells me what went wrong yesterday. I need to know what will go wrong today.\""
    }
  });

  S.push({
    n: 4, from: "planner", to: "fde", type: "resp", ms: 4 * H, info: "Finding: the decision is carrier assignment by 08:30, made blind to today's carrier lateness",
    caption: "The planners' words change the problem. A report of yesterday's late shipments would not help them; they need to know, before 08:30, which carriers are likely to be late today, so they can assign loads differently.",
    why: "This is the most valuable moment of a deployment: the problem statement shifts from a requested output to a decision you can improve. Everything you build now has a reason.",
    deep: "Write the problem statement in the form: [user] needs to [decision] by [time] but cannot because [missing information or effort], which causes [business cost]. Here: 'Dispatch planners need to assign each load to a carrier by 08:30, but have no live view of carrier capacity or lateness and spend 2.5 hours merging sheets, which causes about 11% late deliveries and SLA penalties.' Check it with the planners and then with the sponsor. The VP still gets a late-shipments view, but as a by-product of a tool planners use every morning.",
    say: "Shadowing turned 'a dashboard of late shipments' into 'help planners avoid assigning loads to carriers that are already running late, before 08:30', which is a decision we can measure.",
    tip: "Problem statement = user + decision + blocker + cost.",
    decode: {
      parts: [{ name: "Problem statement", share: 65, fields: [
        f("User", "Dispatch planners (10 in pilot)", "The people whose behaviour must change. Not the VP."),
        f("Decision", "Carrier per load, by 08:30", "A concrete, repeated decision. Daily = fast feedback."),
        f("Blocker", "No live carrier capacity or lateness · 2.5 h of merging", "What your tool must remove.", true),
        f("Cost", "11.2% late · ≈ $1.8M/yr penalties", "What the sponsor cares about. Links the planners' pain to money.", true)
      ] }, { name: "What changes in the build", share: 35, fields: [
        f("Dropped", "Historical late report as the main screen", "Still a by-product, not the product."),
        f("Added", "Today's late-risk per carrier + assign action", "The view that is used at 07:30, not reviewed on Friday.")
      ] }],
      raw: "PROBLEM STATEMENT v1 (agreed with 3 planners, day 4)\nDispatch planners need to assign each load to a carrier by 08:30,\nbut they have no live view of carrier capacity or lateness and spend\n~2.5 h/day merging four sheets and phone calls,\nwhich causes ~11% late deliveries and ~$1.8M/yr in SLA penalties.\n\nHypothesis: a morning board showing today's late-risk per carrier, with\none-click assignment, cuts planning time below 1 h and late % below 9%."
    }
  });

  S.push({
    n: 5, from: "fde", to: "sponsor", type: "write", ms: 1 * D, info: "One-page scope signed: 6-week pilot, 2 depots, 10 planners, 2 success metrics, out-of-scope list",
    caption: "You take the problem statement back to the VP as a one-page scope: what the pilot will do, for whom, by when, how success is measured, and what it will not do. The VP signs it.",
    why: "A written scope with numbers turns 'make it better' into a test you can pass. The out-of-scope list is what protects the date when new requests arrive.",
    deep: "Pilot design: small enough to finish (2 depots, 10 planners), big enough to matter (about 15% of daily loads), with a control group for comparison (the other 10 depots). Success criteria: primary, late deliveries at pilot depots from 11.2% to under 9% over 4 weeks of use; secondary, planning time under 1 hour; adoption, 8 of 10 planners using it on 4 of 5 days. Out of scope for phase 1: route optimisation, all 12 depots, the driver mobile app. Name decision owners and a weekly 30-minute check-in. The VP gets a phase 2 bucket, so 'not now' does not sound like 'no'.",
    say: "I write a one-page scope with a primary metric, a baseline and a target, a pilot size we can finish in 6 weeks, and an explicit out-of-scope list, and I get the sponsor to sign it.",
    tip: "Scope = metric + users + date + NOT list.",
    predict: { question: "Reading the scope, the VP says: 'Great. Can we also do all 12 depots and add route optimisation? It's the same data.' What do you say?",
      options: ["Yes, it's the same data, so it is only a bit more work", "Not in this pilot: we prove the result at 2 depots in 6 weeks, and put 12 depots and routing in phase 2 with the evidence", "No, routing is not something the platform does"], answer: 1,
      explain: "Each depot adds its own sheets, carriers and edge cases, and routing is a different problem. Agreeing now trades a likely win for a likely slip. A phase 2 list, funded by phase 1 results, keeps the sponsor on side. Try the 'Say yes to everything' replay." },
    decode: {
      parts: [{ name: "Pilot", share: 45, fields: [
        f("Users / sites", "10 planners · Leeds + Bristol", "Small enough to finish, about 15% of loads.", true),
        f("Duration", "6 weeks: 2 build, 4 in use", "Long enough for 4 weeks of measurement.", true),
        f("Control", "Other 10 depots unchanged", "So a seasonal dip is not mistaken for your effect.")
      ] }, { name: "Success + limits", share: 55, fields: [
        f("Primary metric", "Late % 11.2 → under 9.0", "The sponsor's number, with baseline and target.", true),
        f("Secondary", "Planning time 2.5 h → under 1 h", "The planners' number: why they will use it.", true),
        f("Adoption", "8 of 10 planners, 4 of 5 days", "Value needs usage. Measure it from logins and actions."),
        f("Out of scope", "Route optimisation · 12 depots · driver app", "Written down now so 'not now' is easy later.")
      ] }],
      raw: "PILOT SCOPE · Northwind Freight × Platform · v1.0 · signed day 5 (E.G.)\nProblem   planners assign carriers blind to today's lateness (see PS v1)\nUsers     10 planners, Leeds + Bristol. Control: other 10 depots\nTimeline  wk1-2 build · wk3-6 in daily use · wk6 readout\nSuccess   PRIMARY  late deliveries at pilot depots < 9.0% (baseline 11.2%)\n          SECOND   planning time < 1 h/planner/day (baseline 2.5 h)\n          ADOPTION 8/10 planners on 4/5 days\nOut       route optimisation, other depots, driver mobile app -> Phase 2 list\nOwners    VP Ops (sponsor) · Head of Planning (champion) · IT mgr (access) · FDE\nCadence   weekly 30-min check-in, Thursdays"
    }
  });

  S.push({
    n: 6, from: "it", to: "tms", type: "hit", at: 11 * D, ms: 4 * H, info: "Day 11: access approved: svc_platform_ro gets SELECT on 4 tables of the TMS read replica",
    caption: "Eleven days after you filed it, security approves the request. Because it started on day 0, it lands just as you are ready to build, not three weeks after.",
    why: "Nothing changed about the work; only the order did. Starting slow, approval-gated steps first is one of the highest-leverage habits an FDE has.",
    deep: "What you get is narrow on purpose: a read-only role on a replica, four tables, a private network path and a key-vault reference for the carrier API keys. Verify it on day 11 with a smoke test (count rows, check the most recent updated_at to measure replica lag, confirm you cannot write). If something is missing, ask the same reviewer the same day. Record exactly what was granted: it becomes part of the deployment documentation and the security team's audit trail.",
    say: "Access was approved on day 11 because it was filed on day 0; I verify it the same day with a smoke test and record exactly what was granted.",
    tip: "Least privilege gets approved faster.",
    decode: {
      parts: [{ name: "Granted", share: 60, fields: [
        f("Role", "svc_platform_ro", "A service identity, rotated by the customer, never a person.", true),
        f("Privileges", "SELECT on loads, carriers, depots, stops", "Exactly what was requested. Nothing to write or delete.", true),
        f("Where", "replica · lag ≈ 40 s", "Reads never touch the primary planners use.", true)
      ] }, { name: "Smoke test", share: 40, fields: [
        f("Row count", "loads: 4,012,553", "Proves the connection and the grant work.", true),
        f("Freshness", "max(updated_at) 38 s ago", "Tells you how 'live' your app can honestly claim to be.", true),
        f("Write test", "permission denied", "Good. Confirms the role really is read-only.")
      ] }],
      raw: "-- run by customer DBA (E.G.)\nCREATE ROLE svc_platform_ro LOGIN;\nGRANT CONNECT ON DATABASE tms TO svc_platform_ro;\nGRANT USAGE ON SCHEMA dispatch TO svc_platform_ro;\nGRANT SELECT ON dispatch.loads, dispatch.carriers, dispatch.depots, dispatch.stops TO svc_platform_ro;\n\n-- your smoke test\nSELECT count(*), max(updated_at) FROM dispatch.loads;   -- 4012553 | 2026-11-11 06:41:02\nINSERT INTO dispatch.loads ... ;                           -- ERROR: permission denied"
    }
  });

  S.push({
    n: 7, from: "tms", to: "pipe", type: "write", ms: 1 * D, info: "Ingest loads, carriers, depots, stops every hour, incrementally on updated_at (≈ 9k rows per run)",
    caption: "You build the first pipeline: every hour it copies only the TMS rows that changed since the last run into the platform, which runs inside Northwind's own cloud account.",
    why: "Real data from the system of record, on a schedule, is the foundation. Everything the planners see must trace back to it, or the first mismatch kills trust.",
    deep: "Full reloads of 4 million rows every hour are wasteful and slow; an incremental load uses a watermark (the highest updated_at already loaded) and an upsert on the primary key. Watch for the classic traps: rows updated in the same second as the watermark (use >= and dedupe on the key), deletes that never show up (ask whether the TMS soft-deletes), and time zones (the TMS stores local time; convert to UTC once, at ingest). Add checks that fail loudly: row counts in a sane range, no null load_id, freshness under 2 hours. This is the data engineering you already know, used in somebody else's house.",
    say: "I land the system of record first, incrementally with a watermark and an upsert, and I add freshness and row-count checks so a broken feed fails loudly instead of showing planners stale data.",
    tip: "Real data, incremental, with checks.",
    decode: {
      parts: [{ name: "Pipeline", share: 55, fields: [
        f("Schedule", "hourly, 05:00-20:00", "Planners start at 06:00; the 06:00 run must have finished.", true),
        f("Mode", "incremental on updated_at, upsert on load_id", "Only changed rows. ≈ 9k per run instead of 4M.", true),
        f("Time zone", "Europe/London → UTC at ingest", "Convert once, at the edge, or every report disagrees.")
      ] }, { name: "Checks", share: 45, fields: [
        f("Freshness", "max(updated_at) < 2 h old", "Stale data that looks live is worse than no data.", true),
        f("Volume", "500 ≤ rows/run ≤ 50,000", "Catches an empty feed or a runaway full reload.", true),
        f("Keys", "load_id not null, unique", "Duplicates double-count late loads in the readout.")
      ] }],
      raw: "# pipelines/tms_loads.yaml (E.G., platform-neutral)\nsource:  tms_replica.dispatch.loads\nauth:    secret://kv/svc_platform_ro\nmode:    incremental\ncursor:  updated_at          # watermark, compared with >=\nkey:     load_id             # upsert + dedupe\nschedule: \"0 5-20 * * *\"     # hourly, Europe/London\ntransform:\n  - to_utc: [promised_at, delivered_at, updated_at]\nchecks:\n  - freshness: {column: updated_at, max_age: 2h}\n  - row_count: {min: 500, max: 50000}\n  - unique_not_null: load_id"
    }
  });
})();
