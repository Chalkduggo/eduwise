/* ===== Python Module 1 visuals: file → tokens → AST → bytecode → run, and the list memory (scenes.js: stages, cells) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  var L = ["rate = 0.18", "prices = [120.0, 80.5, 99.5]", "total = sum(prices)", "with_tax = round(total*(1+rate),2)", "report = list(prices)", "report.append(354.0)", "print(…) ×2"];
  var ids = L.map(function (x, i) { return "L" + (i + 1); });
  function pos(f) { var o = {}; ids.forEach(function (id, i) { o[id] = f(i); }); return o; }
  var run = function (upTo) { return pos(function (i) { return i <= upTo ? 4 : 3; }); };
  var cls = function (upTo) { var o = {}; ids.forEach(function (id, i) { if (i < upTo) o[id] = "hit"; else if (i === upTo) o[id] = "write"; }); return o; };
  var raw = ["120.0", "80.5", "99.5", "", "", "", "", ""];
  M.viz = [{
    kind: "stages", title: "From file to running code", waitNote: "daily_sales.py", rows: L.map(function (t, i) { return { id: ids[i], label: ids[i] + " " + t.slice(0, 8), sub: t }; }),
    stages: [{ name: "Read", sub: "bytes → text" }, { name: "Tokenize", sub: "words and symbols" }, { name: "Parse", sub: "whole file → tree" }, { name: "Compile", sub: "tree → bytecode" }, { name: "Run", sub: "one line at a time" }],
    frames: [
      { at: 0, pos: pos(function () { return -1; }), cls: {}, note: "A Python file is not run top to bottom as text. It passes through four stages before line 1 executes." },
      { at: 2, pos: pos(function () { return 0; }), note: "The file is read as UTF-8 text." },
      { at: 3, pos: pos(function () { return 1; }), note: "The text is cut into 77 tokens: names, operators, numbers." },
      { at: 4, pos: pos(function () { return 2; }), note: "The WHOLE file is parsed first. A typo on line 9 stops the program before line 1 runs." },
      { at: 5, pos: pos(function () { return 3; }), note: "The tree becomes bytecode. Still no line has executed." },
      { at: 7, pos: run(0), cls: cls(0), note: "Now the virtual machine runs line 1: the name 'rate' is bound to a float object." },
      { at: 8, pos: run(1), cls: cls(1), note: "Line 2 builds a list object that holds three references." },
      { at: 9, pos: run(2), cls: cls(2), note: "'sum' is not in the script's own names, so Python finds it in builtins." },
      { at: 10, pos: run(3), cls: cls(3) },
      { at: 11, pos: run(4), cls: cls(4), note: "list(prices) builds a NEW list. The three float objects are shared." },
      { at: 12, pos: run(5), cls: cls(5) },
      { at: 13, pos: run(6), cls: cls(6), note: "print writes to stdout." },
      { at: 14, pos: pos(function () { return 4; }), cls: cls(7), note: "End of file: objects freed, exit code 0." }
    ]
  }, {
    kind: "cells", title: "Memory: two lists, shared floats", cells: raw, stride: 8, w: 54,
    frames: [
      { at: 0, note: "Eight slots of memory. Nothing is stored yet." },
      { at: 8, cells: raw, ptr: { prices: 0 }, mark: { 0: "write", 1: "write", 2: "write" }, note: "prices points to a list object holding three references, with one spare slot." },
      { at: 11, cells: ["120.0", "80.5", "99.5", "", "120.0", "80.5", "99.5", ""], ptr: { prices: 0, report: 4 }, mark: { 4: "write", 5: "write", 6: "write" }, note: "report is a second list: its own block, same three values. 'report is prices' is False." },
      { at: 12, cells: ["120.0", "80.5", "99.5", "", "120.0", "80.5", "99.5", "354.0"], ptr: { prices: 0, report: 4 }, mark: { 7: "hit" }, note: "append fills report's spare slot. prices is untouched: still three items." }
    ]
  }];
})();
