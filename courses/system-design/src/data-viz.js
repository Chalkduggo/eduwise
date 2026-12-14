/* ===== System Design Module 1 visual: one dashboard request across six layers, miss then hit (scenes.js kind: lane) ===== */
(function () {
  var M = window.COURSE.modules[window.COURSE.current];
  M.viz = [{
    kind: "lane", title: "Two requests for the same tile: slow, then fast", tmax: 30, minw: 2000, tfmt: function () { return ""; },
    lanes: ["Browser", "DNS", "Load balancer", "API server", "Redis cache", "Postgres"],
    events: [
      { lane: 1, t0: 0.5, t1: 2.5, at: 1, cls: "req", label: "A record?" },
      { lane: 1, t0: 2.5, t1: 4, at: 2, cls: "resp", label: "203.0.113.10" },
      { lane: 2, t0: 4, t1: 6, at: 3, cls: "req", label: "TLS" },
      { lane: 2, t0: 6, t1: 8, at: 4, cls: "req", label: "GET revenue" },
      { lane: 3, t0: 8, t1: 9.5, at: 5, cls: "req", label: "api-2" },
      { lane: 4, t0: 9.5, t1: 11, at: 6, cls: "req", label: "GET key" },
      { lane: 4, t0: 11, t1: 12.5, at: 7, cls: "fail", label: "MISS" },
      { lane: 5, t0: 12.5, t1: 15, at: 8, cls: "req", label: "SELECT sum" },
      { lane: 5, t0: 15, t1: 16.5, at: 9, cls: "resp", label: "30 rows" },
      { lane: 4, t0: 16.5, t1: 18, at: 10, cls: "write", label: "SET ttl 300" },
      { lane: 3, t0: 18, t1: 19, at: 11, cls: "resp", label: "200 OK" },
      { lane: 0, t0: 19, t1: 21, at: 12, cls: "resp", label: "tile 202 ms" },
      { lane: 0, t0: 22, t1: 23, at: 13, cls: "req", label: "same GET" },
      { lane: 4, t0: 23, t1: 24.2, at: 14, cls: "req", label: "GET key" },
      { lane: 4, t0: 24.2, t1: 25.5, at: 15, cls: "hit", label: "HIT" },
      { lane: 0, t0: 25.5, t1: 27, at: 16, cls: "resp", label: "tile 33 ms" }
    ],
    frames: [
      { at: 0, note: "Time runs left to right, one lane per layer. Watch how far the first request travels, and how short the second one is." },
      { at: 2, note: "DNS turns the name into an address. The answer is cached for 300 seconds, so repeat visitors skip this." },
      { at: 5, note: "The load balancer picks one of three identical API servers (least connections)." },
      { at: 7, note: "The cache is asked first and says MISS: nobody has asked for this tile in the last five minutes." },
      { at: 9, note: "Only now does the request reach the database. This is the slow, expensive part." },
      { at: 10, note: "The API stores the answer in the cache before replying, so the next person will not pay the cost." },
      { at: 12, note: "The first analyst waits about 202 ms in total." },
      { at: 15, note: "The second request stops at the cache lane. The database lane stays empty." },
      { at: 16, note: "About 33 ms: six times faster, and the database did no work." }
    ]
  }];
})();
