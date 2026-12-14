/* ===== Reverse Engineering Module 1: compare tab, lab, quiz (part G). Lab outputs are real runs on Python 3.13 ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function inr(v) { return "₹" + Math.round(v).toLocaleString("en-IN"); }

  M.compare = {
    bars: [
      { title: "City totals for 25 November, by how the program was run",
        sub: "Real runs of dailyflow on the same 8-row CSV. Same code in every bar except the last; only one bar is right.",
        linear: { max: 4500, ticks: ["0", "₹1k", "₹2k", "₹3k", "₹4k"], fmt: inr },
        series: [["Bengaluru", "var(--c-req)"], ["Kolkata", "var(--c-resp)"], ["Pune", "var(--c-write)"]],
        groups: [
          { label: "Healthy run", values: [3954, 2208, 1500], notes: ["2 orders", "2 orders", "1 order"] },
          { label: "Leftover DAILYFLOW_MIN_AMOUNT=1500", values: [3954, 0, 1500], notes: ["unchanged", "city vanished", "unchanged"] },
          { label: "DAILYFLOW_FX_USD_INR=90 (practice task)", values: [4065, 2280, 1500], notes: ["+₹111 from one USD order", "+₹72 from one USD order", "no USD orders"] },
          { label: "Debug line used up the generator", values: [0, 0, 0], notes: ["read 0", "day wiped", "exit code 0"] }
        ],
        note: "The removed-import replay has no bar: it crashes with KeyError and writes nothing. The three bars that look plausible are the dangerous ones, and each traces back to a line in your map: config precedence, generator single use, delete-then-insert." }
    ],
    grid: {
      title: "Which reading habit catches which bug",
      sub: "Catches = finds it every time · Helps = often finds it · None = no effect. This module's three replays plus three from the practice tab.",
      lab: { Y: "Catches", S: "Helps", P: "None" },
      layers: ["'Unused' import removed", "Generator consumed by a debug line", "Leftover environment variable", "Step order changed to 15", "New step file never imported", "Reading the wrong entry point"],
      cols: ["Read packaging first", "Read top of file first", "Search who stores it", "Print effective settings", "Trace table of one row", "End-to-end run on sample data"],
      cells: [
        ["P", "Y", "Y", "P", "S", "Y"],
        ["P", "P", "P", "P", "Y", "Y"],
        ["P", "P", "P", "Y", "S", "S"],
        ["P", "S", "S", "P", "Y", "Y"],
        ["P", "Y", "Y", "P", "P", "Y"],
        ["Y", "P", "P", "P", "P", "S"]
      ],
      note: "An end-to-end run on sample data catches the most, which is why it is the first test to add to an inherited project. Reading habits tell you why it failed."
    },
    tables: [
      { title: "Where every value in dailyflow comes from",
        head: ["Value", "Origin", "Can be overridden by", "Visible in the command?", "Used in"],
        rows: [
          ["run_date", "--date flag (required)", "nothing", "Yes", "file name, DELETE, INSERT"],
          ["data_dir", "Settings default 'data'", "DAILYFLOW_DATA_DIR", "No", "path to the CSV"],
          ["db_path", "Settings default 'out/dailyflow.db'", "DAILYFLOW_DB_PATH", "No", "write_summary"],
          ["min_amount", "Settings default 50.0", "DAILYFLOW_MIN_AMOUNT, then --min-amount", "Only the flag", "drop_small"],
          ["fx_usd_inr", "Settings default 84.0 (example)", "DAILYFLOW_FX_USD_INR", "No", "to_inr"],
          ["step order", "@step(n) numbers in steps.py", "a new @step anywhere that is imported", "No", "ordered_steps"]
        ] },
      { title: "Questions to ask, and the fastest way to answer them",
        head: ["Question", "Fastest answer", "Module that goes deeper"],
        rows: [
          ["Where does it start?", "pyproject.toml [project.scripts], __main__.py, __main__ block", "1"],
          ["What calls this function?", "Find references; if none, search for who stores it", "2, 3"],
          ["Where does this value come from?", "Read the loader, then print the effective value", "3"],
          ["What does one record look like here?", "Breakpoint, p row", "4"],
          ["Why is this line here?", "git log -p, git blame, the pull request", "5"],
          ["What does it change in the world?", "Search for open(, write, execute, requests., print", "1, 6"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Map dailyflow, step through its loop, then break it three ways",
    time: "about 30 minutes · free · Python 3.9 or later, nothing to install · no internet needed after download",
    intro: "You will do on your own machine exactly what the scene showed: map the project before running it, predict the output, prove the hidden registry, watch the loop in the debugger, and reproduce the three failures. Commands are shown for macOS or Linux; Windows PowerShell versions are in the Fix line where they differ.",
    steps: [
      { t: "1 · Get the project", body: "Download dailyflow.zip and codemap.py from the project files into one empty folder, unzip, and open a terminal in the dailyflow folder.",
        code: "reveng-explorer/sample/dailyflow.zip    (one folder, 145 lines of Python)\nreveng-explorer/lab1/codemap.py          (a reusable map tool)\n\ncd dailyflow",
        out: "README.md  dailyflow/  data/  pyproject.toml  tests/",
        fix: "Windows: right-click the zip, Extract All, then in the folder use File > Open in Terminal (or Shift + right-click > Open PowerShell window here)." },
      { t: "2 · Map it before running anything", body: "Run codemap.py on the project. It only reads files. Find the entry points, the 'runs at import' lines, and the decorators.",
        code: "python ../codemap.py .",
        out: "ENTRY POINTS\n  command  dailyflow = \"dailyflow.cli:main\"\n  python -m dailyflow  ->  dailyflow/__main__.py\n...\ndailyflow/pipeline.py  (35 lines)\n  imports from project:\n    . -> steps\n    .io -> read_orders, write_summary\n    .registry -> ordered_steps\n...\ndailyflow/steps.py  (23 lines)\n  decorators:\n    @step(10) on drop_cancelled\n    @step(20) on to_inr\n    @step(30) on drop_small",
        fix: "'python' not found: on Windows try py ../codemap.py . and on macOS python3 ../codemap.py ." },
      { t: "3 · Predict, then run", body: "Write down your predicted read, kept and skipped counts and the three city totals. Then run it and compare.",
        code: "python -m dailyflow run --date 2026-11-25\npython -m unittest",
        out: "2026-11-25: read 8, kept 5, skipped 3\n  Bengaluru  2 orders  INR 3,954.00\n  Kolkata    2 orders  INR 2,208.00\n  Pune       1 orders  INR 1,500.00\n...\nRan 3 tests in 0.000s\nOK",
        fix: "FileNotFoundError for data/orders_2026-11-25.csv means you are not in the dailyflow folder: data_dir is a relative path." },
      { t: "4 · Prove the hidden registry", body: "Import the registry alone, then import the pipeline first. Explain the difference.",
        code: "python -c \"from dailyflow.registry import STEPS; print(STEPS)\"\npython -c \"import dailyflow.pipeline; from dailyflow.registry import STEPS; print(STEPS)\"",
        out: "[]\n[(10, <function drop_cancelled at 0x7f2a…>), (20, <function to_inr at 0x7f2a…>), (30, <function drop_small at 0x7f2a…>)]",
        fix: "PowerShell is fussy about nested quotes. If it complains, save the lines in a file peek.py and run python peek.py." },
      { t: "5 · Step through the loop", body: "Start the program under the debugger, stop inside the loop, and look at the real values. Commands: b sets a breakpoint, c continues, p prints, n runs the next line, where shows the call chain, clear 1 removes the breakpoint, q quits.",
        code: "python -m pdb -m dailyflow run --date 2026-11-25\n(Pdb) b dailyflow/pipeline.py:28\n(Pdb) c\n(Pdb) p read, row[\"order_id\"], row[\"amount\"]\n(Pdb) p [f.__name__ for f in chain]\n(Pdb) where\n(Pdb) clear 1\n(Pdb) c",
        out: "> dailyflow/pipeline.py(28)run_pipeline()\n-> if row is None:\n(Pdb) (1, '1001', '1200.00')\n(Pdb) ['drop_cancelled', 'to_inr', 'drop_small']\n(Pdb) where\n  dailyflow/__main__.py(3)<module>()\n-> raise SystemExit(main())\n  dailyflow/cli.py(19)main()\n-> result = run_pipeline(settings, args.date)\n> dailyflow/pipeline.py(26)run_pipeline()\n(Pdb) 2026-11-25: read 8, kept 5, skipped 3 ...",
        fix: "Prefer the editor? In VS Code click left of line 28 in pipeline.py to set a red dot, then Run and Debug with module dailyflow and arguments run --date 2026-11-25." },
      { t: "6 · Break it three ways, then restore", body: "Make each change, run, read the result, undo it. (a) In pipeline.py, put # in front of from . import steps. (b) Restore it, then add print(\"rows:\", len(list(rows))) right after chain = ordered_steps(). (c) Restore it, then set the environment variable and run again, then run once more with --min-amount 50.",
        code: "(a) KeyError run      python -m dailyflow run --date 2026-11-25\n(b) generator run    python -m dailyflow run --date 2026-11-25\n(c) export DAILYFLOW_MIN_AMOUNT=1500\n    python -m dailyflow run --date 2026-11-25\n    python -m dailyflow run --date 2026-11-25 --min-amount 50\n    unset DAILYFLOW_MIN_AMOUNT",
        out: "(a) ... in summarise\n    t[\"amount_inr\"] += r[\"amount_inr\"]\nKeyError: 'amount_inr'      (and python -m unittest still says OK)\n(b) rows: 8\n    2026-11-25: read 0, kept 0, skipped 0\n(c) 2026-11-25: read 8, kept 3, skipped 5     (no Kolkata line)\n    with --min-amount 50: read 8, kept 5, skipped 3, Kolkata 2 orders INR 2,208.00",
        fix: "PowerShell for (c): $env:DAILYFLOW_MIN_AMOUNT=\"1500\" to set, Remove-Item Env:DAILYFLOW_MIN_AMOUNT to unset. A change seems to have no effect? Delete the __pycache__ folders and run again." },
      { t: "7 · Write your map", body: "On one page, in your own words, write the 7 parts: start, chain, hidden wiring, config precedence, data shape, side effects, open questions. Do not copy step 15: write it from what you saw in your terminal.",
        code: "START · CHAIN · HIDDEN WIRING · CONFIG · ROW SHAPE · SIDE EFFECTS · OPEN QUESTIONS",
        out: "One page, or about 12 lines of text.",
        fix: "Stuck on a part? Open the matching step in the scene (2, 3 to 13, 8 to 9, 4 to 6, 11, 13, 15) and redo it in the terminal." }
    ],
    done: "Send me in chat: your predicted vs actual output from step 3, one thing the debugger showed you that you did not expect, the three error messages from step 6 in your own words, and your one-page map. I will review the map like a senior engineer would and turn any gap into the opening recall questions for Module 2."
  };

  M.quiz = { pass: 4, items: [
    { q: "pyproject.toml contains [project.scripts] report = \"salesbot.tasks:daily\". What runs when you type report?",
      options: ["salesbot/report.py", "The function daily in salesbot/tasks.py", "salesbot/__main__.py"], answer: 1,
      explain: "The scripts table maps a command name to module:function. __main__.py is for python -m salesbot, a different door." },
    { q: "Which of these runs when a module is imported?",
      options: ["The bodies of all its functions", "Its top-level statements, including decorator calls such as @step(10)", "Nothing until a function is called"], answer: 1,
      explain: "Importing runs top-level code once. def creates functions without running their bodies; decorators are calls, so they run immediately." },
    { q: "Your laptop's numbers differ from the server's. Same code, same input file. What do you check first?",
      options: ["Rewrite the function that computes the totals", "The effective settings and environment variables on both machines", "The unit tests"], answer: 1,
      explain: "Same code and input with different output means the difference is outside the code: environment variables, working directory, settings files, versions. Print the effective settings." },
    { q: "for fn in chain: ... break ... else: kept.append(row). When is the row kept?",
      options: ["Always, after the loop", "Only when the loop finished without break, meaning no step returned None", "Only when chain is not empty"], answer: 1,
      explain: "A for loop's else runs when the loop is exhausted without break. Note the catch from the replay: with an empty chain there is no break either, so every row is kept." },
    { q: "A traceback ends with KeyError: 'amount_inr' in summarise(). What is the best next question?",
      options: ["How do I make summarise skip rows without the key?", "Which code is supposed to add amount_inr, and did it run?", "Which line number should I edit?"], answer: 1,
      explain: "The last frame is where the problem was noticed. Asking who should have produced the value walks you upstream to the cause. Skipping rows with .get() would hide the bug and write wrong numbers." }
  ] };
})();
