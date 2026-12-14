/* ===== PROTOCOL COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0";
    if (v < 1) return Math.round(v * 1000) + " µs";
    if (v < 1000) return (v < 10 ? Math.round(v * 10) / 10 : Math.round(v)) + " ms";
    if (v < 60000) return (Math.round(v / 100) / 10) + " s";
    if (v < 3600000) return Math.round(v / 60000) + " min";
    return (Math.round(v / 360000) / 10) + " h";
  }
  window.COURSE = {
    title: "Network Protocols",
    current: "m1",
    storeKey: "protox-",
    types: { req: "Request / packet out", resp: "Reply / response", write: "Handshake / setup", hit: "Local work / success", fail: "Loss / error" },
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["link", "Link"], ["net", "Internet (IP)"], ["trans", "Transport"], ["sec", "Security"], ["app", "Application"]],
    groups: [["all", "All"], ["core", "Core"], ["net", "Network + transport"], ["sec", "Naming + security"], ["apps", "Web + apps"], ["final", "Debug + interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score, your teach-back and your Lab 1 timings in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try DNS, TTL, SYN, handshake, TLS, SNI, certificate, port, NAT, MTU, RTT, HTTP/2, 502 or keep-alive.",
    roadmap: [
      { id: "m1", n: "1", title: "The journey of one HTTPS request", group: "core", gist: "Layers and encapsulation, then one dashboard request through DNS, TCP, TLS 1.3 and HTTP/2, with every round trip counted", status: "active" },
      { id: "m2", n: "2", title: "Addresses: IP, subnets, DHCP, ARP and NAT", group: "net", gist: "How a laptop gets an address, finds the router, and shares one public IP; CIDR maths, private ranges, IPv6, ICMP and traceroute" },
      { id: "m3", n: "3", title: "TCP and UDP in depth", group: "net", gist: "Ports and sockets, the handshake and teardown, retransmission, flow and congestion control, head-of-line blocking, when UDP wins" },
      { id: "m4", n: "4", title: "DNS in depth", group: "sec", gist: "Record types, recursive vs authoritative, TTL and caching, CNAME chains, DNS over HTTPS, DNSSEC, and why 'it's always DNS'" },
      { id: "m5", n: "5", title: "TLS, certificates and HTTPS", group: "sec", gist: "The handshake byte by byte, certificate chains and PKI, SNI, session resumption and 0-RTT, mutual TLS between services" },
      { id: "m6", n: "6", title: "HTTP/1.1, HTTP/2, HTTP/3 and QUIC", group: "apps", gist: "Methods, status codes and caching headers, multiplexing, QUIC over UDP, proxies, load balancers and CDNs" },
      { id: "m7", n: "7", title: "Real-time protocols", group: "apps", gist: "WebSocket, Server-Sent Events, long polling, WebRTC and MQTT: when a dashboard should push instead of poll" },
      { id: "m8", n: "8", title: "Email protocols", group: "apps", gist: "SMTP relay, IMAP and POP3, SPF, DKIM and DMARC: one report email from send to inbox (pairs with your Graph email course). Protocols owns the wire (SMTP, IMAP, SPF, DKIM, DMARC); reading mail through Microsoft Graph is taught in the API course" },
      { id: "m9", n: "9", title: "Tunnels and secure access", group: "apps", gist: "SSH, VPNs (WireGuard, IPsec), SOCKS and HTTP proxies, firewalls, Wi-Fi security and 802.1X" },
      { id: "m10", n: "10", title: "Debugging toolkit and interview", group: "final", gist: "curl -v, dig, ping, traceroute, Wireshark; then 'what happens when you type a URL' as a 45-minute interview drill" }
    ],
    tracker: {
      rows: [
        ["Course", "Network protocols · 10 modules · started 20 Nov 2026"],
        ["Aim", "Read what happens on the wire well enough to debug slow or failing connections at work and to explain it in interviews"],
        ["Now", "Module 1 · The journey of one HTTPS request"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: time DNS, TCP, TLS and the first byte with curl and Python"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and lab timings set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
