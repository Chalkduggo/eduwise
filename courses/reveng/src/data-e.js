/* ===== Reverse Engineering Module 1: failures, practice, mistakes, interview (part E). Failure outputs are real runs on Python 3.13 ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var MIN = 60000;

  M.failures = [
    { id: "none", label: "Healthy (the project as it is)", note: "" },
    { id: "import", label: "'Unused' import removed: from . import steps", killNodes: ["steps"],
      note: "A tidy-up pull request runs an auto-fixer that removes imports the linter calls unused. The noqa comment had been deleted a month earlier, so from . import steps goes too. The unit tests pass, the pull request is merged, and the next morning's run crashes.",
      fix: "Fix: restore the import and the noqa comment, and make the wiring explicit so it cannot be 'cleaned up' again: for example registry.load_steps() that imports the step modules, or a test that runs the whole pipeline on the sample CSV (an end-to-end test would have failed on this pull request; the unit tests import steps.py directly, so they never noticed). Lesson for reading: a traceback shows where the program noticed the problem, not where the problem is.",
      patch: {
        7: { type: "fail", info: "pipeline.py imported · `from . import steps` is gone · steps.py is never imported",
             caption: "pipeline.py now imports only io and registry. Nothing in the production path imports steps.py, so its decorators never run.",
             why: "Removing an import that 'does nothing' removed the one import-time side effect the program depended on." },
        8: { type: "fail", info: "ordered_steps() → [] · STEPS is still empty · chain = []",
             caption: "ordered_steps() sorts an empty list. chain is empty.",
             why: "The registry only contains what was registered. Nothing was." },
        9: { type: "fail", ms: 1 * MIN, info: "steps.py: never loaded in this run · 0 decorators ran",
             caption: "The three step functions exist on disk but were never loaded in this run.",
             why: "Code on disk is not code in the program. Only imported modules exist at run time." },
        12: { type: "fail", info: "Inner loop runs 0 times per row · else runs every time · kept 8 raw rows, skipped 0",
              caption: "For each row the inner loop has nothing to run, finishes 'without break', so the else keeps every row: all 8, including the cancelled one, as raw dicts without amount_inr.",
              why: "for ... else over an empty list always takes the else. An empty chain silently means 'accept everything'.",
              decode: { parts: [{ name: "Empty chain", share: 100, fields: [
                f("chain", "[]", "No steps registered."),
                f("Inner loop", "0 iterations, no break", "So the else runs."),
                f("kept", "8 dicts, all text, no amount_inr", "Cancelled and tiny orders included, USD not converted."),
                f("skipped", "0", "A suspicious number in itself.")] }],
                raw: "chain = []\nfor row in rows:          # 8 passes\n    read += 1\n    for fn in chain:      # 0 passes\n        ...\n    else:\n        kept.append(row)  # runs 8 times" } },
        13: { type: "fail", ms: 1 * MIN, info: "summarise(kept) → KeyError: 'amount_inr' · write_summary never called · table untouched",
              caption: "summarise() reads r['amount_inr'] on the first row and crashes with KeyError. write_summary is never reached, so the database still holds the previous run's numbers.",
              why: "The crash is three functions away from the cause. The key is missing because the step that adds it never ran.",
              decode: { parts: [{ name: "Traceback (bottom up)", share: 100, fields: [
                f("KeyError: 'amount_inr'", "the symptom", "Read the last line first: what went wrong."),
                f("pipeline.py line 14, in summarise", "where it was noticed", "Not where it was caused."),
                f("pipeline.py line 33, in run_pipeline", "who called it", "summary = summarise(kept)."),
                f("cli.py line 19, in main", "the entry point", "Confirms this is the dailyflow run path.")] }],
                raw: "Traceback (most recent call last):\n  File \"<frozen runpy>\", line 203, in _run_module_as_main\n  File \"<frozen runpy>\", line 88, in _run_code\n  File \".../dailyflow/__main__.py\", line 3, in <module>\n    raise SystemExit(main())\n  File \".../dailyflow/cli.py\", line 19, in main\n    result = run_pipeline(settings, args.date)\n  File \".../dailyflow/pipeline.py\", line 33, in run_pipeline\n    summary = summarise(kept)\n  File \".../dailyflow/pipeline.py\", line 14, in summarise\n    t[\"amount_inr\"] += r[\"amount_inr\"]\n                       ~^^^^^^^^^^^^^^\nKeyError: 'amount_inr'" } },
        14: { type: "fail", info: "Traceback printed · exit code 1 · scheduler marks the job failed · python -m unittest: OK (3 tests)",
              caption: "The job fails with exit code 1. The unit tests still pass, because test_steps.py imports steps.py itself.",
              why: "Tests that import a module directly hide import-wiring bugs. Only an end-to-end run goes through the same imports as production." },
        15: { type: "hit", ms: 8 * MIN, info: "Trace back: KeyError → who adds amount_inr? to_inr → did it run? chain [] → STEPS [] → git diff: import removed",
              caption: "You walk backwards from the symptom: which function adds amount_inr (to_inr), did it run (no, chain is empty), why is STEPS empty (steps.py never imported), and git diff shows the removed line.",
              why: "Your map had 'never delete that import' written in it. Reverse engineering pays for itself the first time something breaks." }
      } },
    { id: "generator", label: "Debug line uses up the generator", killNodes: ["csv"],
      note: "Someone investigating a count adds print(\"rows:\", len(list(rows))) right after chain = ordered_steps() and forgets to remove it. It prints rows: 8, which looks reassuring. The job reports success.",
      fix: "Fix: delete the line. To look at a generator without consuming it, use a breakpoint, or read a copy of the file separately, or turn it into a list deliberately (rows = list(read_orders(path))) only if it fits in memory. And make the pipeline refuse to write an empty day: if read == 0, raise an error instead of deleting yesterday's good numbers.",
      patch: {
        10: { type: "fail", info: "rows = read_orders(path) · then print(\"rows:\", len(list(rows))) → 'rows: 8'",
              caption: "list(rows) pulls every row out of the generator to count them, and prints rows: 8.",
              why: "A generator can be consumed once. Counting it is consuming it." },
        11: { type: "fail", info: "File read to the end by list() · generator exhausted · file closed",
              caption: "All 8 rows were read by the debug line and thrown away after counting. The file is already closed.",
              why: "Nothing is left for the real loop." },
        12: { type: "fail", ms: 1 * MIN, info: "for row in rows: 0 passes · read 0, kept 0, skipped 0",
              caption: "The loop asks the generator for its first row and gets nothing. No passes at all.",
              why: "No error is raised: looping over an empty generator is perfectly legal Python." },
        13: { type: "fail", info: "summary = {} · DELETE day 2026-11-25 · INSERT 0 rows · the day is wiped",
              caption: "write_summary deletes the day's rows and inserts nothing. The dashboard now shows no sales for 25 November.",
              why: "Delete-then-insert is safe for reruns but turns an empty input into data loss. Real output: SELECT COUNT(*) FROM city_daily → 0." },
        14: { type: "fail", info: "Prints 'rows: 8' then '2026-11-25: read 0, kept 0, skipped 0' · exit code 0",
              caption: "The output says read 0 and the exit code is 0, so the scheduler records success.",
              why: "A silent wrong result is worse than a crash. Exit code 0 only means 'no exception', not 'correct'." },
        15: { type: "hit", ms: 6 * MIN, info: "'rows: 8' but 'read 0' · two counts of the same thing disagree → something consumed it in between",
              caption: "You notice the program contradicts itself: 8 rows counted, 0 read. Between the two is one line, and it consumed the generator.",
              why: "Contradictory numbers inside one run point to the lines between them. Your map's note 'generator, single use' made this a two-minute find." }
      } },
    { id: "env", label: "Leftover DAILYFLOW_MIN_AMOUNT=1500 in your shell", killNodes: ["env"],
      note: "Last week you tested a 'large orders only' view by setting DAILYFLOW_MIN_AMOUNT=1500 in your terminal profile, and forgot. Today you rerun the 25 November file on your laptop to check the dashboard, and Kolkata has vanished. The server's numbers include Kolkata. Same code, same file.",
      fix: "Fix now: unset the variable (unset DAILYFLOW_MIN_AMOUNT, or Remove-Item Env:DAILYFLOW_MIN_AMOUNT in PowerShell), or pass --min-amount 50, which wins over the environment (real run: Kolkata is back). Fix for good: log the effective settings at the start of every run, so the first line of output answers 'which values did this run use?'.",
      patch: {
        5: { type: "fail", info: "os.environ.get('DAILYFLOW_MIN_AMOUNT') → '1500' · float('1500') → 1500.0 overrides 50.0",
             caption: "The loader finds DAILYFLOW_MIN_AMOUNT=1500 in your shell and replaces the default 50.0 with 1500.0.",
             why: "Nothing in the command or the code shows this. Only the environment does." },
        6: { type: "fail", info: "Settings(data_dir='data', db_path='out/dailyflow.db', min_amount=1500.0, fx_usd_inr=84.0)",
             caption: "The settings object carries min_amount = 1500.0 into the pipeline.",
             why: "From here on the code behaves correctly for the wrong input." },
        12: { type: "fail", info: "drop_small now also drops 1001 (₹1,200) and 1008 (₹1,008) · read 8, kept 3, skipped 5",
              caption: "drop_small removes every order under ₹1,500. Both Kolkata orders that survived (₹1,200 and ₹1,008) are dropped.",
              why: "Kolkata's orders on this day happen to be the mid-sized ones, so a threshold change removes the whole city." },
        13: { type: "fail", info: "summarise → Bengaluru ₹3,954 · Pune ₹1,500 · no Kolkata row written",
              caption: "Only two cities reach the table. Your laptop's database now disagrees with the server's.",
              why: "A whole category disappearing, rather than shrinking, often means a threshold or filter changed." },
        14: { type: "fail", info: "2026-11-25: read 8, kept 3, skipped 5 · Bengaluru 2 orders ₹3,954.00 · Pune 1 orders ₹1,500.00",
              caption: "The real output: three kept, five skipped, no Kolkata line. The code is identical to the server's.",
              why: "Same code and same input with different output means the difference is in the environment or the settings." },
        15: { type: "hit", ms: 4 * MIN, info: "env | grep DAILYFLOW → DAILYFLOW_MIN_AMOUNT=1500 · rerun with --min-amount 50 → kept 5, Kolkata ₹2,208.00",
              caption: "Your map says 'check the environment first when numbers differ by machine'. env | grep DAILYFLOW shows the leftover. Rerunning with --min-amount 50 brings Kolkata back.",
              why: "The precedence you wrote down (flag > environment > default) told you both the cause and the instant fix." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Name three ways a Python project can be started, and where you look to find the first function for each.\nThen: a project's setup.cfg contains\n[options.entry_points]\nconsole_scripts =\n    salesbot = salesbot.app:run\nWhich file and function run when someone types salesbot?",
      hint1: "One is in packaging, one uses python -m, one is a plain script.", hint2: "module path : function name.",
      solution: "1 Installed command: [project.scripts] in pyproject.toml, or console_scripts in setup.py / setup.cfg. 2 python -m pkg: pkg/__main__.py. 3 python file.py: the if __name__ == '__main__': block. For salesbot: the function run in salesbot/app.py.",
      why: "Finding the right first function is the cheapest, highest-value step of the whole method." },
    { level: "Easy", task: "For registry.py and steps.py, list which lines run at import time and which run only when called.",
      hint1: "Top-level statements and decorator lines run at import.", hint2: "A def line creates a function object; its body waits.",
      solution: "registry.py at import: STEPS = [], and the two def statements (which only create functions). At call time: the bodies of step, register and ordered_steps. steps.py at import: from .registry import step, each @step(n) call and the register(fn) call it returns (so STEPS.append runs three times), and the three defs. At call time: the bodies of drop_cancelled, to_inr and drop_small, once per row.",
      why: "This split explains every 'how does this run when nothing calls it?' puzzle." },
    { level: "Medium", task: "Without running it, predict the full output of\nDAILYFLOW_FX_USD_INR=90 python -m dailyflow run --date 2026-11-25",
      hint1: "Only rows with currency USD change.", hint2: "1003 is $18.50 and 1008 is $12.00. Does either fall below ₹50 at 90?",
      solution: "2026-11-25: read 8, kept 5, skipped 3\n  Bengaluru  2 orders  INR 4,065.00   (2,400 + 18.50 × 90 = 1,665)\n  Kolkata    2 orders  INR 2,280.00   (1,200 + 12 × 90 = 1,080)\n  Pune       1 orders  INR 1,500.00\nThis is the real output of that command.",
      why: "Predicting output from the map, then checking it, is how you prove you understand a program." },
    { level: "Medium", task: "A teammate changes @step(30) on drop_small to @step(15) 'so small orders are dropped earlier and the job is faster'. What happens on the next run, and why?",
      hint1: "List the new order of the chain.", hint2: "What does drop_small read from the row, and which step adds it?",
      solution: "New order: drop_cancelled (10), drop_small (15), to_inr (20). For row 1001, drop_small reads row['amount_inr'], which only to_inr adds, so the run crashes with KeyError: 'amount_inr' in steps.py line 21, in drop_small. Real output confirms it. The unit tests still pass, because they call drop_small with a row that already has amount_inr.",
      why: "Order-dependent registries carry hidden contracts. Write them in the map ('drop_small needs amount_inr, keep it after 20')." },
    { level: "Interview", task: "Interviewer: 'You join a team and inherit a Python service nobody understands. How do you get productive in the first two days?' Answer in under a minute.",
      hint1: "A method, in order, with one concrete technique per stage.", hint2: "End with what you produce and your first change.",
      solution: "I start from the boundaries: what goes in, what comes out, how it is started. I find the entry point in packaging, then follow execution rather than the folder tree, reading the top of each module because decorators and imports there wire things up at import time. I trace one real input through the main loop and confirm with a breakpoint run. For every value that changes behaviour I find its origin and precedence: default, config file, environment, flags. I write a one-page map with open questions and check it with whoever owns the system. My first change is small, behind a test that runs the real entry point, so I learn the release path too.",
      why: "Method, technique, artefact, safe first change: that is what interviewers listen for." },
    { level: "Debug", task: "A teammate adds steps_extra.py:\n\nfrom .registry import step\n\n@step(25)\ndef drop_test_orders(row, settings):\n    if row['order_id'].startswith('100'):\n        return None\n    return row\n\nEvery order in the sample starts with 100, so they expect 'kept 0'. The run still prints 'read 8, kept 5, skipped 3'. Find the cause and fix it.",
      hint1: "When do decorators run?", hint2: "Which modules does the production path import? Use your map.",
      solution: "The decorator only runs when steps_extra.py is imported, and nothing imports it: pipeline.py imports only steps. So STEPS never gets the new function (real run: kept 5). Fix: import it next to the other one (from . import steps, steps_extra  # noqa: F401), or better, give the registry one function that imports all step modules so the wiring lives in one place.",
      why: "Same mechanism as the 'What breaks' import replay, from the other side: registration depends on imports." },
    { level: "Mini-project", task: "Mini-project 1 · Pick one real Python project: a script or repo from work (nothing confidential leaves your machine), or a small open-source command-line tool. Run codemap.py on it, then write its one-page map in the 7-part format: start, chain, hidden wiring, config, data shape, side effects, open questions. Confirm one claim with a breakpoint.",
      hint1: "Start with the codemap ENTRY POINTS section.", hint2: "For 'hidden wiring', search for decorators, registries (append, register), and module-level code in the codemap 'runs at import' lists.",
      solution: "A strong map fits on one page, names the exact entry function, lists the call chain to the main output, flags at least one import-time or configuration surprise, records the effective config values on your machine, and ends with two or three honest open questions. Bring it to chat and I will review it like a senior engineer would.",
      why: "Doing it once on real code turns the method into a habit, and gives you a concrete interview story." }
  ];

  M.mistakes = [
    { m: "Reading files alphabetically or top to bottom, all of them.", fix: "Start at the entry point and follow execution; read only what the path touches, then widen." },
    { m: "Guessing the entry point from file names (main.py, app.py, the biggest file).", fix: "Read packaging: [project.scripts], console_scripts, __main__.py, or the __name__ == '__main__' block." },
    { m: "Treating a function with no callers as dead code.", fix: "Check decorators, registries, plugin entry points, dynamic imports and tests before deleting anything." },
    { m: "Removing an 'unused' import.", fix: "Imports can have side effects. Look for noqa comments and module-level code in the imported file first." },
    { m: "Trusting the default value you see in code.", fix: "Find every layer (file, environment, flags) and print the effective settings once." },
    { m: "Fixing the line in the traceback.", fix: "The last frame is where the problem was noticed. Ask why the bad value got there and walk back upstream." },
    { m: "Inspecting a generator with list() or len(list()).", fix: "Use a breakpoint, or read the source separately. A consumed generator is empty." },
    { m: "Keeping the understanding in your head.", fix: "Write the one-page map as you go, and check it with a real run and with the owner." }
  ];

  M.daily = [
    { p: "You are asked to review a pull request in a repo you have never opened.", fix: "Spend ten minutes on the map first: entry point, the chain the change sits on, and import-time wiring near it. Then read the diff. You will catch 'removes an import with side effects' kinds of bugs." },
    { p: "A scheduled Python job's numbers differ between the server and your laptop.", fix: "Same code and input with different output: compare effective settings (print them), environment variables, working directory (relative paths), and Python and library versions, in that order." },
    { p: "A vendor or open-source library does something surprising.", fix: "Use go to definition into the installed package (site-packages), find its entry function, and set a breakpoint inside it. Library code is just code you did not write." }
  ];

  M.spoken60 = "When I inherit a Python project, I start from its boundaries: what it reads, what it writes, and how it is started. I find the entry point in packaging, like the scripts table in pyproject.toml or a __main__ file, and follow execution from there rather than reading the folder tree. On each module I read the top first, because imports and decorators run at import time and often wire things up invisibly; in one project a function had no callers because a decorator registered it, and removing an 'unused' import broke production while the unit tests stayed green. I trace one real record through the main loop with a small table and confirm it with a breakpoint run. For each setting I find where it comes from and which source wins. Then I write a one-page map with open questions, check it with the owner, and make my first change small and covered by an end-to-end test.";

  M.interview = [
    { q: "How do you get up to speed on a codebase you did not write?",
      a: "With a method, not by reading everything. Boundaries first: inputs, outputs and the start command. Then the entry point from packaging, then I follow execution depth first along the main path and only later go wide. I separate import-time behaviour from call-time behaviour, trace one real input, confirm with a debugger, record config origins, and write a one-page map with open questions. I verify the map with the owner or with tests, then make a small first change.",
      followUp: "What if there are no docs and no tests? (Then sample data, logs, the last commits and a debugger run are the documentation; my first contribution is often a characterisation test that pins today's behaviour before I change anything.)",
      trap: "Trap: 'I read every file' or 'I ask someone to walk me through it' with no method of your own." },
    { q: "A function in the codebase has no callers. Can you delete it?",
      a: "Not yet. No callers by name is a clue, not proof. I check for decorators that register it, registries or dicts of functions, plugin entry points in packaging, getattr or importlib calls that build names at run time, framework conventions such as route handlers or test discovery, and external callers if it is a library. If all of those are clear I delete it in its own small commit, with an end-to-end test run.",
      followUp: "How do you prove it is unused at run time? (Coverage from a realistic end-to-end run, or temporary logging in production for a while; coverage from unit tests alone is not enough.)",
      trap: "Trap: trusting the IDE's 'no usages found' for dynamic code." },
    { q: "What runs when a Python module is imported?",
      a: "Its top level, once, top to bottom: imports (which run other modules), assignments, class bodies, and decorator calls. Function bodies do not run, they are only defined. Python caches the module in sys.modules, so a second import does not run it again. That is why a decorator can fill a registry at import time, and why an import that looks unused can be essential.",
      followUp: "How would you see the import order of a program? (python -X importtime, or a breakpoint at the top of a module and the where command, or printing sys.modules keys.)" },
    { q: "Settings in a project can come from defaults, a config file, environment variables and flags. How do you find which value a run used?",
      a: "I read the loader to learn the precedence, then I check reality: print the effective settings object once, or set a breakpoint after it is built, and list the environment variables with the project's prefix. I write the precedence in my notes. For a production job I also look at where the scheduler or container sets environment variables. And I suggest logging effective settings at start-up, so nobody has to do this again.",
      followUp: "Why can grep fail to find an environment variable's name in the code? (Names can be built at run time, like prefix + field name, as in dailyflow.)" },
    { q: "You get a traceback: KeyError: 'amount_inr' in summarise(). How do you debug it?",
      a: "I read the traceback bottom up for what and where, then top down for the path that led there. Then I stop looking at that line and ask upstream questions: which code is supposed to add amount_inr, did it run, and if not, why. In the dailyflow case the converter step never ran because the step registry was empty because an import had been removed. The fix was one line; finding it took the map.",
      followUp: "Why did the unit tests not catch it? (They imported the step module directly, so they did not go through the production import path. An end-to-end test on sample data would have.)",
      trap: "Trap: adding row.get('amount_inr', 0), which hides the bug and writes wrong numbers." }
  ];
})();
