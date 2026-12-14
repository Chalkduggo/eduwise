/* ===== Logistics Module 2 visual: a pallet in, an order wave out, and the walking curve (scenes.js: lane + curve) ===== */
(function () {
  var M = window.COURSE.modules.m2;
  M.viz = [{
    kind: "lane", title: "One pallet in, 1,240 orders out", tmax: 36, minw: 1500, tfmt: function () { return ""; },
    lanes: ["Dock D3", "Receiving", "WMS", "Bins + racks", "Pickers", "Pack", "Dock D7", "Labour plan"],
    events: [
      { lane: 1, t0: 0.5, t1: 4, at: 1, cls: "req", label: "count vs ASN" },
      { lane: 2, t0: 4, t1: 7, at: 2, cls: "hit", label: "GRN 550 + 50 hold" },
      { lane: 2, t0: 7, t1: 10, at: 3, cls: "req", label: "directed put-away" },
      { lane: 3, t0: 10, t1: 13.5, at: 4, cls: "write", label: "scan bin + item" },
      { lane: 2, t0: 13.5, t1: 16.5, at: 5, cls: "req", label: "wave W-1130" },
      { lane: 4, t0: 16.5, t1: 20, at: 6, cls: "req", label: "batch of 25" },
      { lane: 4, t0: 20, t1: 23.5, at: 7, cls: "hit", label: "pick 64 · face 78" },
      { lane: 3, t0: 23.5, t1: 26.5, at: 8, cls: "write", label: "replen +150" },
      { lane: 5, t0: 26.5, t1: 30, at: 9, cls: "write", label: "put wall + carton" },
      { lane: 6, t0: 30, t1: 33, at: 10, cls: "write", label: "load 13:28" },
      { lane: 7, t0: 33, t1: 36, at: 11, cls: "hit", label: "21 pickers, 25 peak" }
    ],
    frames: [
      { at: 0, note: "Eight lanes, time left to right: the goods come in on the left, the orders leave on the right." },
      { at: 2, note: "Only counted, accepted stock becomes sellable: 550 available, 50 held." },
      { at: 4, note: "Two scans put the stock into the pick face next to the dock. The system now knows where it is." },
      { at: 5, note: "The wave is planned backwards from the 13:30 cut-off." },
      { at: 6, gone: true },
      { at: 7, gone: false, note: "The face fell below its minimum, so a replenishment task is created automatically." },
      { at: 8, note: "A forklift refills the face before the next batch arrives." },
      { at: 10, note: "The manifest is scanned at the dock: the parcels now belong to transport." },
      { at: 11, note: "Labour for the day: volume divided by a realistic rate, with a peak margin." }
    ]
  }, {
    kind: "curve", title: "Walking per order line as the wave gets bigger", xmax: 50, ymax: 8, xLabel: "orders per wave", yLabel: "metres per line",
    series: [{ name: "m per line", f: [[1, 7.6], [5, 2.7], [10, 1.6], [25, 0.8], [50, 0.4]], color: "#0a7e92" }],
    frames: [
      { at: 0, gone: true, show: [], n: 0, note: "" },
      { at: 6, gone: false, show: ["m per line"], n: 25, meter: { label: "wave of 25", value: "0.8 m per line" }, note: "Drag the marker back in your head: one order at a time walks 7.6 m per line, 10 orders 1.6 m, 25 orders 0.8 m. Early gains are big, later ones small." },
      { at: 7, gone: true }
    ]
  }];
  M.vizFail = { slotting: { 1: [
    { at: 0, gone: true, show: [], n: 0, note: "" },
    { at: 6, gone: false, show: ["m per line"], n: 1, meter: { label: "random slotting", value: "191 lines/h" }, note: "Fast movers far from the dock: the same tour walks much further, and a picker does 191 lines an hour instead of 283." },
    { at: 7, gone: true }
  ] } };
})();
