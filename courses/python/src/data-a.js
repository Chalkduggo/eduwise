/* ===== PYTHON COURSE: config, roadmap, tracker (part A) ===== */
(function () {
  function fmt(v) {
    v = v || 0;
    if (v === 0) return "0";
    if (v < 0.001) return Math.max(1, Math.round(v * 1e6)) + " ns";
    if (v < 1) return Math.round(v * 1000) + " µs";
    if (v < 1000) return (v < 10 ? Math.round(v * 10) / 10 : Math.round(v)) + " ms";
    if (v < 60000) return (Math.round(v / 100) / 10) + " s";
    if (v < 3600000) return Math.round(v / 60000) + " min";
    return (Math.round(v / 360000) / 10) + " h";
  }
  window.COURSE = {
    title: "Python",
    current: "m1",
    storeKey: "pyx-",
    types: { req: "Read / look up", resp: "Output", write: "Create / bind", hit: "Found / reused", fail: "Error" },
    /* durations are wall-clock time, stored as ms */
    fmtDur: fmt,
    fmtAt: function (v) { return "t+" + fmt(v); },
    layers: [["all", "All"], ["you", "You"], ["compile", "Compile"], ["run", "Run"], ["mem", "Memory"]],
    groups: [["all", "All"], ["core", "Core language"], ["build", "Building programs"], ["data", "Data + speed"], ["final", "Interview"]],
    factLabels: [["problem", "Problem it solves"], ["useWhen", "Use when"], ["avoidWhen", "Avoid when"], ["numbers", "Typical numbers"], ["tools", "Common tools"], ["failsHow", "Fails how"]],
    upcomingNote: "Modules open one at a time. Finish this one, take the 5-question quiz, send me your score and your teach-back in chat, then say \"next module\". The new module is added to this same Explorer, and earlier modules stay playable as revision notes.",
    searchHint: "No match. Try bytecode, AST, name, object, mutable, alias, copy, is, float, TypeError, SyntaxError or refcount.",
    roadmap: [
      { id: "m1", n: "1", title: "How Python runs your code: names, objects, types", group: "core", gist: "From python script.py to output: parse, bytecode, the VM, names that point at objects, mutability and aliasing", status: "active" },
      { id: "m2", n: "2", title: "Numbers, strings and control flow", group: "core", gist: "int, float and Decimal for money, str and f-strings, if/for/while, truthiness, walrus, match" },
      { id: "m3", n: "3", title: "Collections and comprehensions", group: "core", gist: "list, tuple, dict, set, when to use each, comprehensions, sorting with key=, Counter and defaultdict" },
      { id: "m4", n: "4", title: "Functions, scope and arguments", group: "core", gist: "def, return, LEGB scope, *args and **kwargs, the mutable-default trap, closures, lambdas, decorators" },
      { id: "m5", n: "5", title: "Errors, files and the standard library", group: "build", gist: "try/except/finally, raising your own errors, with and context managers, pathlib, csv, json, logging" },
      { id: "m6", n: "6", title: "Modules, packages and environments", group: "build", gist: "How import works, __name__ == '__main__', venv, pip, pyproject.toml, structuring a project" },
      { id: "m7", n: "7", title: "Classes, dataclasses and dunder methods", group: "build", gist: "Objects you design: __init__, methods, inheritance vs composition, @dataclass, __eq__ and __hash__" },
      { id: "m8", n: "8", title: "Iterators, generators and big files", group: "data", gist: "The iteration protocol, yield, itertools, streaming a 10 GB CSV in constant memory" },
      { id: "m9", n: "9", title: "Python for data work: pandas, APIs, tests", group: "data", gist: "pandas and NumPy vs plain Python, calling REST APIs with requests, type hints, pytest" },
      { id: "m10", n: "10", title: "Performance, concurrency and the interview round", group: "final", gist: "Profiling, the GIL, threads vs asyncio vs processes, and a 45-minute Python coding round" }
    ],
    tracker: {
      rows: [
        ["Course", "Python · 10 modules · started 19 Nov 2026"],
        ["Now", "Module 1 · How Python runs your code: names, objects, types"],
        ["Modules done", "0 of 10"],
        ["Hands-on", "0 of 1 · Lab 1: look inside your own script with tokenize, ast, dis and id()"],
        ["Quizzes", "None taken · Quiz 1 (5 questions) is in the Teach panel"]
      ],
      weak: ["Not measured yet. Your pre-check, quiz score and exercise answers set the baseline."],
      note: "Updated after every module from your actual answers. Under 4 of 5 on a quiz means I re-teach the weak part before the next module."
    },
    modules: {}
  };
})();
