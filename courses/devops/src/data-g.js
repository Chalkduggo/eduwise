/* ===== Session 0: compare tables, hands-on lab, quiz (part G) ===== */
(function () {
  var M = window.COURSE.modules.s0;

  M.compare = {
    grid: {
      title: "Who owns which stage in a DevOps team",
      sub: "Leads = accountable; Helps = contributes. Typical, varies by company.",
      lab: { Y: "Leads", S: "Helps", P: "·" },
      layers: ["Plan", "Code", "Build", "Test", "Release", "Deploy", "Operate", "Monitor"],
      cols: ["PM", "Frontend", "Backend", "Data eng", "QA", "Security", "DevOps / SRE"],
      cells: [
        ["Y", "S", "S", "S", "S", "S", "S"],
        ["P", "Y", "Y", "Y", "S", "S", "P"],
        ["P", "S", "S", "S", "P", "S", "Y"],
        ["P", "Y", "Y", "Y", "Y", "S", "S"],
        ["Y", "S", "S", "S", "S", "S", "S"],
        ["P", "S", "S", "S", "P", "P", "Y"],
        ["P", "S", "Y", "Y", "P", "S", "Y"],
        ["S", "S", "Y", "Y", "P", "S", "Y"]
      ],
      note: "Notice developers lead or help on Operate and Monitor: that is the DevOps shift. In the old model those two rows were Ops only, and Dev's rows stopped at Test."
    },
    tables: [
      { title: "Who does what in software",
        head: ["Role", "Main job", "Restaurant", "Daily tools", "In DataFlow Studio"],
        rows: [
          ["Product manager", "Decide what to build and why; measure outcomes", "Manager choosing the menu", "Jira, Linear, Amplitude, docs", "Turns tenant asks into tickets"],
          ["Frontend developer", "Screens and interactions users touch", "Dining room", "React, TypeScript, CSS, browser devtools", "Jobs page, schedule picker"],
          ["Backend developer", "APIs, business rules, data access, security checks", "Kitchen", "Python (FastAPI), Node, Java, SQL", "Scheduler, tenant checks, APIs"],
          ["Full-stack developer", "Both of the above", "Cook who also waits tables", "All of the above", "You, with Claude Code"],
          ["Data engineer", "Pipelines, models, data quality", "Supply chain + back office", "SQL, Python, Spark, Fabric, Airflow, dbt", "ETL transforms per tenant"],
          ["QA / SDET", "Test strategy, automation, exploratory testing", "Head chef tasting", "pytest, Playwright, Cypress", "Tests that tenant data never mixes"],
          ["Security engineer", "Access, secrets, vulnerabilities, compliance", "Locks, fire code, food safety", "Scanners, Key Vault, IAM, SIEM", "Secret scanning, least privilege"],
          ["DevOps / platform engineer", "Pipelines, environments, IaC, the paved road", "Building + logistics", "GitHub Actions, Docker, Terraform, cloud", "CI/CD, hosting, backups"],
          ["SRE", "Reliability: SLOs, alerts, incidents, capacity", "Safety officer + fire drills", "Prometheus, Grafana, on-call tools", "06:15 report SLO, on-call"]
        ] },
      { title: "Dev vs Ops before DevOps, and with DevOps",
        head: ["Aspect", "Siloed Dev and Ops (old)", "DevOps"],
        rows: [
          ["Goal", "Dev: ship features. Ops: keep it stable (avoid change)", "One shared goal: deliver value safely"],
          ["Release size", "Hundreds of changes per release", "A few changes per deploy"],
          ["Release frequency", "Monthly to yearly", "Weekly to many times a day"],
          ["How code reaches prod", "Zip + document, manual steps, Friday night", "Pipeline: build, test, scan, deploy automatically"],
          ["Environments", "Dev laptop, test and prod all differ", "Same container image everywhere; infra as code"],
          ["Who is on-call", "Ops only", "The team that built the service"],
          ["After an incident", "Find who to blame", "Blameless postmortem, fix the system"],
          ["Feedback", "Customer complaints, weeks later", "Monitoring and alerts, minutes later"]
        ] },
      { title: "A short history of DevOps",
        head: ["Year", "What happened", "Why it matters"],
        rows: [
          ["2001", "Agile Manifesto", "Faster, iterative development, but operations was left out"],
          ["2006", "Amazon CTO Werner Vogels: 'You build it, you run it'", "Developers owning production"],
          ["2008", "Andrew Shafer and Patrick Debois discuss 'Agile Infrastructure' (Agile conference, Toronto)", "Agile ideas applied to operations"],
          ["2009", "Flickr talk '10+ Deploys per Day: Dev and Ops Cooperation' (Allspaw, Hammond); first DevOpsDays in Ghent", "The word 'DevOps' is born"],
          ["2013", "The Phoenix Project (novel); Docker released", "DevOps goes mainstream; containers fix 'works on my machine'"],
          ["2014", "Kubernetes open-sourced by Google; State of DevOps research grows", "Container orchestration; measuring delivery"],
          ["2016", "Google's Site Reliability Engineering book; The DevOps Handbook", "SRE practices become public"],
          ["2018", "Accelerate (Forsgren, Humble, Kim); Google acquires DORA", "The four key metrics become the standard"],
          ["2020s", "Platform engineering, DevSecOps, GitOps, AI-assisted coding", "More automation; more need for guardrails"]
        ] },
      { title: "DevOps vs SRE vs platform engineering",
        head: ["", "DevOps", "SRE", "Platform engineering"],
        rows: [
          ["What it is", "Culture + practices", "An engineering discipline for reliability", "A team building internal tools"],
          ["Focus", "Flow from idea to production", "Reliability, SLOs, incidents", "Developer self-service"],
          ["Key words", "CI/CD, automation, collaboration", "SLO, error budget, toil, on-call", "Paved road, templates, internal platform"],
          ["Typical interview ask", "Pipeline design, deploy strategy", "Debug an outage, set SLOs", "Design a self-service deploy for 50 teams"]
        ] },
      { title: "DORA's four key metrics",
        head: ["Metric", "Question it answers", "Speed or stability", "Strong team (E.G.)", "Struggling team (E.G.)"],
        rows: [
          ["Deployment frequency", "How often do we ship to production?", "Speed", "On demand, several a day", "Monthly or less"],
          ["Lead time for changes", "Commit to running in production?", "Speed", "Under a day", "One to six months"],
          ["Change failure rate", "What share of deploys cause a problem?", "Stability", "Around 5% or lower", "Well above 30%"],
          ["Time to restore service", "How fast do we recover?", "Stability", "Under an hour", "Over a week"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 0 · Your laptop, a tiny ETL job, a first commit, a real pipeline",
    time: "about 30 minutes · cost ₹0 (all local and free; a free GitHub account for step 8)",
    intro: "You will run the lifecycle in miniature on your own computer: write a small Python ETL job (Code), run it (Operate), see a 'works on my machine' failure, save it with Git (Code), and read a real CI pipeline on GitHub (Build and Test). Commands are shown for Windows PowerShell; Mac differences are noted.",
    steps: [
      { t: "Open a terminal", body: "A terminal is a text window where you type commands. Windows: press Start, type Terminal (or PowerShell), press Enter. Mac: press Cmd+Space, type Terminal, press Enter.",
        out: "PS C:\\Users\\suman>      (Windows)\nsuman@MacBook ~ %        (Mac)",
        fix: "Any window with a blinking cursor after a > or % is fine. The name and folder will be yours." },
      { t: "Check that Git and Python are installed", body: "Git records changes; Python runs your ETL. On Mac use python3 instead of python.",
        code: "git --version\npython --version",
        out: "git version 2.47.1.windows.1     (any 2.28 or newer is fine)\nPython 3.12.7                     (3.10 or newer is fine)",
        fix: "'not recognized' on Windows: run  winget install --id Git.Git -e --source winget  and  winget install --id Python.Python.3.12 -e , then close and reopen the terminal. If 'python' opens the Microsoft Store, use  py  instead of python. Mac: run  xcode-select --install  for Git, and install Python from python.org." },
      { t: "Make a project folder", body: "mkdir makes a directory (folder); cd moves into it.",
        code: "mkdir dataflow-lab\ncd dataflow-lab",
        out: "PS C:\\Users\\suman\\dataflow-lab>",
        fix: "'already exists': the folder is there from an earlier try. Just run  cd dataflow-lab ." },
      { t: "Create the raw data (Extract)", body: "Open a new file in Notepad (Mac: nano), paste the six lines of play events, save and close. Tenant 17 is StreamCo; tenant 18 is a different customer whose data must NOT appear in StreamCo's report.",
        code: "notepad events.csv        # Mac: nano events.csv\n\ntenant_id,region,watch_seconds\n17,West Bengal,5400\n17,Maharashtra,3600\n17,West Bengal,1800\n18,Karnataka,7200\n17,Maharashtra,1200\n17,Delhi,2400",
        out: "Notepad asks 'Do you want to create a new file?' · click Yes, paste, Ctrl+S, close.\nMac nano: paste, Ctrl+O, Enter, Ctrl+X.",
        fix: "If Windows saved it as events.csv.txt, rename it: Rename-Item events.csv.txt events.csv . Check with  dir  (Mac: ls)." },
      { t: "Write and run the ETL job (Transform + Load to screen)", body: "Create etl.py the same way and paste the code. It reads events, keeps only tenant 17, converts seconds to minutes and sums by region.",
        code: "notepad etl.py            # Mac: nano etl.py\n\nimport csv\nfrom collections import defaultdict\n\nTENANT = \"17\"  # StreamCo\ntotals = defaultdict(float)\n\nwith open(\"events.csv\", newline=\"\", encoding=\"utf-8-sig\") as f:\n    for row in csv.DictReader(f):\n        if row[\"tenant_id\"] == TENANT:\n            totals[row[\"region\"]] += int(row[\"watch_seconds\"]) / 60\n\nfor region, minutes in sorted(totals.items(), key=lambda x: -x[1]):\n    print(f\"{region:<14}{minutes:>8.1f} min\")\n\n# then run it:\npython etl.py             # Mac: python3 etl.py",
        out: "West Bengal      120.0 min\nMaharashtra       80.0 min\nDelhi             40.0 min",
        fix: "FileNotFoundError: you are not in dataflow-lab (run cd dataflow-lab) or the CSV has a .txt ending. KeyError 'tenant_id': the first line of the CSV has a typo. IndentationError: the lines inside 'with' and 'for' must be indented with spaces exactly as shown. Karnataka appearing means the tenant filter line is missing: that would be a data leak between tenants." },
      { t: "See 'works on my machine' happen", body: "Imagine production has a library your laptop lacks, or the other way round. Ask Python for pandas, a library many ETL jobs use.",
        code: "python -c \"import pandas; print(pandas.__version__)\"",
        out: "Either:  ModuleNotFoundError: No module named 'pandas'\nOr:      2.2.3   (some version number)",
        fix: "Nothing to fix, this is the lesson. Your result depends on what happens to be installed on THIS machine. A colleague or a server may get the other result, or a different version with different behaviour. Session 3 (Docker) packs the exact libraries with the code so every machine gets the same answer." },
      { t: "Save it with Git (your first commit)", body: "Tell Git who you are (once per computer), start a repository, stage the two files and commit.",
        code: "git config --global user.name \"Your Name\"\ngit config --global user.email \"you@example.com\"\ngit init -b main\ngit add events.csv etl.py\ngit commit -m \"DATA-95 first regional watch-time ETL\"\ngit log --oneline",
        out: "Initialized empty Git repository in .../dataflow-lab/.git/\n[main (root-commit) 51c9328] DATA-95 first regional watch-time ETL\n 2 files changed, 20 insertions(+)\n 51c9328 (HEAD -> main) DATA-95 first regional watch-time ETL\n(your 7-character hash will differ)",
        fix: "'Author identity unknown': run the two git config lines. 'unknown switch b': your Git is older than 2.28, update it (step 2). 'nothing added to commit': you are in the wrong folder or the file names differ; run git status to see." },
      { t: "Read a real CI pipeline", body: "Create a free GitHub account at github.com if you do not have one (you need it for Session 2). Then open a large open-source data project's pipeline runs: github.com/pandas-dev/pandas/actions . Click any run, then any job, then expand a step.",
        out: "A list of workflow runs with green ticks (passed) and red crosses (failed). Inside a job: steps like 'Checkout', 'Set up Python', 'Run tests', each with its log.",
        fix: "If logs say 'Sign in to view logs', sign in. You can also open the repo's .github/workflows folder to see the YAML files that define those pipelines." },
      { t: "Map DataFlow Studio's lifecycle", body: "In a note, write the 8 stages and, for each, who does it today for DataFlow Studio and with what tool (it may be 'me + Claude Code' or 'nothing yet'). Mark the stages that are manual. This becomes your plan for the course.",
        out: "E.G.  Plan: me, Notion · Code: me + Claude Code · Build: nothing yet · Test: manual clicking · Release/Deploy: manual · Operate: ? · Monitor: nothing yet",
        fix: "Blank stages are fine and honest. They are exactly what Sessions 2 to 10 fill in." },
      { t: "Clean-up check", body: "This lab created nothing in the cloud, so there is nothing to switch off and no bill. Keep the dataflow-lab folder: Session 2 pushes it to GitHub. Make this check a habit now, because from Session 3 (Docker) and Session 5 (Cloud) every lab leaves things running that cost money or disk until you remove them.",
        code: "cd ..\ngit -C dataflow-lab status          # should say: nothing to commit, working tree clean\n\n# Only if you want to start the lab again from zero:\nRemove-Item -Recurse -Force dataflow-lab     # Mac: rm -rf dataflow-lab",
        out: "On branch main\nnothing to commit, working tree clean",
        fix: "'Changes not staged': you edited a file after the commit. Either commit it (git add . then git commit -m \"...\") or undo it with git restore <file>.\nThe git config name and email you set are global and stay on this computer. That is intended: every later session uses them." }
    ],
    done: "Send in chat: (1) your git and Python versions, (2) your ETL output, (3) what the pandas check printed, (4) your 8-stage lifecycle map for DataFlow Studio. Keep the dataflow-lab folder: Session 2 pushes it to GitHub."
  };

  M.quiz = { pass: 4, items: [
    { q: "A team deploys every 3 months, and each release has about 400 changes. A release breaks reporting. Why is this hard to fix quickly?",
      options: ["Because the servers are old", "Because finding which of 400 changes caused it, and rolling back without losing the other 399, is slow", "Because QA did not work hard enough"], answer: 1,
      explain: "Batch size is the root problem. Small, frequent changes make the cause obvious and rollback cheap. Blaming QA or hardware misses the system issue." },
    { q: "Which statement about DevOps is most accurate?",
      options: ["DevOps means buying tools like Jenkins and Kubernetes", "DevOps is the Ops team renamed", "DevOps is shared ownership of building and running software, backed by automation and measurement"], answer: 2,
      explain: "Tools support DevOps but are not DevOps. Renaming Ops without changing who owns production keeps the old silo." },
    { q: "Every passing change is ready to release, but a person clicks 'Deploy' to send it to production. This is...",
      options: ["Continuous integration only", "Continuous delivery", "Continuous deployment"], answer: 1,
      explain: "Continuous delivery keeps every change releasable with a manual go-ahead. Continuous deployment removes the click. CI is the build-and-test part before both." },
    { q: "Which pair are the two STABILITY metrics among DORA's four keys?",
      options: ["Deployment frequency and lead time for changes", "Change failure rate and time to restore service", "Uptime and CPU usage"], answer: 1,
      explain: "Frequency and lead time measure speed. Change failure rate and time to restore measure stability. Uptime and CPU are useful, but they are not DORA's four." },
    { q: "Your Python ETL works on your laptop but gives slightly different numbers on the server, where someone installed libraries by hand. Best DevOps fix?",
      options: ["Ask the server admin to copy your laptop's settings", "Pin exact library versions and run the same packaged image (container) everywhere, built by the pipeline", "Run the job on your laptop every morning instead"], answer: 1,
      explain: "Pinned dependencies plus one artifact built by the pipeline make every environment identical. Hand-copied settings drift again, and your laptop is not a production server." }
  ] };
})();
