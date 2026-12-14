/* ===== Session 0: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.s0, H = 3600000, D = 86400000, W = 7 * D;

  M.failures = [
    { id: "none", label: "Healthy (DevOps way)", note: "" },
    { id: "oldway", label: "Before DevOps: the wall", killNodes: ["ci", "sec", "mon"],
      note: "Rewind to a typical 2005 team. Dev and Ops are separate departments. No pipeline, no automated tests, no monitoring. Code is 'thrown over the wall'.",
      fix: "DevOps fix: one team owns the change from commit to production; a pipeline builds, tests and deploys every change; the same package runs everywhere (containers); small frequent releases; monitoring catches the problem before the customer; blameless review fixes the system. Move the Load slider to see manual hand-offs choke at about 6 to 8 changes a week.",
      patch: {
        6: { from: "be", to: "ops", type: "req", ms: 3 * W, info: "3 weeks later: release zip + 12-page install doc emailed to Ops",
             caption: "Dev waits until enough changes pile up for a quarterly release, zips the code and emails Ops an install document.",
             why: "Big batches: 400 changes go out together, so when something breaks nobody knows which change did it.", tip: "Code thrown over the wall." },
        7: { from: "be", type: "req", ms: 2 * W, info: "Manual QA cycle: 2 weeks, on a server unlike prod",
             caption: "QA tests by hand for two weeks on a test server that has a different setup from production.",
             why: "Slow feedback: the developer wrote this code a month ago and has forgotten the details." },
        8: null,
        9: { from: "ops", type: "fail", ms: 5 * H, info: "Friday 11 PM manual deploy: config TZ missing",
             caption: "Ops follows the document by hand on Friday night. Step 9 of 40 says 'set the timezone'; the document is out of date and the server stays on UTC.",
             why: "Manual, rare, undocumented steps are where most deploy failures come from." },
        10: { type: "fail", info: "Job runs at 06:00 UTC = 11:30 IST", caption: "The scheduler fires at 06:00 by the server's clock, which is UTC. In India that is 11:30 AM.", why: "Works on my machine: the developer's laptop was on IST; production was not." },
        11: { type: "fail", info: "Report arrives 11:35 IST, after the meeting", caption: "StreamCo's content meeting at 9 had no numbers.", why: "The customer finds the problem before you do." },
        12: null,
        13: { from: "users", to: "ops", type: "fail", info: "Angry email → Ops: 'your server is wrong'", caption: "Support forwards the complaint. Ops says Dev's code is broken; Dev says it works on their machine.", why: "Silos plus no shared data produce blame, not fixes." },
        14: { from: "ops", type: "fail", info: "Fix waits for next release in 3 months", caption: "The fix is one line, but the next release window is next quarter.", why: "Rare releases mean even tiny fixes are slow. This pain is why DevOps exists." }
      } },
    { id: "notest", label: "Tests skipped: timezone bug ships",
      note: "Same DevOps team, but to hit a deadline someone disabled the integration tests. The scheduler stores 06:00 without the timezone.",
      fix: "Fix: roll back in minutes (the previous image is still there), add a test for timezone handling, and protect main so required checks cannot be skipped. Monitoring caught it at 06:30, before most customers woke up: that is why monitoring and fast rollback matter even with good tests.",
      patch: {
        7: { type: "fail", info: "Integration tests skipped ('just this once')", caption: "Only unit tests ran. The test that would have caught the missing timezone did not.", why: "A pipeline is only as good as the tests in it." },
        10: { type: "fail", info: "Job scheduled 06:00 UTC (11:30 IST)", caption: "The job does not start at 06:00 IST.", why: "The bug went straight to production because nothing checked it." },
        11: null,
        12: { type: "fail", info: "Metric: 0 reports sent by 06:15", caption: "Monitoring sees zero reports sent.", why: "Monitoring measures what customers care about, so it notices." },
        13: { type: "fail", info: "06:30 alert: 40 tenants' reports late → page on-call", caption: "The alert fires and wakes the on-call engineer.", why: "You hear about it before the customer emails." },
        14: [{ from: "ops", to: "prod", type: "hit", at: 3 * D - 3.4 * H, ms: 2 * 60000, info: "Roll back to v2.30.4 (2 min), rerun jobs",
               caption: "On-call redeploys the previous version and reruns the jobs. Reports land by 07:10.", why: "Fast rollback turns a disaster into a delay.", tip: "Rollback." },
             { n: "14b", from: "ops", to: "pm", type: "resp", at: 4 * D, ms: H, info: "Blameless postmortem: add test, block skipping",
               caption: "The team writes down what happened and changes the system: a timezone test and a rule that required checks cannot be skipped.", why: "Fix the system, not the person.", tip: "Postmortem." }]
      } },
    { id: "secret", label: "Database password committed to Git",
      note: "The backend developer, in a hurry, put the production database password directly in config.py.",
      fix: "Fix: the scan blocked the merge, which is the pipeline doing its job. Still rotate the password (it is in Git history now), move it to a secret store (GitHub Actions secrets, Azure Key Vault) and read it from an environment variable. Enable push protection so the secret is refused before it even reaches GitHub. AI-written code does this often; Session 9 has a checklist.",
      patch: {
        4: { info: "Commit includes DB_PASSWORD='Str3am!2026' in config.py", caption: "The commit contains a real password in plain text.", why: "Anyone with read access to the repo, now or later, can read it." },
        8: { type: "fail", info: "Secret scan: DB_PASSWORD found → merge blocked", caption: "The secret scanner flags the password and the pull request cannot be merged.", why: "Automated guardrails catch what tired humans miss." },
        9: null, 10: null, 11: null, 12: null, 13: null,
        14: { from: "sec", to: "be", type: "resp", at: 2 * D, info: "Rotate password, use secret store, re-push", caption: "Security asks the developer to rotate the password and read it from a secret store instead.", why: "Deleting the line is not enough: the old password lives in Git history." }
      } },
    { id: "nomon", label: "No monitoring: the job fails silently", killNodes: ["mon"],
      note: "Everything shipped fine, but nobody set up monitoring or alerts for the job.",
      fix: "Fix: emit a metric for 'report sent', alert if it is missing by 06:30, and add a retry when the source data is late. The customer should never be your monitoring system.",
      patch: {
        10: { type: "fail", info: "06:02 job crashes: source table empty (upstream late)", caption: "The raw play events for yesterday arrived late from the ingestion system, so the job found nothing and crashed.", why: "Upstream delays are the most common ETL failure." },
        11: { type: "fail", info: "No report sent", caption: "StreamCo gets nothing.", why: "Nothing told anyone." },
        12: null,
        13: { from: "users", to: "pm", type: "fail", at: 3 * D, info: "10:15 IST tenant emails: 'where is my report?'", caption: "Four hours later the customer tells you.", why: "If customers find your outages, trust drops fast." },
        14: { from: "pm", to: "ops", type: "fail", info: "Ops learns 4 hours late, from a customer", caption: "The team scrambles to rerun the job by hand.", why: "Time to detect is part of time to restore." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Put these in lifecycle order and name the stage for each: (a) container deployed to production, (b) ticket written, (c) alert fires, (d) SQL committed to Git, (e) tests run, (f) app packed into an image, (g) job runs at 6 AM, (h) version approved for release.",
      hint1: "There are 8 stages: Plan, Code, Build, Test, Release, Deploy, Operate, Monitor.",
      hint2: "Building (packing) comes before testing the package.",
      solution: "b Plan · d Code · f Build · e Test · h Release · a Deploy · g Operate · c Monitor. Then monitoring feeds the next Plan.",
      why: "Interviewers often ask you to 'walk me through the lifecycle'. Saying it in order, with one example each, sounds confident." },
    { level: "Easy", task: "Using the restaurant, say who each person is: frontend dev, backend dev, database, data engineer, QA, security, DevOps engineer, monitoring.",
      hint1: "Dining room, kitchen, pantry...",
      hint2: "Who keeps the building, power and trucks working? Who tastes the food?",
      solution: "Frontend = dining room. Backend = kitchen. Database = pantry. Data engineer = supply chain and back office reports. QA = head chef tasting before it leaves. Security = locks, fire code, food safety. DevOps = building and logistics (power, layout, trucks, the way the menu can change daily without closing). Monitoring = fridge thermometers, smoke alarms, CCTV.",
      why: "A clear analogy is the fastest way to explain your work to non-technical stakeholders and in HR rounds." },
    { level: "Medium", task: "Explain the 'wall of confusion' in 4 or 5 sentences: what each side wanted, what went wrong, and two DevOps practices that fix it.",
      hint1: "Dev was rewarded for change; Ops for stability.",
      hint2: "Think hand-offs, batch size, environments and blame.",
      solution: "Dev wanted to ship features fast; Ops wanted nothing to change because change caused outages. Dev handed finished code to Ops with documents, so Ops ran software it did not understand in environments Dev never saw. Releases became rare and huge, broke often, and each side blamed the other. Fixes: shared ownership (the team that builds it runs it, with on-call), and automation (CI/CD and containers so every change is built, tested and deployed the same way, in small batches).",
      why: "This is the 'why does DevOps exist' question in disguise. Naming the conflicting incentives is what separates a good answer from a definition." },
    { level: "Medium", task: "For DataFlow Studio today (you plus Claude Code, a few tenants), which 3 DevOps practices would you adopt first, and which 2 would you deliberately NOT adopt yet? Give a reason for each.",
      hint1: "What hurts most for a tiny team: broken deploys, leaked secrets, or not knowing when a job failed?",
      hint2: "Think about Kubernetes, multiple staging environments, a dedicated DevOps hire.",
      solution: "Adopt: (1) Git + a CI pipeline that runs tests on every push (catches AI-written bugs early); (2) one-command, automated deploys with easy rollback (e.g. a container on a managed service); (3) monitoring with an alert when a tenant's job fails, plus daily backups. Not yet: Kubernetes (a managed container service is simpler and cheaper at this size), and a separate DevOps team or many environments (one staging plus prod is enough). Revisit when tenants or traffic grow.",
      why: "Interviewers love 'what would you NOT do'. It shows judgement, and it is honest for a small product." },
    { level: "Hard", task: "Your team deploys once a month and 30% of releases cause an incident that takes about a day to fix. Name the four DORA metrics, estimate each for this team, and propose two changes with the metric each should move.",
      hint1: "Deployment frequency, lead time for changes, change failure rate, time to restore service.",
      hint2: "Smaller, more frequent deploys usually lower the failure rate; fast rollback lowers restore time.",
      solution: "Deployment frequency: monthly. Lead time: up to ~a month (a change waits for the release). Change failure rate: 30%. Time to restore: ~1 day. Changes: (1) CI with automated tests and deploying weekly then daily in small batches, to raise frequency, cut lead time and lower failure rate; (2) one-click rollback to the previous image plus alerts on customer symptoms, to cut time to restore from a day to minutes.",
      why: "DORA metrics are the shared language for delivery performance at GCCs and product companies. Linking each change to a metric is a senior habit." },
    { level: "Hard", task: "A manager says: 'We'll hire two DevOps engineers so developers don't have to worry about deployments.' Respond in a way that is kind but honest.",
      hint1: "What happens if developers stop caring about production?",
      hint2: "What can a platform team do that actually helps?",
      solution: "Agree the team needs help, then reframe: if the new hires do all deploys and on-call, we have rebuilt the old Ops silo with a new name, and the same hand-off problems will return. Instead, have them build a platform: pipelines, templates, monitoring and one-click environments that developers use themselves, while developers keep owning their services in production (including alerts for their code).",
      why: "Tests whether you understand DevOps as culture, not a job title. Many interviewers ask exactly this." },
    { level: "Debug", task: "A Python ETL job works on your laptop. In production it fails with 'ModuleNotFoundError: No module named pandas' and, after someone installs pandas by hand, the numbers are slightly different. List the likely causes and the DevOps fix for each.",
      hint1: "Two different environments: libraries and versions.",
      hint2: "Why would the same code give different numbers? Versions, timezone, locale, input data.",
      solution: "Cause 1: the library is not installed in production; fix: list exact dependencies (requirements.txt with pinned versions) and install them in the pipeline. Cause 2: hand-installed pandas is a different version with different behaviour; fix: build one container image with pinned versions and run that same image everywhere (Session 3). Cause 3: environment settings differ (timezone, locale); fix: set them explicitly in config and the image. Cause 4: different input data; fix: test with a fixed sample dataset in CI. And never patch production by hand: change the code, let the pipeline rebuild.",
      why: "'Works on my machine' is the most common real-world problem DevOps solves, and the most common troubleshooting question in interviews." },
    { level: "Mini-project", task: "Mini-project 0 (keep it, every session adds to it) · DataFlow Studio DevOps baseline, one page. Acceptance criteria: (1) the 8 lifecycle stages from Lab step 9, each marked manual, partly automated or automated; (2) today's numbers for the four DORA metrics, honest guesses allowed (deploys per month, hours from commit to production, share of deploys that broke something, hours to recover); (3) the three riskiest manual steps and what could go wrong in each for a tenant; (4) which session of this course fixes each of those three; (5) one secret that exists today (database password, API key) and where it lives.",
      hint1: "Think about the last time you shipped a change to DataFlow Studio. Write down every step you did by hand, in order.",
      hint2: "Risk for a SaaS ETL tool means one tenant's data shown to another, a failed nightly run nobody noticed, or a secret leaked. Rank by those.",
      solution: "A strong answer: 'Plan: Notion, manual. Code: me + Claude Code, partly automated. Build and Test: nothing, I click through the UI. Release and Deploy: I copy files to the VM by hand. Operate: cron on the VM. Monitor: nothing, a customer tells me. DORA today: about 4 deploys a month, 2 days from commit to production, 1 in 4 deploys needs a hotfix, about 6 hours to recover. Riskiest steps: (a) no tests, so a tenant filter bug can leak tenant 18 data into tenant 17's report, fixed in Session 4 CI; (b) manual copy to the VM, so a half-copied deploy breaks the 06:00 run, fixed in Sessions 3 and 4 (image + pipeline); (c) no monitoring, so a failed run is found by the customer, fixed in Session 8. Secret: the Postgres password sits in config.py in the repo, fixed in Session 9 (and rotate it today).'",
      why: "This page is your before picture. In interviews, 'here is where we started and here is what each change did to the DORA numbers' is the strongest DevOps story you can tell." }
  ];

  M.mistakes = [
    { m: "Thinking DevOps is a tool or a job title.", fix: "DevOps is a way of working: shared ownership plus automation plus measurement. Tools come after the practice." },
    { m: "Renaming the Ops team 'DevOps' and changing nothing else.", fix: "Measure whether developers own their services in production and whether hand-offs disappeared. If not, nothing changed." },
    { m: "Automating a broken process.", fix: "First simplify the steps (fewer approvals, smaller changes), then automate. A fast pipeline that ships bugs is still broken." },
    { m: "Big, rare releases 'to be safe'.", fix: "Ship small changes often. Each is easier to test, review and roll back." },
    { m: "Copying Google or Netflix tooling on day one.", fix: "Start with Git, one pipeline, one managed hosting option, backups and alerts. Add Kubernetes and the rest when a real problem demands it." },
    { m: "Fixing production by hand (SSH in and edit).", fix: "Every change goes through Git and the pipeline so it is tested, recorded and repeatable." },
    { m: "No monitoring until the first outage.", fix: "Add logs, a few key metrics and one customer-symptom alert with the very first deploy." },
    { m: "Blaming a person after an incident.", fix: "Blameless postmortems: ask what in the system allowed the mistake, and change that." }
  ];

  M.daily = [
    { p: "Your Fabric notebook or pipeline runs fine in dev workspace but fails in the prod workspace.", fix: "Same 'two environments' problem. Use deployment pipelines or Git integration so the same definition moves between workspaces, and keep connection settings as parameters, not hard-coded." },
    { p: "A dashboard number changed overnight and nobody knows why.", fix: "Version your SQL and models in Git, deploy them through a pipeline, and keep a changelog. Then 'what changed?' is a git log, not a meeting." },
    { p: "Claude Code wrote a feature for DataFlow Studio and you want to deploy it today.", fix: "Push to a branch, let CI run tests and a secret scan, review the diff, merge, and let the pipeline deploy. Never paste AI code straight into production." },
    { p: "A tenant says their 6 AM job did not run and you have no idea why.", fix: "You need job logs with tenant_id, a 'report sent' metric and an alert. That is the minimum observability for a multi-tenant ETL product." }
  ];

  M.spoken60 = "DevOps is a way of working that brings development and operations together so a team can ship small changes to production quickly and safely, and keep them running. It exists because the old model split those jobs: developers were rewarded for change, operations for stability, and code was handed over a wall. That gave rare, huge releases that broke often and ended in blame. DevOps fixes it with three things. Culture: the team that builds a service also owns it in production. Automation: every change goes through a pipeline that builds, tests, scans and deploys it the same way, and infrastructure is code too. And measurement: monitoring in production, and the DORA metrics, deployment frequency, lead time, change failure rate and time to restore, to see if we are improving. In my own product, a multi-tenant ETL tool, that means CI on every commit, one-click deploys and rollback, and an alert if any tenant's job fails.";

  M.interview = [
    { q: "What is DevOps, and why did it emerge?",
      a: "DevOps is a culture and set of practices that unify building and running software so teams deliver changes quickly and reliably. It emerged around 2008 to 2009 because Dev and Ops were separate silos with conflicting goals: Dev pushed change, Ops resisted it to protect stability. Hand-offs created slow, large, risky releases and blame. People like Patrick Debois and Andrew Shafer, and the Flickr '10+ deploys per day' talk, showed that collaboration plus automation could make speed and stability go together.",
      followUp: "Is DevOps a role? (Answer: it is a practice; 'DevOps engineer' roles exist, usually building pipelines and platforms, but the ownership must stay shared.)" },
    { q: "Walk me through the software delivery lifecycle in a DevOps team.",
      a: "Plan the work in small tickets with testable criteria. Code on a branch in Git. On a pull request, CI builds the app into an artifact and runs automated tests and security scans. After review and merge, the same artifact is released and deployed, often with a rolling or canary strategy. In operation, the system is monitored with logs, metrics and traces; alerts fire on customer-visible symptoms. Feedback from production and incidents goes back into planning. It is a loop, not a line.",
      followUp: "Where do security checks fit? (Throughout, but automated in the pipeline: dependency, secret and image scans that can block a merge.)" },
    { q: "What is the difference between continuous integration, continuous delivery and continuous deployment?",
      a: "Continuous integration: developers merge small changes often, and each merge is automatically built and tested. Continuous delivery: every change that passes is always in a releasable state and can go to production with one manual approval. Continuous deployment: that last step is automatic too, so every passing change goes live without a human click.",
      followUp: "When would you choose delivery over deployment? (Regulated releases, coordinated launches, or when tests are not yet trusted enough.)",
      trap: "Trap: saying 'CD' without saying which one. Ask or state both." },
    { q: "How do DevOps, SRE and platform engineering differ?",
      a: "DevOps is the overall philosophy and practices. SRE, from Google, is one concrete way to do the operations part with software engineering: SLOs, error budgets, toil reduction and incident response. Platform engineering builds internal self-service tools, the 'paved road', so product teams can build, deploy and run services without being infrastructure experts. They overlap; many companies use all three words for similar jobs.",
      followUp: "What is an error budget? (If the SLO is 99.9%, the 0.1% of allowed failure is a budget; when it is spent, slow releases and fix reliability.)" },
    { q: "How would you measure whether DevOps is working in a team?",
      a: "I use the four DORA metrics: deployment frequency, lead time for changes, change failure rate and time to restore service. The first two measure speed, the last two stability. I track trends, not targets to game, and pair them with reliability SLOs and developer feedback. For example, moving from monthly releases with a 30% failure rate to daily small releases with fast rollback usually improves all four.",
      followUp: "How could these metrics be gamed? (Splitting deploys to inflate frequency, not counting hotfixes as failures. Use them for learning, not for ranking people.)" }
  ];
})();
