/* ===== DSA Module 1 visuals: memory cells + pointers, and the growth curves (scenes.js kinds: cells, curve) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  var raw = ["4812", "1093", "7740", "2265", "9031", "3318", "5527", "6104"];
  var sorted = raw.slice().sort();
  var cellFrames = [
    { at: 0, cells: raw, note: "An array is a row of equal-sized boxes in RAM. Every id sits right next to the previous one." },
    { at: 3, ptr: { base: 0 }, note: "A list stores one thing: where the first box is (the base address). The rest is arithmetic." },
    { at: 4, ptr: { "orders[5]": 5 }, mark: { 5: "hit" }, meter: { label: "boxes touched", value: 1 }, note: "orders[5] = base + 5 × 8 bytes. One jump, no walking past boxes 0 to 4: that is O(1)." },
    { at: 5, ptr: { scan: 7 }, mark: { 0: "fail", 1: "fail", 2: "fail", 3: "fail", 4: "fail", 5: "fail", 6: "fail", 7: "fail" }, meter: { label: "comparisons for ONE order", value: "up to 50,000" }, note: "Idea A: for every order, walk the whole blocklist. 2,000,000 × 50,000 = 10^11 steps." },
    { at: 7, cells: sorted, ptr: {}, mark: {}, meter: null, note: "Idea B: sort the blocklist once so every id has a known neighbour on each side." },
    { at: 8, ptr: { lo: 4, mid: 4, hi: 7 }, win: [4, 7], mark: { 4: "hit" }, meter: { label: "comparisons", value: 3 }, note: "Look in the middle, throw away half. 8 boxes need 3 looks; 50,000 boxes need about 16." },
    { at: 9, cells: ["", "2265", "", "", "4812", "1093", "", "9031"], chains: { 4: ["7740"] }, ptr: {}, mark: {}, win: null, meter: null, noaddr: true, note: "Idea C: the id itself decides the box (id mod 8 here). Two ids in one box make a short chain." },
    { at: 10, ptr: { hash: 4 }, mark: { 4: "hit" }, meter: { label: "boxes touched", value: 1 }, note: "4812 mod 8 = 4: jump straight to box 4, compare once, done. Average O(1), whatever the size." },
    { at: 12, cells: ["4812", "7740", "1093", "", "", "", "", ""], chains: {}, ptr: { next: 3 }, mark: { 0: "write", 1: "write", 2: "write" }, meter: { label: "flagged so far", value: 3 }, note: "Matches are appended to a growing array; when it fills, it doubles. Amortised O(1) per append." }
  ];
  var collide = cellFrames.slice(0, 6).concat([
    { at: 9, cells: ["", "", "", "", "4812", "", "", ""], chains: { 4: ["1093", "7740", "2265", "9031", "3318", "5527", "6104"] }, ptr: {}, mark: {}, win: null, meter: null, noaddr: true, note: "A broken __hash__ sends every id to the same box: one box, one very long chain." },
    { at: 10, ptr: { hash: 4 }, mark: { 4: "fail" }, meter: { label: "comparisons", value: "up to 50,000" }, note: "Every lookup now walks the chain. The hash set quietly became the slow list again: O(n)." }
  ]);
  var curveSeries = [
    { name: "O(1)", f: "1", color: "#1b8a4b" }, { name: "O(log n)", f: "logn", color: "#0a8fa8" }, { name: "O(n)", f: "n", color: "#6a5acd" },
    { name: "O(n log n)", f: "nlogn", color: "#d98200" }, { name: "O(n²)", f: "n2", color: "#d4403a" }];
  var curveFrames = [
    { at: 0, n: 0, show: ["O(n)"], note: "Cost against input size. Press play and watch which curve runs away." },
    { at: 2, n: 4, show: ["O(n)", "O(n²)"], meter: { label: "orders (scaled)", value: "n" }, note: "Small inputs hide the difference. At n = 4, every curve is cheap." },
    { at: 5, n: 20, show: ["O(n)", "O(n²)"], note: "At n = 20 the nested scan (O(n²)) is already 20× the single pass. At 2 million orders it is 2 million × worse." },
    { at: 6, n: 20, show: null, note: "All five growth rates side by side. The flat green line is the hash lookup." },
    { at: 8, n: 20, show: ["O(log n)", "O(n)", "O(n log n)"], note: "Binary search is the teal curve: it barely rises, but needs the list sorted first (the n log n price)." },
    { at: 10, n: 20, show: ["O(1)", "O(log n)"], note: "Hash lookup is the flat line: cost does not depend on how many ids are stored." }
  ];
  M.viz = [
    { kind: "cells", title: "Memory: boxes and pointers", cells: raw, frames: cellFrames },
    { kind: "curve", title: "Cost vs input size", xmax: 20, ymax: 400, xLabel: "input size n (scaled down)", yLabel: "steps", series: curveSeries, frames: curveFrames }
  ];
  M.vizFail = { collide: { 0: collide } };
})();
