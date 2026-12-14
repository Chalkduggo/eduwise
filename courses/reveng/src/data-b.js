/* ===== Reverse Engineering Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 40 minutes plus a 30-minute lab",
  title: "Map a Python project end to end",
  subtitle: "Your first morning on a project you did not write: from README to a one-page map of how it really works",
  scenario: "Wednesday, 10:00. You have joined a data team and inherited dailyflow, a small Python tool that turns one day of order exports into a per-city revenue table for the morning dashboard. The person who wrote it has left. Your manager asks: 'By lunch, tell me how it works, and why Kolkata looked low on the dashboard last week.' The project is 9 Python files and 145 lines, small enough to read completely, and built the way real projects are: an entry point hidden in packaging, settings that come from three places, functions that are never called by name, and a lazy loop. You trace it the way a strong engineer does, following execution from the outside in, and the token on the map is your trace moving from file to file. TIME is your reading clock.",
  fits: "Module 1 is the method; the rest of the course sharpens it. Module 2 gives you the tools (debugger, go to definition, grep), Module 3 goes deep on 'where does this come from' (imports, config, decorators, plugins), Module 4 on following data through transforms and classes, Module 5 on reading tests and git history for intent. Modules 6 to 8 apply the same method to a web API, a data pipeline repo and a whole product seen only from the outside.",
  whyDefault: "Most of a working engineer's time goes on reading code, not writing it, and most of that code was written by someone else. People get lost in two ways: they read files alphabetically, top to bottom, and drown; or they guess from names and get it wrong. The fix is one habit: start where execution starts and follow it, writing down what you find. In an interview, 'how do you get productive in a codebase you did not write?' is a standard question, and this module is the answer.",
  goal: [
    "Find how a Python project is started (console script in pyproject.toml, python -m and __main__.py, or a script with if __name__ == '__main__') and open the first function that runs",
    "Follow the call chain from the entry point to the output, separating what runs at import time from what runs when called",
    "Explain where any value comes from (default, environment variable or command-line flag) and how a function runs that nothing calls by name",
    "Read the main loop row by row, including a generator and a for ... else, and write a one-page map: entry, flow, hidden connections, config, side effects"
  ],
  essential: [
    ["Essential", "Outside in: README and packaging first, then the entry point, then follow calls. Never read files alphabetically"],
    ["Essential", "Three ways a Python project starts: [project.scripts] in pyproject.toml, python -m package (runs __main__.py), or a file with if __name__ == '__main__'"],
    ["Essential", "Import time vs call time: importing a module runs its top-level code (assignments, decorators); functions run only when called"],
    ["Essential", "A function with no callers is not dead code until you have checked decorators, registries, entry points and tests"],
    ["Essential", "Every value has an origin: default in code, a config file, an environment variable, a flag. Find the precedence once and write it down"],
    ["Good to know", "Generators are lazy: calling one reads nothing; the loop pulls one item at a time, and a used generator is empty"],
    ["Good to know", "for ... else: the else runs only when the loop finished without break"],
    ["Optional now", "Tools that automate parts of this (codemap.py from the lab, IDE call hierarchy, pyan or pydeps for call graphs). Module 2 covers them properly"]
  ],
  preCheck: [
    { q: "A README says 'run dailyflow run --date 2026-11-25'. There is no file called dailyflow.py. Where do you look first to find which Python function that command starts?",
      options: ["Search every file for 'def main'", "pyproject.toml (or setup.py / setup.cfg), the [project.scripts] section, which maps a command name to module:function", "The test folder"], answer: 1,
      explain: "Installed commands are declared in packaging. dailyflow = \"dailyflow.cli:main\" means: the command dailyflow runs the function main in dailyflow/cli.py. Searching for 'def main' can find several, and guessing is how people start reading the wrong file." },
    { q: "steps.py defines drop_cancelled(). A search of the whole project finds no line that calls drop_cancelled(...). What is the most likely explanation?",
      options: ["It is dead code and can be deleted", "It is called indirectly: a decorator, registry or plugin system stored the function and something loops over the stored functions", "Python calls every function in a module automatically"], answer: 1,
      explain: "Functions can be stored in lists or dicts and called from there. A decorator such as @step(10) runs when the module is imported and can add the function to a list. 'No callers by name' is a clue to look for registration, not proof of dead code." },
    { q: "rows = read_orders(path), and read_orders contains yield. How many lines of the file have been read right after that line runs?",
      options: ["All of them", "None: calling a generator function only creates a generator; reading starts when a loop asks for the first item", "Just the header"], answer: 1,
      explain: "A function with yield returns a generator object without running its body. Each next(), usually from a for loop, runs it up to the next yield. This is why debug lines like len(list(rows)) can silently use the data up." }
  ],
  analogy: {
    text: "Reverse engineering a project is like learning a new office building on your first day without a guide. You do not open every door on floor one, then every door on floor two. You start at the main entrance (the entry point), follow the route a visitor takes (the call chain) to the room where the real work happens (the main loop), and notice the doors that are not on the signboard but are used every day (decorators, registries, environment variables). As you go, you sketch a floor plan (your map). By lunch you cannot describe every cupboard, but you can take someone from the entrance to any room and explain what happens there.",
    breaksWhen: "A building does not change while you walk through it, but a program does: what is in a list, which settings apply and which branch runs can depend on the day's data, the machine and how it was started. So a map from reading must be checked against a real run (a breakpoint or a print), and the plan for one start command can be wrong for another, such as tests, which import code differently."
  },
  overview: {
    simple: "Reverse engineering a project means working out how it works from the project itself, when nobody can explain it to you. With Python code, you do it in a fixed order. First, what goes in and what comes out (README, sample data, output). Second, where it starts (packaging tells you which function a command runs). Third, follow the calls from that function, one hop at a time, noting each file. Fourth, for every important value, ask where it came from. Fifth, read the main loop with one real row in mind. Finally, write a one-page map and check it against a real run. You never need to read every line; you need to read the lines execution passes through.",
    detailed: "Treat the project as a system with boundaries. Inputs: command-line arguments, environment variables, files, network, database. Outputs: printed text, files, database writes, exit code. The entry point is declared in packaging: [project.scripts] in pyproject.toml (or console_scripts in setup.py or setup.cfg) creates a launcher that imports module and calls function; python -m pkg runs pkg/__main__.py; a plain script runs its if __name__ == '__main__' block. From there, read in two passes. Import pass: when a module is imported Python executes its top level once, top to bottom: imports, constants, class bodies, and decorator calls, which is where registries get filled. Call pass: follow the functions actually called, depth first for the main path and breadth first for helpers you can name by signature. For each value that changes behaviour, record its origin and precedence (here: dataclass default, then DAILYFLOW_* environment variable, then --min-amount flag). In loops, track the shape of one record (here a dict of strings from csv.DictReader that gains amount_inr) and the control flow (generator laziness, break, for ... else). Confirm the map with one instrumented run: breakpoint(), python -m pdb, or temporary prints of state, then remove them. Write the map down: entry, call chain, hidden connections, config origins, side effects, and open questions.",
    interview: "Interviewers ask 'how do you get up to speed in a codebase you did not write?' and want a method, not 'I read the code'. Say: I start from the boundaries: what it takes in and puts out. I find the entry point in packaging, then follow execution, not the folder tree. I separate import-time effects from call-time effects, because registries, decorators and module-level config hide control flow. I trace one real input through the main loop and confirm with a debugger run. I record where configuration comes from and its precedence. I write a one-page map and a list of open questions, and I make my first change small and covered by a test. Then give a concrete story: 'a function looked unused, but a decorator registered it; removing an import that looked unused broke production while tests stayed green'. The trap answers are 'read every file' and 'delete what has no callers'."
  },
  tradeoffs: [
    "Read statically vs run it: reading is safe and covers paths that your sample data never reaches; running with a breakpoint shows the real values and the real order. Do both: read to form a hypothesis, run to confirm it",
    "Depth first vs breadth first: follow the main path deep to the output first, then go wide on helpers. Going wide first spreads 40 minutes over files that matter equally little",
    "Explicit wiring vs registries and decorators: a registry makes adding a step one decorator, but hides the call graph from grep and from readers. When you write code, prefer explicit lists unless there are many plug-ins",
    "Environment variables vs flags vs config files: environment is convenient for deployments, but invisible when you read a command. Log effective settings at start-up so a reader sees them",
    "Streaming vs collecting: a generator keeps memory flat, but collecting rows in a list (kept here) is simpler and fine for thousands of rows; it breaks at tens of millions"
  ],
  facts: {
    problem: "You must change, fix, review, or explain software that you did not write and whose author is not available, often under time pressure. Reverse engineering turns 'a folder of files' into a model of how it works that you can explain and act on.",
    useWhen: "First week on a team, being asked to fix a bug in an unfamiliar repo, reviewing a pull request in code you do not own, evaluating an open-source library before depending on it, migrating a legacy job, or explaining a vendor tool's behaviour. Also before every interview that includes a code-reading round.",
    avoidWhen: "Do not reverse engineer what is documented and trustworthy: read the docs first. Do not spend hours mapping parts that execution never reaches for your question. And do not reverse engineer software whose licence or terms forbid it; reading your own team's code is always fine.",
    numbers: "E.G. this scene: 9 Python files, 145 lines, mapped in about 45 minutes. A typical first map of a 5,000-line service takes one to two days and covers perhaps a fifth of the lines, the fifth that execution passes through. Rule of thumb: your first map should fit on one page.",
    tools: "An editor with go to definition and find references (VS Code with the Python extension, PyCharm), grep or ripgrep, python -m pdb and breakpoint(), print and logging, the traceback module, python -X importtime, the lab's codemap.py, and for bigger projects pydeps or pyan for import and call graphs.",
    failsHow: "Reading the wrong entry point, missing import-time side effects (decorators, registries, module-level config), deleting code that looks unused, trusting the default when an environment variable overrides it, debugging the line in the traceback instead of the cause upstream, and consuming a generator while inspecting it."
  },
  layers: { you: ["you", "terminal"], docs: ["readme", "pyproject"], entry: ["cli", "config", "env"], core: ["pipeline", "registry", "steps"], io: ["io", "csv", "db"] },
  seqOrder: ["you", "readme", "pyproject", "cli", "env", "config", "pipeline", "registry", "steps", "io", "csv", "db", "terminal"],
  zones: [
    { id: "youz", x: 12, y: 18, w: 128, h: 470, label: "YOU", cls: "region" },
    { id: "docz", x: 160, y: 18, w: 400, h: 150, label: "DOCS + PACKAGING", cls: "az" },
    { id: "envz", x: 580, y: 18, w: 288, h: 150, label: "OUTSIDE THE CODE", cls: "az" },
    { id: "pkgz", x: 160, y: 185, w: 560, h: 303, label: "PACKAGE dailyflow/", cls: "region" },
    { id: "datz", x: 730, y: 185, w: 138, h: 303, label: "DATA", cls: "az" }
  ],
  nodes: [
    { id: "you", kind: "person", label: "You, new joiner", short: "You", sub: "first morning", x: 76, y: 110 },
    { id: "terminal", kind: "laptop", label: "Terminal", short: "Terminal", sub: "output + debugger", x: 76, y: 330 },
    { id: "readme", kind: "doc", label: "README.md", short: "README", sub: "what + how to run", x: 270, y: 92 },
    { id: "pyproject", kind: "doc", label: "pyproject.toml", short: "pyproject", sub: "[project.scripts]", x: 450, y: 92 },
    { id: "env", kind: "cloud", label: "Environment", short: "Env", sub: "DAILYFLOW_* vars", x: 724, y: 92 },
    { id: "cli", kind: "gateway", label: "cli.py · main()", short: "cli", sub: "parse args", x: 236, y: 265 },
    { id: "config", kind: "chip", label: "config.py", short: "config", sub: "Settings", x: 236, y: 425 },
    { id: "pipeline", kind: "fleet", label: "pipeline.py", short: "pipeline", sub: "run_pipeline() loop", x: 420, y: 265 },
    { id: "registry", kind: "tray", label: "registry.py", short: "registry", sub: "STEPS list", x: 610, y: 265 },
    { id: "steps", kind: "lens", label: "steps.py", short: "steps", sub: "3 @step functions", x: 610, y: 425 },
    { id: "io", kind: "scale", label: "io.py", short: "io", sub: "read + write", x: 420, y: 425 },
    { id: "csv", kind: "doc", label: "orders CSV", short: "CSV", sub: "8 rows, 25 Nov", x: 800, y: 265 },
    { id: "db", kind: "cylinder", label: "dailyflow.db", short: "SQLite", sub: "city_daily table", x: 800, y: 425 }
  ],
  links: [
    { from: "you", to: "readme" }, { from: "readme", to: "pyproject" }, { from: "pyproject", to: "cli" },
    { from: "cli", to: "config" }, { from: "env", to: "config" }, { from: "cli", to: "pipeline" },
    { from: "pipeline", to: "registry" }, { from: "registry", to: "steps" }, { from: "pipeline", to: "steps" },
    { from: "pipeline", to: "io" }, { from: "io", to: "csv" }, { from: "io", to: "db" },
    { from: "cli", to: "terminal" }, { from: "terminal", to: "you" }
  ],
  infoAt: [14, 508],
  load: { min: 1000, max: 1000000000, start: 30, unit: "order rows in one day's CSV" },
  loadModel: function (n, f) {
    var id = f.id, use = {}, fmt = window.COURSE.fmtDur;
    var keptRows = n * 5 / 8;                 /* same mix as the sample: 5 of 8 rows kept */
    var memGB = keptRows * 800 / 1e9;         /* E.G. ~800 bytes per kept row: a dict of 7 short strings plus a float */
    var runMs = 50 + n * 0.005;               /* E.G. ~5 microseconds per row: csv parsing plus three Python function calls */
    use.io = Math.min(1, runMs / 600000); use.steps = Math.min(1, runMs / 500000); use.pipeline = Math.min(1, memGB / 16);
    use.db = 0.02; use.registry = 0.01; use.config = 0.01; use.cli = 0.01;
    var head = n.toLocaleString("en-IN") + " ROWS · E.G. RUN ≈ " + fmt(runMs).toUpperCase() + " · KEPT LIST ≈ " + (memGB < 1 ? Math.max(1, Math.round(memGB * 1000)) + " MB" : (Math.round(memGB * 10) / 10) + " GB");
    if (id === "import") return { use: use, ok: false, line1: n.toLocaleString("en-IN") + " ROWS · CRASH AT SUMMARISE",
      line2: "Size makes no difference: with the steps never registered, the first summarise() line that reads amount_inr raises KeyError, at 8 rows or 8 million." };
    if (id === "generator") return { use: { io: use.io, pipeline: 0.01 }, ok: false, line1: head.replace(/KEPT LIST.*$/, "LOOP SEES 0 ROWS"),
      line2: "The debug line reads the whole file once to count it, so the run takes the same time and then processes nothing. Bigger files only make the wasted read longer." };
    return { use: use, ok: memGB < 16, line1: head,
      line2: n <= 1e6 ? "E.G. comfortable: the generator streams rows from disk, and the kept list is small. Reading this code tells you where the limit will be before you hit it: the line kept.append(row)." :
        n <= 2e7 ? "E.G. still runs, but memory climbs with the kept list in pipeline.py while io.py stays flat. A reader who noticed that the list is only used by summarise() can fix it by summing inside the loop." :
        "E.G. the kept list no longer fits in a 16 GB laptop: the process is killed or swaps. The bottleneck is one line found by reading, not by profiling: collect totals in the loop instead of collecting rows." };
  },
  steps: []
};
