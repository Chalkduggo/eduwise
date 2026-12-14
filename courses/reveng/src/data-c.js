/* ===== Reverse Engineering Module 1 steps 1-8 (part C) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var MIN = 60000;

  S.push({
    n: 1, from: "you", to: "readme", type: "req", at: 0, ms: 3 * MIN, info: "Read README.md · what goes in (orders CSV), what comes out (city_daily table), how it is run · 11 lines",
    caption: "You open the README first and write down three things: what goes in (a day's orders CSV), what comes out (one row per city in a SQLite table), and the command that runs it.",
    why: "Before reading any code you need the boundaries: inputs, outputs and the start command. Every later step is 'how does the input become the output', so you always know which file is on the path and which is a side road.",
    deep: "A README is a claim, not proof, so you treat it as a hypothesis to check. Note the nouns (orders, city, INR, city_daily) because they will be names in the code, the verbs (drops, converts, writes) because each is probably a function, and the configuration hint (DAILYFLOW_* environment variables) because it tells you a value can change without the code changing. Also list the folders: dailyflow/ is the package, data/ holds inputs, tests/ shows how the authors expected it to be used, out/ is created at run time. If there is no README, the same facts come from the folder names, sample data, tests and the last few commit messages.",
    say: "I start from the boundaries: what goes in, what comes out, and how it is started, and I treat the README as a hypothesis to check.",
    tip: "Boundaries first: input, output, start command.",
    decode: {
      parts: [{ name: "Boundaries", share: 55, fields: [
        f("Input", "data/orders_<date>.csv", "One file per day. You open it next to the code: 8 rows, 6 columns, all read as text."),
        f("Output", "table city_daily in out/dailyflow.db", "One row per city per day. This is what the dashboard reads."),
        f("Start command", "dailyflow run --date 2026-11-25", "A command name, not a file name. Something must map it to code: that is step 2."),
        f("Config hint", "DAILYFLOW_* environment variables", "A value can change without any code change. Remember this when numbers differ between machines.")
      ] }, { name: "Folder map", share: 45, fields: [
        f("dailyflow/", "the package · 9 .py files", "The code. A folder with __init__.py is a package you can import."),
        f("data/", "inputs", "Sample data is the best documentation of what the code really receives."),
        f("tests/", "test_steps.py", "Tells you which pieces the author thought were important enough to test."),
        f("pyproject.toml", "packaging", "Name, version, dependencies and, crucially, the commands it installs.")
      ] }],
      raw: "dailyflow/\n├── README.md\n├── pyproject.toml\n├── data/\n│   └── orders_2026-11-25.csv\n├── dailyflow/\n│   ├── __init__.py      2 lines\n│   ├── __main__.py      3\n│   ├── cli.py          23\n│   ├── config.py       23\n│   ├── io.py           23\n│   ├── pipeline.py     35\n│   ├── registry.py     13\n│   └── steps.py        23\n└── tests/\n    ├── __init__.py\n    └── test_steps.py   20\n\n# README.md (excerpt)\nTurns one day of order exports into a per-city revenue summary.\n    dailyflow run --date 2026-11-25            # after `pip install -e .`\n    python -m dailyflow run --date 2026-11-25  # without installing"
    }
  });

  S.push({
    n: 2, from: "readme", to: "pyproject", type: "req", ms: 2 * MIN, info: "Find the entry point · [project.scripts] dailyflow = \"dailyflow.cli:main\" · also __main__.py for python -m",
    caption: "The command dailyflow is not a file. pyproject.toml maps it: dailyflow = \"dailyflow.cli:main\", meaning the function main in dailyflow/cli.py. __main__.py does the same for python -m dailyflow.",
    why: "The entry point is where execution starts, so it is where your reading starts. Finding it from packaging takes one minute; guessing from file names can send you into the wrong file for an hour.",
    deep: "When the package is installed (pip install -e .), pip reads [project.scripts] and creates a small launcher called dailyflow on your PATH. The launcher imports dailyflow.cli and calls main(). Older projects declare the same thing as entry_points={'console_scripts': [...]} in setup.py or in setup.cfg. A second door is python -m dailyflow: Python runs dailyflow/__main__.py, which here is three lines that import main and call it. A third kind of project has no packaging at all, and someone runs python some_script.py; then the start is the if __name__ == '__main__': block at the bottom of that file. Large projects can have several entry points (a CLI, a web app, a scheduled job); list them all, then pick the one your question is about.",
    say: "I find the entry point from packaging: [project.scripts] or console_scripts, __main__.py for python -m, or the __name__ == '__main__' block.",
    tip: "The command → module:function mapping lives in packaging.",
    predict: { question: "The README's command is dailyflow run. Which file and function runs first?",
      options: ["dailyflow/__init__.py, because it is the package's first file", "dailyflow/cli.py, function main, because pyproject.toml maps dailyflow to dailyflow.cli:main", "pipeline.py, because it has the most code"], answer: 1,
      explain: "The scripts table is the authority. Importing dailyflow.cli does run __init__.py first (Python imports the package before its module), but that only sets __version__; the work starts in main(). Picking the biggest file is the most common wrong start." },
    decode: {
      parts: [{ name: "pyproject.toml", share: 60, fields: [
        f("[project] name", "dailyflow", "What pip installs. Not necessarily the same as the import name, though here it is."),
        f("[project.scripts]", "dailyflow = \"dailyflow.cli:main\"", "Command name = module path : function. This one line is the entry point."),
        f("dependencies", "[] (none)", "Only the standard library: csv, sqlite3, argparse, dataclasses. Fewer places for behaviour to hide."),
        f("requires-python", ">=3.9", "Tells you which language features the code may use.")
      ] }, { name: "Other doors", share: 40, fields: [
        f("__main__.py", "from .cli import main; raise SystemExit(main())", "python -m dailyflow lands here, then goes to the same main()."),
        f("SystemExit(main())", "exit code 0 on success", "main returns 0; the shell sees it as the exit status, which schedulers use to decide success."),
        f("if __name__ == '__main__'", "only in tests/test_steps.py", "That file can also be run directly. Not part of the production path.")
      ] }],
      raw: "# pyproject.toml\n[project]\nname = \"dailyflow\"\nversion = \"0.3.1\"\nrequires-python = \">=3.9\"\ndependencies = []\n\n[project.scripts]\ndailyflow = \"dailyflow.cli:main\"\n\n# dailyflow/__main__.py\nfrom .cli import main\n\nraise SystemExit(main())"
    }
  });

  S.push({
    n: 3, from: "pyproject", to: "cli", type: "req", ms: 3 * MIN, info: "cli.main() · 3 things: parse args (--date, --min-amount), load_settings(), run_pipeline() · then print",
    caption: "You read main() for what it calls, not line by line. It does four things: parse the arguments, load settings, run the pipeline, print the result. Each call is a door to the next file.",
    why: "An entry function is usually a table of contents. Reading it as a list of calls gives you the whole story in four lines, and tells you which file to open next for each part of your question.",
    deep: "Skim technique: for each line, ask 'is this a call into the project, a call into a library, or plain logic?'. build_parser() and parse_args() are argparse (standard library): they define run as a subcommand with a required --date and an optional --min-amount whose default is None. load_settings and run_pipeline are imported at the top from .config and .pipeline, so those are the next two files. The print lines show the output's exact shape, which you can compare with a real run. Note what main passes on: only min_amount goes to load_settings, and only settings and the date string go to run_pipeline. Everything the pipeline knows must arrive through those two objects or through imports.",
    say: "I read the entry function as a table of contents: which project functions it calls, what it passes, and what it prints.",
    tip: "Read main() as a list of calls.",
    decode: {
      parts: [{ name: "main()", share: 65, fields: [
        f("parse_args(argv)", "Namespace(command='run', date='2026-11-25', min_amount=None)", "argparse turns the command line into an object. --min-amount was not given, so it is None.", true),
        f("load_settings(min_amount=None)", "→ config.py", "Passing None means 'no override'. You will check how config treats None in step 4."),
        f("run_pipeline(settings, args.date)", "→ pipeline.py", "The real work. The date stays a plain string."),
        f("print(...)", "'2026-11-25: read 8, kept 5, skipped 3'", "The output format. Matches the README, and gives you three counters to look for in the pipeline.")
      ] }, { name: "Imports", share: 35, fields: [
        f("from .config import load_settings", "relative import", "The dot means 'from this package'. Opens dailyflow/config.py."),
        f("from .pipeline import run_pipeline", "relative import", "Importing pipeline also runs pipeline's own imports at once, including one that matters in step 8."),
        f("import argparse", "standard library", "Not project code. You do not need to read it, only its docs.")
      ] }],
      raw: "# dailyflow/cli.py\nimport argparse\n\nfrom .config import load_settings\nfrom .pipeline import run_pipeline\n\n\ndef build_parser():\n    parser = argparse.ArgumentParser(prog=\"dailyflow\")\n    sub = parser.add_subparsers(dest=\"command\", required=True)\n    run = sub.add_parser(\"run\", help=\"process one day of orders\")\n    run.add_argument(\"--date\", required=True, help=\"YYYY-MM-DD\")\n    run.add_argument(\"--min-amount\", type=float, default=None)\n    return parser\n\n\ndef main(argv=None):\n    args = build_parser().parse_args(argv)\n    settings = load_settings(min_amount=args.min_amount)\n    result = run_pipeline(settings, args.date)\n    print(f\"{args.date}: read {result['read']}, kept {result['kept']}, skipped {result['skipped']}\")\n    for city, t in result[\"summary\"].items():\n        print(f\"  {city:<10} {t['orders']} orders  INR {t['amount_inr']:,.2f}\")\n    return 0"
    }
  });

  S.push({
    n: 4, from: "cli", to: "config", type: "req", ms: 3 * MIN, info: "load_settings() · start from Settings() defaults: data_dir 'data', db_path 'out/dailyflow.db', min_amount 50.0, fx_usd_inr 84.0",
    caption: "config.py holds a frozen dataclass called Settings with four defaults. load_settings() starts from those defaults and then looks for overrides.",
    why: "Defaults in code are only the first layer. You read the loader, not just the class, because the loader decides which value wins when the same setting is given in several places.",
    deep: "@dataclass(frozen=True) generates __init__, __repr__ and equality from the annotated fields, and frozen means nobody can change a setting after it is built, so you do not need to hunt for later assignments like settings.min_amount = 10. To change a field the code uses dataclasses.replace(), which returns a new object. fields(Settings) lists the four fields, which is how the loop below covers every setting without naming each one. Note fx_usd_inr = 84.0: a fixed example rate in code, not a live rate, worth writing as an open question ('who updates this?') in your map.",
    say: "Settings is a frozen dataclass, so values are fixed once built; I read the loader to learn the precedence, not just the defaults.",
    tip: "Defaults are layer 1. Find the loader.",
    decode: {
      parts: [{ name: "Defaults", share: 50, fields: [
        f("data_dir", "'data'", "Relative path: relative to the folder you run from, not to the code. Running from elsewhere breaks it."),
        f("db_path", "'out/dailyflow.db'", "Also relative. out/ is created by io.write_summary."),
        f("min_amount", "50.0", "Orders below ₹50 are dropped in steps.py. Remember this name for step 12."),
        f("fx_usd_inr", "84.0", "A fixed rate in code (example value). An open question for your map.", true)
      ] }, { name: "Loader logic", share: 50, fields: [
        f("s = Settings()", "layer 1: defaults", "Start from the class defaults."),
        f("for f in fields(Settings)", "layer 2: environment", "For each field, look for DAILYFLOW_<FIELD NAME IN CAPITALS>."),
        f("type(getattr(s, f.name))(raw)", "float('1500') → 1500.0", "Environment values are always text; this converts them using the default's type."),
        f("given = {k: v ... if v is not None}", "layer 3: CLI overrides", "None means 'not given', so a missing flag never wipes out an environment value.")
      ] }],
      raw: "# dailyflow/config.py\nimport os\nfrom dataclasses import dataclass, fields, replace\n\nENV_PREFIX = \"DAILYFLOW_\"\n\n\n@dataclass(frozen=True)\nclass Settings:\n    data_dir: str = \"data\"\n    db_path: str = \"out/dailyflow.db\"\n    min_amount: float = 50.0\n    fx_usd_inr: float = 84.0  # fixed example rate, not a live one\n\n\ndef load_settings(**overrides):\n    \"\"\"Defaults, then DAILYFLOW_* environment variables, then CLI overrides.\"\"\"\n    s = Settings()\n    for f in fields(Settings):\n        raw = os.environ.get(ENV_PREFIX + f.name.upper())\n        if raw is not None:\n            s = replace(s, **{f.name: type(getattr(s, f.name))(raw)})\n    given = {k: v for k, v in overrides.items() if v is not None}\n    return replace(s, **given)"
    }
  });

  S.push({
    n: 5, from: "env", to: "config", type: "write", ms: 3 * MIN, info: "Environment layer · os.environ.get('DAILYFLOW_MIN_AMOUNT') etc. · none set on this machine → defaults stand",
    caption: "The loader checks four environment variables, one per setting. None are set in this shell, so the defaults stand. On another machine the same code could run with different values.",
    why: "Environment variables are invisible when you read the code or the command. If a number differs between your laptop and the server, this layer is the first suspect, and you can only rule it out by checking the real environment.",
    deep: "The names are built at run time: ENV_PREFIX + f.name.upper() gives DAILYFLOW_DATA_DIR, DAILYFLOW_DB_PATH, DAILYFLOW_MIN_AMOUNT and DAILYFLOW_FX_USD_INR. Because the names are built from strings, grep for DAILYFLOW_MIN_AMOUNT finds nothing in the code, a second example of something you cannot find by searching for the exact name. Ways to see the real values: env | grep DAILYFLOW on macOS or Linux, Get-ChildItem Env:DAILYFLOW* in PowerShell, or print(load_settings()) once. In production these usually come from a scheduler, container or CI configuration, so 'where is it set?' becomes a question for the deployment files, not the Python. The final precedence is: CLI flag > environment > default.",
    say: "Names built at run time do not show up in grep, so I check the real environment and write the precedence down: flag, then environment, then default.",
    tip: "Invisible layer: check the real environment.",
    decode: {
      parts: [{ name: "Variables checked", share: 60, fields: [
        f("DAILYFLOW_DATA_DIR", "not set", "Would change where the CSV is read from."),
        f("DAILYFLOW_DB_PATH", "not set", "Would change which database gets written. Dangerous if pointed at production by mistake."),
        f("DAILYFLOW_MIN_AMOUNT", "not set", "Would change which orders are dropped. This is the one in the 'What breaks' replay."),
        f("DAILYFLOW_FX_USD_INR", "not set", "Would change every USD order's INR value.")
      ] }, { name: "Precedence", share: 40, fields: [
        f("1 (lowest)", "dataclass default", "Visible in code."),
        f("2", "environment variable", "Invisible in code and in the command."),
        f("3 (highest)", "--min-amount flag", "Visible in the command. Only min_amount has a flag.")
      ] }],
      raw: "$ env | grep DAILYFLOW          # macOS / Linux\n$                                # (nothing: none set)\n\nPS> Get-ChildItem Env:DAILYFLOW*  # Windows PowerShell\n\n$ python -c \"from dailyflow.config import load_settings; print(load_settings())\"\nSettings(data_dir='data', db_path='out/dailyflow.db', min_amount=50.0, fx_usd_inr=84.0)"
    }
  });

  S.push({
    n: 6, from: "config", to: "cli", type: "resp", ms: 1 * MIN, info: "Returns Settings(data_dir='data', db_path='out/dailyflow.db', min_amount=50.0, fx_usd_inr=84.0)",
    caption: "load_settings() hands back one Settings object. From here on, every setting the pipeline uses comes from this object, so you write its exact value into your map.",
    why: "Writing down the effective values (not the defaults) turns 'it depends' into facts. When you later see settings.min_amount deep inside steps.py, you already know it is 50.0 on this machine and where it could change.",
    deep: "This is the dependency-passing style: the settings object is created once at the edge (cli.main) and handed inward as an argument (run_pipeline(settings, ...), then fn(row, settings)). That makes tracing easy, because you can follow the parameter. The opposite style, where modules read os.environ or a global config wherever they like, is harder to reverse engineer: any line anywhere can change behaviour. When you see both styles in one project, search for os.environ and getenv to find the hidden readers.",
    say: "Settings are built once at the edge and passed inward, so I can follow one parameter instead of hunting for global reads.",
    tip: "Record the effective values.",
    decode: {
      parts: [{ name: "Settings (effective)", share: 100, fields: [
        f("data_dir", "'data'", "Default."),
        f("db_path", "'out/dailyflow.db'", "Default."),
        f("min_amount", "50.0", "Default. No environment variable, no --min-amount."),
        f("fx_usd_inr", "84.0", "Default (example rate).", true),
        f("Passed to", "run_pipeline(settings, run_date) → every step as fn(row, settings)", "Follow this one parameter to find every place a setting is used.")
      ] }],
      raw: "Settings(data_dir='data', db_path='out/dailyflow.db', min_amount=50.0, fx_usd_inr=84.0)\n\n# where it travels\ncli.main ─settings─► pipeline.run_pipeline ─settings─► each step fn(row, settings)"
    }
  });

  S.push({
    n: 7, from: "cli", to: "pipeline", type: "req", ms: 3 * MIN, info: "run_pipeline(settings, '2026-11-25') · path data/orders_2026-11-25.csv · but first: what ran when pipeline.py was imported?",
    caption: "You open pipeline.py. Before reading run_pipeline(), you read the top of the file, because those lines ran earlier, the moment cli.py imported it. One of them looks unused: from . import steps.",
    why: "Code at the top level of a module runs at import time, before main() does anything. Imports, constants and decorators there can change what the program does without any visible call, so you read the top of every file on the path.",
    deep: "When cli.py executes from .pipeline import run_pipeline, Python runs pipeline.py top to bottom once: it imports collections and pathlib, then from . import steps (which runs steps.py, which imports registry.py), then imports io and registry functions, then defines summarise and run_pipeline (defining a function runs nothing inside it). The steps module is never used by name in pipeline.py, and the comment says why: # noqa: F401 importing this module registers the steps. noqa: F401 tells the linter flake8 (or Ruff) not to report 'imported but unused'. A comment like that is a strong signal of an import-time side effect. Inside run_pipeline the path is built with pathlib: Path('data') / 'orders_2026-11-25.csv'.",
    say: "I read the top of each module on the path first, because imports and decorators there run at import time and can wire things up invisibly.",
    tip: "Top of file = import time. Read it first.",
    decode: {
      parts: [{ name: "Runs at import", share: 55, fields: [
        f("from . import steps", "# noqa: F401", "Looks unused. The comment says importing it registers the steps. Follow it in step 8."),
        f("from .io import read_orders, write_summary", "→ io.py", "The input and output functions."),
        f("from .registry import ordered_steps", "→ registry.py", "A function that returns steps in order. Where do the steps come from?"),
        f("def summarise / def run_pipeline", "defined, not run", "def creates the function object; the body runs only when called.")
      ] }, { name: "First lines of run_pipeline", share: 45, fields: [
        f("path", "data/orders_2026-11-25.csv", "Built from settings.data_dir and the date string."),
        f("rows = read_orders(path)", "a generator", "Nothing is read yet. Step 10."),
        f("chain = ordered_steps()", "a list of functions", "Called once, before the loop."),
        f("read = skipped = 0; kept = []", "three counters", "The three numbers main() prints.")
      ] }],
      raw: "# dailyflow/pipeline.py (top)\nfrom collections import defaultdict\nfrom pathlib import Path\n\nfrom . import steps  # noqa: F401  importing this module registers the steps\nfrom .io import read_orders, write_summary\nfrom .registry import ordered_steps\n\n# import order when you run `dailyflow run`:\n# dailyflow/__init__ → dailyflow.cli → dailyflow.config → dailyflow.pipeline\n#   → dailyflow.steps → dailyflow.registry → dailyflow.io"
    }
  });

  S.push({
    n: 8, from: "pipeline", to: "registry", type: "req", ms: 4 * MIN, info: "ordered_steps() sorts STEPS · STEPS starts as [] · grep 'drop_cancelled(' finds no caller · who fills the list?",
    caption: "ordered_steps() just sorts a list called STEPS, and STEPS starts empty. A search for calls to drop_cancelled finds none. So who puts functions into the list?",
    why: "This is the moment beginners get stuck: the code that runs is not called by name anywhere. The way out is to search for who writes to the shared object (STEPS.append) instead of who calls the function.",
    deep: "registry.py defines a module-level list STEPS = [], a decorator factory step(order), and ordered_steps(). step(10) returns the inner function register; Python then calls register(drop_cancelled) when it reaches @step(10) above def drop_cancelled. register appends (10, drop_cancelled) to STEPS and returns the function unchanged. So the only writer of STEPS is a decorator, and decorators run at import time. That links back to step 7: from . import steps is what triggers it. Proof without a debugger: python -c \"from dailyflow.registry import STEPS; print(STEPS)\" prints [] (registry alone), while importing dailyflow.pipeline first prints the three functions. The general rule: when grep finds no callers, search for the list, dict or decorator that stores the function (append, [name] =, register, @).",
    say: "When a function has no callers I search for who stores it: here a decorator appends it to a registry at import time, and the pipeline loops over the registry.",
    tip: "No callers? Search who stores it.",
    predict: { question: "grep finds no line that calls drop_cancelled(...). STEPS starts as an empty list. How does drop_cancelled end up running for every row?",
      options: ["Python runs every function in steps.py automatically when the module loads", "@step(10) runs when steps.py is imported and appends the function to STEPS; the pipeline later loops over STEPS and calls each one", "The test file calls it"], answer: 1,
      explain: "Decorators are ordinary calls that run at import time. @step(10) means drop_cancelled = step(10)(drop_cancelled), and that call appends it to STEPS. Python never runs function bodies on import, only decorators and top-level statements. The test does call it, but tests are not part of dailyflow run." },
    decode: {
      parts: [{ name: "registry.py", share: 60, fields: [
        f("STEPS = []", "module-level list", "Shared by everyone who imports registry. Starts empty."),
        f("def step(order)", "decorator factory", "step(10) returns register; register(fn) appends (10, fn) and gives fn back unchanged."),
        f("ordered_steps()", "sorted by order", "Returns just the functions, lowest number first: 10, 20, 30."),
        f("Writers of STEPS", "1: STEPS.append inside register", "Search for writes, not calls: grep -n \"STEPS\" finds the only writer.")
      ] }, { name: "Proof", share: 40, fields: [
        f("Registry alone", "[]", "Importing registry by itself registers nothing."),
        f("After import of pipeline", "[(10, drop_cancelled), (20, to_inr), (30, drop_small)]", "Importing pipeline imported steps, which ran the decorators. Real output from the lab."),
        f("grep 'drop_cancelled'", "steps.py:5 (def), tests only", "No production caller by name. Expected for a registry.")
      ] }],
      raw: "# dailyflow/registry.py\nSTEPS = []\n\n\ndef step(order):\n    \"\"\"Decorator: register a row step to run at position `order`.\"\"\"\n    def register(fn):\n        STEPS.append((order, fn))\n        return fn\n    return register\n\n\ndef ordered_steps():\n    return [fn for _, fn in sorted(STEPS, key=lambda pair: pair[0])]\n\n$ grep -rn --include=*.py \"drop_cancelled\" .\n./dailyflow/steps.py:5:def drop_cancelled(row, settings):\n./tests/test_steps.py:4:from dailyflow.steps import drop_cancelled, drop_small, to_inr\n./tests/test_steps.py:9:        self.assertIsNone(drop_cancelled({\"status\": \"cancelled\"}, Settings()))\n\n$ python -c \"from dailyflow.registry import STEPS; print(STEPS)\"\n[]"
    }
  });
})();
