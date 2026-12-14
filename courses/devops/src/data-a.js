/* ===== DEVOPS COURSE DATA: config, roadmap, tracker, Session 0 core (part A) ===== */
(function () {
  var DAY = 86400000, BASE = 10 * 3600000; /* scene clock starts Monday 10:00 IST */
  var DN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  function pad(n) { n = String(n); return n.length < 2 ? "0" + n : n; }
  window.COURSE = {
    title: "DevOps",
    current: "s0",
    storeKey: "dvx-",
    types: { req: "Request / hand-off", resp: "Feedback / response", write: "Code or data written", hit: "Automation (build, test, deploy)", fail: "Failure" },
    fmtDur: function (v) {
      v = v || 0;
      if (v < 60000) return Math.round(v / 1000) + " s";
      if (v < 3600000) return Math.round(v / 60000) + " min";
      if (v < DAY) return (Math.round(v / 360000) / 10) + " h";
      if (v < 7 * DAY) return (Math.round(v / (DAY / 10)) / 10) + " d";
      return (Math.round(v / (7 * DAY / 10)) / 10) + " wk";
    },
    fmtAt: function (v) {
      var t = BASE + (v || 0), d = Math.floor(t / DAY), r = t % DAY, w = Math.floor(d / 7);
      return (w ? "W" + (w + 1) + " " : "") + DN[d % 7] + " " + pad(Math.floor(r / 3600000)) + ":" + pad(Math.floor(r / 60000) % 60);
    },
    layers: [["all", "All"], ["people", "People"], ["code", "Code"], ["auto", "Automation"], ["run", "Run"]],
    groups: [["all", "All"], ["base", "Foundations"], ["build", "Build and ship"], ["run", "Run at scale"], ["career", "Capstone + interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Sessions open one at a time. Finish this one, take the 5-question quiz, and tell me your score in chat, then say \"next\". The new session is added to this same Explorer, and earlier sessions stay playable as revision notes.",
    searchHint: "No match. Try DevOps, CI, pipeline, SRE, silo, DORA or lifecycle.",
    roadmap: [
      { id: "s0", n: "0", title: "The big picture", group: "base", gist: "Software lifecycle, who does what, Dev vs Ops, why DevOps exists", status: "active" },
      { id: "s1", n: "1", title: "Linux and networking foundations", group: "base", gist: "Terminal, files, permissions, processes, IP, DNS, ports, HTTP(S), load balancer, firewall" },
      { id: "s2", n: "2", title: "Git and GitHub", group: "base", gist: "Commits, branches, merging, pull requests, branching strategies, conflicts" },
      { id: "s3", n: "3", title: "Docker", group: "build", gist: "Images, containers, Dockerfile, volumes, networks, Compose; containerise a Python ETL job" },
      { id: "s4", n: "4", title: "CI/CD", group: "build", gist: "Pipelines, GitHub Actions in depth, secrets, rolling, blue-green, canary" },
      { id: "s5", n: "5", title: "Cloud for DevOps", group: "build", gist: "Compute, storage, networking, IAM; Azure first, AWS mapping table" },
      { id: "s6", n: "6", title: "Infrastructure as Code: Terraform", group: "build", gist: "Providers, resources, state, variables, modules, plan, apply, destroy, remote state" },
      { id: "s7", n: "7", title: "Kubernetes", group: "run", gist: "Pods, deployments, services, ingress, config, scaling, health checks; when NOT to use it" },
      { id: "s8", n: "8", title: "Monitoring and observability", group: "run", gist: "Logs, metrics, traces, alerts, dashboards, incidents, SLIs and SLOs" },
      { id: "s9", n: "9", title: "DevSecOps", group: "run", gist: "Secrets, dependency and image scanning, least privilege, checklist for AI-written code" },
      { id: "s10", n: "10", title: "Multi-tenant SaaS hosting", group: "run", gist: "Tenant isolation, row-level security, job queues, sandboxed runners, cost, backups, DR" },
      { id: "s11", n: "11", title: "Capstone: ship DataFlow Studio", group: "career", gist: "Git, Docker, CI/CD, Terraform and cloud, end to end on free tiers" },
      { id: "s12", n: "12", title: "Interview prep", group: "career", gist: "50 scenarios, system-design questions, troubleshooting drills, mock interview" }
    ],
    tracker: {
      rows: [
        ["Course", "DevOps from zero · 13 sessions (0 to 12) · started 19 Nov 2026"],
        ["Sessions done", "0 of 13 · Session 0 in progress"],
        ["Hands-on labs", "0 of 1 · Lab 0: your laptop, a tiny ETL script, a first commit, a real pipeline"],
        ["Quizzes", "None taken · Quiz 0 (5 questions) is in the Teach panel"],
        ["Exercises reviewed", "0 · send your answers in chat for feedback"]
      ],
      weak: ["Not measured yet. Your quiz score and exercise answers set the baseline."],
      note: "Updated after every session from your actual answers, not guesses. Under 4 of 5 on a quiz means I re-teach the weak part before \"next\"."
    },
    modules: {}
  };
})();
