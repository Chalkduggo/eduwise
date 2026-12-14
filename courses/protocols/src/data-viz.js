/* ===== Protocols visual: one page load as a ladder of who talks to whom (scenes.js kind: lane) ===== */
(function () {
  var M = window.COURSE.modules[window.COURSE.current];
  var E = [[0, "parse URL", "req", 1], [1, "DNS?", "req", 2], [1, "NAT", "write", 3], [2, "ask NS", "req", 4], [3, "A record", "resp", 5], [2, "answer", "resp", 6], [0, "SYN", "write", 7], [4, "SYN-ACK", "write", 8], [0, "ACK+Hello", "write", 9], [4, "ServerHello", "write", 10], [0, "verify", "hit", 11], [0, "GET", "req", 12], [5, "to API", "req", 13], [5, "200 OK", "resp", 14], [4, "to client", "resp", 15], [0, "render", "hit", 16]];
  M.viz = [{
    kind: "lane", title: "One page load, as a ladder", tmax: 36, minw: 1300, tfmt: function () { return ""; },
    lanes: ["Browser + OS", "Wi-Fi router (NAT)", "DNS resolver", "Authoritative DNS", "Load balancer", "API server"],
    events: E.map(function (e, i) { var t0 = 0.5 + i * 2.2; return { lane: e[0], t0: t0, t1: t0 + 2.05, at: e[3], cls: e[2], label: e[1] }; }),
    frames: [
      { at: 0, note: "Every protocol has a speaker and a listener. Read each box left to right as one message." },
      { at: 2, note: "First, find the address: the name has to become an IP number." },
      { at: 5, note: "The authoritative server owns the answer. The resolver remembers it for the TTL." },
      { at: 7, note: "Three messages (SYN, SYN-ACK, ACK) open a TCP connection. Each costs a round trip." },
      { at: 10, note: "TLS 1.3 piggybacks on that handshake: the server proves who it is and both sides agree on keys." },
      { at: 12, note: "Only now is the actual HTTP request sent, already encrypted." },
      { at: 14, note: "The server's answer is compressed JSON; the browser draws the tile." }
    ]
  }];
})();
