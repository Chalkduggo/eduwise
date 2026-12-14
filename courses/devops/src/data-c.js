/* ===== Session 0 steps 1-7 (part C). t is computed from ms and at. ===== */
(function () {
  var S = window.COURSE.modules.s0.steps, H = 3600000, D = 86400000;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "users", to: "pm", type: "req", at: 0, ms: 2 * H, info: "Tenant asks: watch-time by region, daily 6 AM IST",
    caption: "StreamCo, one of the 40 OTT companies using DataFlow Studio, asks for a report of yesterday's watch-time by Indian region, ready every morning at 6 AM IST before their content meeting.",
    why: "Every piece of software starts as someone's need. DevOps cares about this step too, because how fast you can turn a need into running software is the thing DevOps improves.",
    deep: "This is the PLAN stage. The request arrives through a support ticket, a customer call or usage data. A tenant is one customer organisation in a multi-tenant product: many companies share the same app and servers, but each sees only its own data (Session 10 goes deep).",
    say: "I measure lead time from this moment, not from the first commit, because customers feel the whole wait.",
    tip: "A customer need enters the lifecycle: the Plan stage.",
    decode: {
      parts: [{ name: "Lifecycle stage", share: 30, fields: [
        f("Stage", "1 of 8 · PLAN", "Decide what to build and why. Everything later serves this."),
        f("Tenant", "StreamCo (tenant_id 17)", "One customer organisation inside your shared product. Their data must never mix with another tenant's.", true)
      ] }, { name: "Restaurant", share: 30, fields: [
        f("Analogy", "A regular asks for a new breakfast dish", "The manager writes it down before anyone cooks.")
      ] }, { name: "The ask", share: 40, fields: [
        f("Need", "watch minutes by region, yesterday", "Region = state or metro, from the viewer's IP or profile.", true),
        f("Deadline", "in inbox by 06:00 IST daily", "A time promise. Later this becomes an SLO (Session 8): a target you measure.", true)
      ] }],
      raw: "From: analytics@streamco.example\nSubject: Daily regional watch-time\n\nHi team, can DataFlow Studio email us yesterday's watch\nminutes by region every day by 6 AM IST? Our content\nmeeting is at 9. Thanks!"
    }
  });

  S.push({
    n: 2, from: "pm", to: "be", type: "req", ms: 1 * D, info: "Ticket DFS-142 with acceptance criteria",
    caption: "The product manager turns the request into a ticket with clear 'done' rules and assigns work to the frontend, backend and data engineers.",
    why: "Clear acceptance criteria are what automated tests will later check. A vague ticket becomes a vague test, and bugs slip through.",
    deep: "Tickets live in a tracker like Jira, Linear or Azure Boards. Acceptance criteria are concrete, testable statements. Splitting work into small tickets is the start of 'small batches', a core DevOps idea: small changes are easier to review, test and roll back.",
    say: "I push for small, testable tickets, because batch size drives both speed and risk.",
    tip: "Plan: a ticket with testable 'done' rules.",
    decode: {
      parts: [{ name: "Ticket", share: 60, fields: [
        f("ID", "DFS-142", "A unique number. It will appear in commit messages and the pull request so every change traces back to a reason.", true),
        f("Acceptance 1", "Schedule a job daily at a chosen time and timezone", "Testable: 'set 06:00 Asia/Kolkata, job runs at 06:00 IST'."),
        f("Acceptance 2", "Report shows only that tenant's data", "Testable: a StreamCo run never contains tenant 18's rows."),
        f("Acceptance 3", "Email sent by 06:15 IST", "Testable and measurable later by monitoring.")
      ] }, { name: "Who builds what", share: 40, fields: [
        f("Frontend", "schedule picker on Jobs page", "The screen the user touches."),
        f("Backend", "API to save schedules + scheduler", "The logic that stores and triggers the job."),
        f("Data", "watch_time_by_region transform", "The SQL and Python that compute the numbers.")
      ] }],
      raw: "DFS-142  Scheduled regional watch-time export\nType: Story   Points: 5   Sprint: 47\nAC1  Tenant can schedule a job daily at HH:MM in a chosen timezone\nAC2  Output contains only the tenant's own rows\nAC3  Report emailed by 06:15 IST\nSub-tasks: FE-311, BE-208, DATA-95"
    }
  });

  S.push({
    n: 3, from: "fe", to: "git", type: "write", ms: 6 * H, info: "Commit: schedule picker UI",
    caption: "The frontend developer builds a time-and-timezone picker on the Jobs page and saves the change to the shared Git repository as a commit.",
    why: "Frontend is the dining room: what users see and click. Saving to Git means the change is recorded, reviewable and reversible.",
    deep: "Frontend code runs in the user's browser (HTML, CSS, JavaScript, often a framework like React). Git is a version control system: it stores every saved change (a commit) with who, when and why. GitHub hosts Git repositories online and adds pull requests and pipelines. Session 2 covers Git in depth.",
    say: "Everything that defines the system goes into version control: app code, SQL, pipeline files and infrastructure.",
    tip: "Code stage: frontend change saved as a commit.",
    decode: {
      parts: [{ name: "Role", share: 40, fields: [
        f("Frontend developer", "builds what users see", "Screens, buttons, forms, charts. Cares about usability, speed in the browser, accessibility."),
        f("Restaurant", "the dining room", "Menus, tables, the waiter's tablet.")
      ] }, { name: "Commit", share: 60, fields: [
        f("Hash", "a41f9c2", "A unique fingerprint of this exact change.", true),
        f("Message", "FE-311 add schedule picker (DFS-142)", "Says what and links to the ticket."),
        f("Branch", "feature/dfs-142-schedule", "A separate line of work so main stays stable until review.", true)
      ] }],
      raw: "$ git log -1 --stat\ncommit a41f9c2\nAuthor: Riya <riya@dataflow.example>\n\n    FE-311 add schedule picker (DFS-142)\n\n src/pages/Jobs/SchedulePicker.tsx | 84 +++++\n src/pages/Jobs/index.tsx          |  6 +-"
    }
  });

  S.push({
    n: 4, from: "be", to: "git", type: "write", ms: 20 * H, info: "Commit: POST /schedules API + scheduler",
    caption: "The backend developer adds an API endpoint that saves the schedule in the database and a scheduler that starts the ETL job at the right time.",
    why: "Backend is the kitchen: it turns an order (the click) into a result, following the rules. It also enforces that each tenant only touches their own data.",
    deep: "An API (application programming interface) is a defined way for programs to talk, here an HTTP endpoint the frontend calls. The backend runs on servers, not in the browser, and talks to the database. A full-stack developer does both frontend and backend; in small teams like yours, that is common.",
    say: "Backend owns business rules and data access, so tenant isolation checks live here and in the database, never only in the UI.",
    tip: "Code stage: backend logic saved as a commit.",
    decode: {
      parts: [{ name: "Role", share: 40, fields: [
        f("Backend developer", "builds server logic and APIs", "Rules, data access, security checks, integrations."),
        f("Full-stack", "frontend + backend", "One person across both. Common in startups and with AI coding tools like Claude Code.")
      ] }, { name: "Change", share: 60, fields: [
        f("Endpoint", "POST /api/v1/schedules", "The URL the frontend sends the new schedule to.", true),
        f("Table", "job_schedules", "New database table; needs a migration (a scripted change to the database structure).", true),
        f("Rule", "tenant_id from login token, never from the request", "So a user cannot ask for another tenant's data by editing the request.")
      ] }],
      raw: "@router.post(\"/api/v1/schedules\")\ndef create_schedule(body: ScheduleIn, user=Depends(current_user)):\n    return repo.save(tenant_id=user.tenant_id,\n                     cron=body.cron, tz=body.timezone)"
    }
  });

  S.push({
    n: 5, from: "de", to: "git", type: "write", ms: 4 * H, info: "Commit: watch_time_by_region.sql",
    caption: "The data engineer writes the transform that turns raw play events into minutes watched per region per day, and commits the SQL and a small test.",
    why: "Data engineers build the supply chain: from raw deliveries to prepped ingredients and reports. Putting SQL in Git means data logic gets the same review and testing as app code.",
    deep: "ETL = Extract (read raw data), Transform (clean, join, aggregate), Load (write results). Data engineers own pipelines, data models and data quality. In a DevOps culture their SQL and pipelines are versioned, tested in CI and deployed by the same pipeline, sometimes called DataOps.",
    say: "I treat SQL and pipeline definitions as code: versioned, reviewed, tested in CI with sample data.",
    tip: "Code stage: the ETL transform is code too.",
    decode: {
      parts: [{ name: "Role", share: 35, fields: [
        f("Data engineer", "builds data pipelines", "Ingest, transform, model, test data quality. Your current strength."),
        f("Restaurant", "supply chain + back office", "Turns raw deliveries into prepped ingredients and the nightly report.")
      ] }, { name: "Transform", share: 65, fields: [
        f("Input", "raw.play_events (~1.8M rows/day)", "One row per play, pause or stop from viewers' apps.", true),
        f("Output", "mart.watch_time_by_region", "One row per tenant, date and region with total minutes.", true),
        f("Test", "minutes >= 0, no null region, one tenant per run", "Small checks that run in CI on sample data.")
      ] }],
      raw: "SELECT tenant_id, event_date, region,\n       SUM(watch_seconds) / 60.0 AS watch_minutes\nFROM raw.play_events\nWHERE tenant_id = :tenant_id\n  AND event_date = :run_date - INTERVAL '1 day'\nGROUP BY tenant_id, event_date, region;"
    }
  });

  S.push({
    n: 6, from: "git", to: "ci", type: "hit", ms: 6 * 60000, info: "Pull request opened: pipeline starts automatically",
    caption: "The three changes are combined on one branch and a pull request is opened. That event automatically starts the CI/CD pipeline, which builds the app into a package.",
    why: "This is Continuous Integration: every change is merged often and checked by a machine within minutes, so problems are found while the change is small and fresh in the author's mind.",
    deep: "A pull request (PR) asks to merge a branch into main and is where teammates review the code. A pipeline is an automated list of steps defined in a file in the repo (for GitHub Actions, a YAML file in .github/workflows). BUILD here means installing dependencies and packing the app into a container image (Session 3), an artifact that will run the same everywhere.",
    say: "The pipeline is the only path to production. If it is not in the pipeline, it does not ship.",
    tip: "Build stage: a machine builds every change.",
    predict: { question: "Three people have pushed changes for DFS-142. What should happen next in a team that practises DevOps?",
      options: ["Ops copies the code to the server by hand on Friday night", "An automated pipeline builds and tests the combined code within minutes", "QA waits until the end of the month to test everything together"], answer: 1,
      explain: "Automatic build and test on every change is Continuous Integration. Manual Friday-night copies and month-end testing were the pre-DevOps pattern: slow, error-prone and full of surprises. Pick 'What breaks: Before DevOps' later to watch that version." },
    decode: {
      parts: [{ name: "Trigger", share: 35, fields: [
        f("Event", "pull_request → main", "Opening or updating a PR starts the pipeline."),
        f("Runner", "ubuntu-latest (GitHub-hosted)", "A fresh temporary machine GitHub gives you to run the steps.", true)
      ] }, { name: "Build", share: 65, fields: [
        f("Install", "pip install -r requirements.txt", "Gets exact library versions, so the build matches every time."),
        f("Package", "docker build -t dataflow:a41f9c2 .", "Packs app + libraries into one image tagged with the commit.", true),
        f("Time", "~2 to 6 min", "Fast feedback is the point. A 1-hour build kills CI.", true)
      ] }],
      raw: "# .github/workflows/ci.yml (simplified)\non: pull_request\njobs:\n  build-test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: pip install -r requirements.txt\n      - run: pytest\n      - run: docker build -t dataflow:${{ github.sha }} ."
    }
  });

  S.push({
    n: 7, from: "ci", to: "qa", type: "hit", ms: 25 * 60000, info: "Tests pass, deployed to staging, QA checks",
    caption: "The pipeline runs 412 automated tests, deploys the build to staging (a safe copy of production with fake data), and a QA engineer tries the new schedule picker by hand.",
    why: "Testing before users see it is the head chef tasting the dish. Automated tests catch known risks every time; human QA catches what nobody thought to automate.",
    deep: "Unit tests check one function; integration tests check pieces working together (API + database); end-to-end tests click through the real UI. Staging is an environment that mirrors production. QA engineers (also SDETs, Software Development Engineers in Test) design test strategy, write automation and do exploratory testing. In DevOps, developers write most tests themselves; QA focuses on strategy and the hard cases.",
    say: "I want most bugs caught by fast automated tests in CI, and staging used for the few checks that need a realistic environment.",
    tip: "Test stage: machines and humans check the change.",
    decode: {
      parts: [{ name: "Automated", share: 55, fields: [
        f("Unit", "388 passed", "Small, fast checks of single functions, e.g. timezone conversion.", true),
        f("Integration", "24 passed", "API + test database together, e.g. 'tenant 17 sees only tenant 17'.", true),
        f("Coverage", "81%", "Share of code lines run by tests. A guide, not a goal.", true)
      ] }, { name: "Human", share: 45, fields: [
        f("Staging URL", "staging.dataflow.example", "A copy of production with fake data.", true),
        f("QA note", "Picker works on mobile; IST default OK", "Exploratory testing: a human trying things.", true)
      ] }],
      raw: "===== test session starts =====\ncollected 412 items\ntests/unit ........................ [ 94%]\ntests/integration .................. [100%]\n===== 412 passed in 3m41s =====\nDeployed dataflow:a41f9c2 to staging ✓"
    }
  });
})();
