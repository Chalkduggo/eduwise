/* ===== DATABASE COURSE DATA: config, roadmap, tracker (part A) ===== */
(function () {
  var DAY = 86400000, BASE = (19 * 3600 + 42 * 60) * 1000; /* scene clock starts 19:42:00.000 on a weekday evening */
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = "0" + n; return n; }
  window.COURSE = {
    title: "Database Management",
    current: "f1",
    storeKey: "dbx-",
    types: { req: "Read / request", resp: "Response", write: "Write", hit: "Batch copy (ETL)", fail: "Failure" },
    fmtDur: function (v) {
      v = v || 0;
      if (v < 1) return (Math.round(v * 10) / 10) + " ms";
      if (v < 1000) return Math.round(v) + " ms";
      if (v < 60000) return (Math.round(v / 100) / 10) + " s";
      if (v < 3600000) return Math.round(v / 60000) + " min";
      return (Math.round(v / 360000) / 10) + " h";
    },
    fmtAt: function (v) {
      var t = BASE + (v || 0), d = Math.floor(t / DAY), r = t % DAY;
      return (d ? "Day " + (d + 1) + " " : "") + pad(Math.floor(r / 3600000)) + ":" + pad(Math.floor(r / 60000) % 60) + ":" + pad(Math.floor(r / 1000) % 60) + "." + pad(Math.floor(r) % 1000, 3);
    },
    layers: [["all", "All"], ["app", "App"], ["oltp", "Relational"], ["nosql", "NoSQL"], ["olap", "Analytics"]],
    groups: [["all", "All"], ["p1", "Foundations"], ["sql", "SQL engines"], ["nosql", "NoSQL"], ["final", "Interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Sessions open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next session\". The new session is added to this same Explorer, and earlier sessions stay playable as revision notes.",
    searchHint: "No match. Try DBMS, OLTP, OLAP, page, WAL, document, key-value, warehouse or vector.",
    roadmap: [
      { id: "f1", n: "1.1", title: "What a database is, and the landscape", group: "p1", gist: "Data, database, DBMS; files vs databases; client, server, database; OLTP vs OLAP; every database type on one map", status: "active" },
      { id: "f2", n: "1.2", title: "Data modelling", group: "p1", gist: "Entities, attributes, 1:1, 1:N, N:M, keys, ER diagrams, 1NF to 3NF, denormalizing on purpose" },
      { id: "f3", n: "1.3", title: "Inside a DBMS", group: "p1", gist: "Pages and storage, B-tree and hash indexes, parsing and planning, buffer cache, write-ahead log, crash recovery" },
      { id: "f4", n: "1.4", title: "Transactions and concurrency", group: "p1", gist: "ACID, isolation levels, locks, deadlocks, dirty, non-repeatable and phantom reads, CAP, BASE" },
      { id: "f5", n: "1.5", title: "Scale and reliability", group: "p1", gist: "Replication, partitioning and sharding, backups and restore, high availability, RPO, RTO, DR" },
      { id: "f6", n: "1.6", title: "Security, operations, choosing a DB", group: "p1", gist: "Auth, roles, least privilege, encryption, injection, monitoring, decision framework, full cheat sheet" },
      { id: "p2", n: "P2", title: "PostgreSQL in depth (10 sessions)", group: "sql", gist: "SQL from SELECT to window functions, MVCC, indexes and EXPLAIN, JSONB, pgvector, administration" },
      { id: "p3", n: "P3", title: "MySQL, as differences (6 sessions)", group: "sql", gist: "InnoDB, dialect differences, clustered indexes, gap locks, binlog and replication, Postgres vs MySQL" },
      { id: "p4", n: "P4", title: "MongoDB (8 sessions)", group: "nosql", gist: "Documents and BSON, CRUD, queries, aggregation pipeline, schema patterns, indexes, replica sets, sharding" },
      { id: "p5", n: "P5", title: "Redis (6 sessions)", group: "nosql", gist: "In-memory model, data structures, caching patterns, persistence, streams, Lua, Sentinel and Cluster" },
      { id: "p6", n: "P6", title: "Consolidation and interviews (4 sessions)", group: "final", gist: "Big comparison, polyglot persistence, 5 scenario drills, mock interview, capstone" }
    ],
    tracker: {
      rows: [
        ["Course", "Database management · 6 prompts, 40 sessions · started 19 Nov 2026"],
        ["Now", "Prompt 1 Foundations · Session 1.1 of 6"],
        ["Sessions done", "0 of 40"],
        ["Hands-on labs", "0 of 1 · Lab 1.1: a file breaks, a real database server does not"],
        ["Quizzes", "None taken · Quiz 1.1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every session from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next session."
    },
    modules: {}
  };
})();
