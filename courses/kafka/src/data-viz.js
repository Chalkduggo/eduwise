/* ===== Kafka Module 1 visual: one heartbeat across brokers, processor and lake sink (scenes.js kind: lane) ===== */
(function () {
  var M = window.COURSE.modules[window.COURSE.current];
  M.viz = [{
    kind: "lane", title: "One heartbeat, six workers", tmax: 20, tfmt: function (t) { return ""; },
    lanes: ["Collector API", "Broker 1 (leader)", "Broker 2", "Broker 3", "Stream processor", "Lake sink"],
    events: [
      { lane: 0, t0: 1, t1: 3, at: 2, cls: "req", label: "produce" },
      { lane: 1, t0: 3, t1: 5, at: 3, cls: "write", label: "append" },
      { lane: 2, t0: 4, t1: 6, at: 3, cls: "write", label: "copy" },
      { lane: 3, t0: 4.6, t1: 6.6, at: 4, cls: "write", label: "copy" },
      { lane: 1, t0: 6.6, t1: 8.6, at: 5, cls: "hit", label: "ack" },
      { lane: 4, t0: 8.2, t1: 10.2, at: 6, cls: "req", label: "fetch" },
      { lane: 1, t0: 10.2, t1: 12.4, at: 7, cls: "resp", label: "500 recs" },
      { lane: 4, t0: 11, t1: 13, at: 8, cls: "write", label: "window" },
      { lane: 4, t0: 13.2, t1: 15.2, at: 9, cls: "hit", label: "commit" },
      { lane: 5, t0: 12, t1: 14.4, at: 12, cls: "wait", label: "behind" },
      { lane: 1, t0: 14.6, t1: 16.6, at: 13, cls: "resp", label: "same rec" },
      { lane: 5, t0: 15, t1: 17, at: 14, cls: "write", label: "parquet" },
      { lane: 5, t0: 17.2, t1: 19.2, at: 15, cls: "hit", label: "commit" }
    ],
    frames: [
      { at: 0, note: "Time runs left to right. Each worker is a lane. The broker log is the only thing everyone shares." },
      { at: 3, note: "The leader appends first. Followers copy the same bytes." },
      { at: 5, note: "The producer is told 'saved' only after every in-sync replica has the record." },
      { at: 7, note: "The processor reads from its own position (offset), not from a queue that deletes messages." },
      { at: 9, note: "It commits its offset after writing the result. Commit first and a crash would lose data." },
      { at: 12, note: "The lake sink is a separate group with its own offset: it can lag without hurting the live wall." },
      { at: 15, note: "Two readers, two speeds, one log. The event stays in Kafka until its retention ends." }
    ]
  }];
})();
