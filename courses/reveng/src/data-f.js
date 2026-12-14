/* ===== Reverse Engineering Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("Reverse engineering (code)", "Working out how software works from the software itself, when nobody can explain it to you.", "Recovering a model of a system's structure and behaviour (entry points, control flow, data flow, configuration, side effects) from its artefacts: code, packaging, data, logs and runs.", "Turning dailyflow's 9 files into a one-page map."),
    g("Entry point", "The first function that runs when the program is started.", "The callable a launcher invokes: a console script target (module:function), a package's __main__ module, or a script's __main__ block.", "dailyflow → dailyflow.cli:main."),
    g("Console script", "A command that pip installs, which runs a function in your package.", "An entry in [project.scripts] (pyproject.toml) or console_scripts (setup.py / setup.cfg) mapping a command name to module:function.", "dailyflow = \"dailyflow.cli:main\"."),
    g("__main__.py", "The file Python runs for python -m package.", "When a package is executed with -m, its __main__ submodule is run as the __main__ module.", "python -m dailyflow runs dailyflow/__main__.py."),
    g("Import time", "The moment a module is loaded, when its top-level code runs once.", "Execution of a module's top-level statements on first import, after which it is cached in sys.modules.", "@step decorators running when pipeline.py imports steps."),
    g("Call time", "When a function's body actually runs, because something called it.", "Execution of a function body on invocation, as opposed to the def statement, which only creates the function object.", "drop_small's body runs once per row that reaches it."),
    g("Call chain", "The sequence of functions execution passes through.", "A path in the program's dynamic call graph from the entry point to an output.", "main → load_settings → run_pipeline → steps → summarise → write_summary."),
    g("Decorator", "A function that wraps or registers another function when it is defined.", "@expr above def f is equivalent to f = expr(f), evaluated at definition (usually import) time.", "@step(10) appends drop_cancelled to STEPS."),
    g("Registry", "A shared list or dict where functions or classes are stored so others can find them later.", "A module-level collection populated by registration calls (often decorators), used for plug-in style dispatch.", "STEPS in registry.py."),
    g("Side effect", "Anything a function changes outside its return value.", "Observable state changes: files, databases, network, global variables, printed output, mutated arguments.", "write_summary deleting and inserting city_daily rows."),
    g("Generator", "A function that produces values one at a time, only when asked.", "A function containing yield; calling it returns an iterator whose body runs lazily on each next() and can be consumed once.", "read_orders reads one CSV row per loop pass."),
    g("for ... else", "A loop whose else part runs only if the loop was not stopped by break.", "The else clause of a for statement executes when the iterable is exhausted without a break.", "kept.append(row) only when no step returned None."),
    g("Configuration precedence", "Which source wins when a setting is given in more than one place.", "The ordered list of configuration layers a loader merges, from lowest to highest priority.", "default < DAILYFLOW_* environment < --min-amount."),
    g("Traceback", "Python's report of the chain of calls that led to an error.", "The stack of frames at the point an exception propagated, printed most recent call last.", "KeyError: 'amount_inr' in summarise, called from run_pipeline, called from main."),
    g("Breakpoint", "A place where the program pauses so you can look around.", "A debugger stop set with breakpoint() in code or b file:line in pdb; commands n (next), s (step into), p (print), l (list), where, c (continue).", "b dailyflow/pipeline.py:28, then p row."),
    g("Idempotent", "Safe to run twice: the second run changes nothing more.", "An operation whose repeated application has the same effect as a single application.", "Delete-then-insert of one day in city_daily."),
    g("Characterisation test", "A test that records what the code does today, right or wrong, before you change it.", "A test asserting current observable behaviour, used to detect unintended changes in legacy code.", "Assert that the sample CSV gives read 8, kept 5, skipped 3 and the three city totals.")
  ];

  M.flashcards = [
    { q: "Three ways a Python project starts?", a: "Console script ([project.scripts] / console_scripts), python -m pkg (__main__.py), python file.py (__name__ == '__main__' block)." },
    { q: "What does dailyflow = \"dailyflow.cli:main\" mean?", a: "The command dailyflow calls the function main in dailyflow/cli.py." },
    { q: "What runs when a module is imported?", a: "Its top-level code once: imports, assignments, class bodies, decorators. Not function bodies." },
    { q: "A function has no callers. First check?", a: "Decorators and registries that store it, plugin entry points, dynamic imports, tests." },
    { q: "How did drop_cancelled get into STEPS?", a: "@step(10) ran at import time and appended it; pipeline.py's 'unused' import of steps triggered that." },
    { q: "Why read the top of a file first?", a: "It runs at import time and may wire things up invisibly." },
    { q: "rows = read_orders(path): lines read?", a: "Zero. A generator does nothing until the loop asks for the first item." },
    { q: "When does a for loop's else run?", a: "Only when the loop ends without break." },
    { q: "Precedence of dailyflow settings?", a: "Default < DAILYFLOW_* environment variable < --min-amount flag." },
    { q: "Read a traceback how?", a: "Last line for what went wrong, last frame for where it was noticed, then walk upstream for the cause." },
    { q: "Why did the unit tests pass when the import was removed?", a: "They import steps.py directly, not through the production import path." },
    { q: "Seven parts of the one-page map?", a: "Start, chain, hidden wiring, config, data shape, side effects, open questions." }
  ];

  M.summary = [
    "Start from the boundaries: input, output, start command. Treat the README as a hypothesis.",
    "Find the entry point in packaging ([project.scripts], console_scripts, __main__.py, or the __main__ block), never by guessing.",
    "Read an entry function as a list of calls: each call is the next file to open.",
    "Read the top of every module on the path first: imports and decorators run at import time.",
    "No callers by name means look for who stores the function: decorators, registries, plugins.",
    "Every value has an origin; find the precedence and print the effective settings once.",
    "Carry one real record through the loop with a trace table; know what is lazy (generators) and how the loop exits (break, else).",
    "List side effects, confirm the map with one real run, and write it on one page with open questions."
  ];

  M.cheatsheet = [
    "ORDER     README → packaging → entry fn → top of each module → calls → loop → side effects → map",
    "ENTRY     [project.scripts] name = \"pkg.mod:func\" · setup.cfg console_scripts · pkg/__main__.py · if __name__ == '__main__'",
    "IMPORT    top level runs once: imports, constants, class bodies, @decorators · def bodies wait",
    "NO CALLER grep -rn \"name\" · then search who stores it: append( register @ [\"name\"] getattr importlib",
    "CONFIG    read the loader · print(load_settings()) · env | grep PREFIX   (PowerShell: Get-ChildItem Env:PREFIX*)",
    "LOOPS     one row per pass in a table · yield = lazy + single use · for … else = no break",
    "DEBUG     breakpoint()  or  python -m pdb -m pkg …  ·  b file:line  c  n  s  p expr  l  where  q",
    "ERRORS    traceback bottom up for what/where · then ask why upstream · never .get(key, 0) the symptom",
    "MAP       start · chain · hidden wiring · config · data shape · side effects · open questions (one page)"
  ];

  M.checklist = [
    { kind: "Explain", text: "the three ways a Python project starts and how to find the first function from packaging" },
    { kind: "Explain", text: "import time vs call time, and how a decorator registry makes code run with no callers" },
    { kind: "Explain", text: "configuration precedence, and why environment variables are the first suspect when machines disagree" },
    { kind: "Do", text: "trace one record through a loop with a trace table, including a generator and for ... else" },
    { kind: "Do", text: "map dailyflow on one page and confirm it with a breakpoint run (Lab 1)" },
    { kind: "Debug", text: "a removed 'unused' import, a consumed generator, and a leftover environment variable" }
  ];

  M.teachBack = "In chat, explain in your own words: in the first 'What breaks' replay, the crash said KeyError: 'amount_inr' in summarise(), but the bug was a deleted import in a different place. Walk me from the error message back to the cause, one question at a time, and say why the unit tests did not catch it. Then tell me which of the three suspects you would check first for 'Kolkata looked low last week', and why.";

  M.whatChanged = "What changed: you mapped a project you did not write, from the outside in. You found the entry point in packaging rather than guessing, read main() as a list of calls, learned that importing a module runs its top level (which is how three functions ran with no callers), found where every setting comes from and which source wins, traced each of 8 rows through the loop (8 read, 5 kept, 3 skipped), listed the one side effect, and wrote the result on one page. Then you used that map to find three bugs that do not look like their causes.";

  M.progressNote = "PROGRESS NOTE · Reverse Engineering course\nDone: Module 1 (boundaries first, entry points from packaging, import vs call time, decorator registries, config precedence, generators and for ... else, trace tables, side effects, the one-page map, three failure replays).\nNext: Module 2, tools that do the reading with you (go to definition, find references, grep, debugger, tracebacks, call graphs).\nWaiting on you: quiz score, teach-back, and your Lab 1 map of dailyflow.";

  M.next = { id: "m2", label: "Module 2", title: "Tools that do the reading with you",
    text: "Same dailyflow project, now with tools: go to definition, find references and call hierarchy in VS Code, ripgrep patterns for registries and dynamic names, the debugger used properly (step into vs over, conditional breakpoints, post-mortem with pdb.pm()), reading long tracebacks with chained exceptions, logging instead of print, and python -X importtime to see import order. You will reproduce today's three bugs and find each in under five minutes.",
    how: "Take the 5-question quiz, send me your score, your teach-back and your Lab 1 map, then say \"next module\"." };
})();
