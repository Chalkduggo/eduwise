/* ===== Module 1 core: overview, scene layout, load model (part B) ===== */
window.COURSE.modules.m1 = {
  id: "m1",
  label: "Module 1",
  duration: "about 35 minutes plus a 20-minute lab",
  title: "How Python runs your code: names, objects, types",
  subtitle: "One 9-line sales script, followed from the terminal to the last byte of output",
  scenario: "Every morning a small script, daily_sales.py, totals yesterday's prices, adds 18% GST and prints the number that goes on the sales dashboard. Follow one run of it: you type python3 daily_sales.py, Python reads the file, checks the whole thing for syntax, turns it into bytecode, and only then starts running lines. Watch each line create objects on the heap and bind names to them, see how sum is found, why report = list(prices) matters, and what reaches the terminal. The decode shows the real artifact at every hop: the command, the bytes, the tokens, the AST, the bytecode, the namespace and the objects.",
  fits: "Module 1 is the mental model every later module stands on. Strings and numbers (Module 2) are objects with types; collections (Module 3) hold references, which is where aliasing bites; functions (Module 4) create new namespaces; errors (Module 5) are what you saw in the failure replays; and performance (Module 10) starts from the bytecode loop you watch here.",
  whyDefault: "Most confusing Python bugs, such as a list that changes 'by itself', a NameError that appears only on Tuesdays, or '120.0' + 5 failing, come from not knowing when Python checks your code and what a variable really is. One short script is enough to see both.",
  goal: [
    "Describe what happens between typing python3 script.py and seeing output: read, tokenize, parse, compile to bytecode, run in the VM",
    "Explain names and objects: a variable is a name bound to an object, every object has an id, a type and a value, and assignment never copies",
    "Predict which errors appear before any line runs (SyntaxError) and which only when a line runs (NameError, TypeError)",
    "Tell mutable from immutable types, spot an aliasing bug, and choose == or is correctly"
  ],
  essential: [
    ["Essential", "Python compiles the whole file to bytecode first, then runs it line by line in a virtual machine"],
    ["Essential", "A variable is a name pointing at an object; assignment binds a name, it never copies"],
    ["Essential", "Every object has an id (identity), a type and a value; types belong to objects, not to names"],
    ["Essential", "Mutable (list, dict, set) vs immutable (int, float, str, tuple), and why aliasing only bites mutable objects"],
    ["Essential", "== compares values, is compares identity; use is only for None, True, False"],
    ["Good to know", "Name lookup order: local, enclosing, global, built-in (LEGB)"],
    ["Good to know", "Reference counting frees an object when no name or container points at it any more"],
    ["Optional now", "The exact bytecode instructions change between Python versions; read them, do not memorise them"]
  ],
  preCheck: [
    { q: "Line 5 of a 9-line script has a missing closing bracket. Line 1 is print(\"start\"). What do you see when you run it?",
      options: ["start, then an error at line 5", "Only a SyntaxError; start is never printed", "start, and Python skips line 5"], answer: 1,
      explain: "Python parses and compiles the whole file before running any of it. A syntax error stops everything at that stage, so line 1 never runs. Lab 1 shows this with a real run." },
    { q: "a = [1, 2]; b = a; b.append(3). What is a now?",
      options: ["[1, 2]", "[1, 2, 3]", "An error"], answer: 1,
      explain: "b = a does not copy. Both names point at the same list object, so changing it through b is visible through a. This is aliasing, the core idea of this module." },
    { q: "x = 5, then x = \"five\". What happened?",
      options: ["An error: x is an int", "The name x now points at a str object; the int 5 is unchanged", "The int 5 was turned into a string"], answer: 1,
      explain: "Names have no type; objects do. Rebinding moves the name to a different object. The old object is freed if nothing else refers to it." }
  ],
  analogy: {
    text: "Think of Python's memory as a warehouse of labelled boxes and a wall of sticky notes. Objects are the boxes: each has a serial number (id), a kind printed on the side (type) and contents (value). Names are sticky notes on a board, each with a string tied to one box. x = 5 writes a note 'x' and ties it to a box holding 5. b = a writes a new note and ties it to the same box as a, it does not build a second box. Before the warehouse opens, an inspector reads your entire instruction sheet: one illegible line and nobody does any work that day.",
    breaksWhen: "Small integers and some strings are pre-built and shared, so two notes may point at the same box even when you did not ask for it (a = 256; b = 256; a is b gives True). Boxes for immutable values cannot be opened and changed, so for ints, floats, strings and tuples the shared box never causes surprises; only mutable boxes, such as lists and dicts, do."
  },
  overview: {
    simple: "When you run a Python script, Python first reads the whole file and checks that it is valid Python, like a teacher checking an essay for grammar before reading it out. If one bracket is missing, nothing runs at all. If the file is fine, Python turns it into a simpler list of instructions called bytecode and then carries them out one at a time. Each line like total = sum(prices) creates a value (an object) somewhere in memory and sticks a name on it. Names are just labels: two labels can point at the same list, so changing the list through one label changes what the other one sees. That one fact explains most 'my data changed by itself' bugs.",
    detailed: "CPython, the standard interpreter, runs a script in stages. It reads the bytes and decodes them as UTF-8, the tokenizer splits the text into tokens (NAME, OP, NUMBER), the parser builds an abstract syntax tree (AST) for the whole file, and the compiler turns the AST into a code object holding bytecode, constants and names. SyntaxError and IndentationError are raised here, before any line runs. Then the virtual machine's evaluation loop executes the bytecode with a frame whose global namespace is a dict. STORE_NAME binds a name to an object; LOAD_NAME looks a name up in locals, then globals, then builtins, and raises NameError only when that instruction actually runs. Every value is a heap object with an id, a type and a value; CPython frees an object when its reference count reaches zero. Assignment and argument passing copy references, never objects. Immutable objects (int, float, str, tuple, frozenset) cannot change after creation, so sharing them is safe. Mutable objects (list, dict, set, most class instances) can, so two names bound to one list see each other's changes. list(x), x.copy() and x[:] make a shallow copy: a new list holding the same element objects. Imported modules are cached as .pyc files in __pycache__; the main script is compiled fresh on each run.",
    interview: "When asked 'is Python compiled or interpreted?', say: both. CPython compiles source to bytecode, then interprets that bytecode in a VM; there is no separate compile step you run, and SyntaxErrors appear before execution while NameErrors and TypeErrors appear only when the line runs, which is why linters and tests matter. When asked about variables, say names are references bound to objects, Python is dynamically typed but strongly typed (it refuses '120.0' + 5), and assignment never copies. Show you know mutability: aliasing bugs, shallow vs deep copy, the mutable default argument trap, and why only immutable objects can be dict keys. Finish with == vs is: equality vs identity, and use is only with singletons like None. Strong candidates mention that small ints are cached, so 'is' on numbers sometimes appears to work, which is exactly why it is a bug."
  },
  tradeoffs: [
    "Dynamic typing vs safety: no type declarations means fast prototyping, but type mistakes surface only at run time. Type hints plus a checker (mypy, pyright) win back much of the safety",
    "Sharing vs copying: binding a second name is free and instant; copying costs O(n) time and memory but protects you from aliasing. Copy when the code that changes the data is not the code that owns it",
    "Shallow vs deep copy: list(x) copies one level and is cheap; copy.deepcopy copies everything nested and is slow. Most flat lists of numbers or strings only need the shallow copy",
    "Interpreted bytecode vs compiled code: the eval loop makes Python flexible and easy to debug, and also roughly 10 to 100 times slower than C for tight loops; built-ins like sum, and libraries like NumPy, run the loop in C",
    "Objects everywhere vs memory: every float is a 24-byte object plus an 8-byte list slot, so 1 million floats in a list take about 32 MB, against 8 MB in a NumPy array"
  ],
  facts: {
    problem: "Bugs that look random: data that changes without being touched, errors that appear only when a rarely-used line runs, and text from a CSV that will not add up. A correct model of how Python runs code and what a variable is removes most of them.",
    useWhen: "Reading any traceback, reviewing code that passes lists or dicts between functions, cleaning data that arrives as text, choosing between == and is, and answering 'how does Python work?' in interviews.",
    avoidWhen: "Do not try to optimise by reading bytecode in everyday work: measure first. Do not rely on id() values or small-int caching in real code; they are implementation details.",
    numbers: "E.G. CPython 3.13: interpreter start ≈ 12 to 20 ms; float object 24 B; small int 28 B; empty list 56 B plus 8 B per slot; about 32 B per float in a list; a pure-Python loop step ≈ 30 to 100 ns; built-in sum ≈ 5 ns per float.",
    tools: "python3 and the REPL, python -m dis, the ast and tokenize modules, id(), type(), sys.getsizeof, sys.getrefcount, copy.copy and copy.deepcopy, ruff or pyflakes for undefined names, mypy for types, Python Tutor for drawing names and objects.",
    failsHow: "SyntaxError or IndentationError before anything runs; NameError from a typo in a branch that tests never reached; TypeError when text from a file meets a number; aliasing when two names share one list; is used where == was meant."
  },
  layers: { you: ["term", "py", "out"], compile: ["src", "tok", "parse", "comp"], run: ["vm", "ns"], mem: ["heap"] },
  seqOrder: ["term", "py", "src", "tok", "parse", "comp", "vm", "ns", "heap", "out"],
  zones: [
    { id: "youz", x: 12, y: 18, w: 136, h: 470, label: "YOU", cls: "az" },
    { id: "compz", x: 156, y: 18, w: 312, h: 470, label: "COMPILE · BEFORE ANY LINE RUNS", cls: "region" },
    { id: "runz", x: 476, y: 18, w: 190, h: 470, label: "RUN", cls: "region" },
    { id: "memz", x: 674, y: 18, w: 194, h: 470, label: "MEMORY", cls: "az" }
  ],
  nodes: [
    { id: "term", kind: "person", label: "You · terminal", short: "You", sub: "$ python3 daily_sales.py", x: 80, y: 110 },
    { id: "py", kind: "laptop", label: "python3", short: "python3", sub: "CPython 3.13 process", x: 80, y: 262 },
    { id: "out", kind: "chart", label: "stdout", short: "stdout", sub: "terminal / dashboard log", x: 80, y: 412 },
    { id: "src", kind: "doc", label: "daily_sales.py", short: "Source", sub: "9 lines · 305 bytes", x: 232, y: 110 },
    { id: "tok", kind: "gateway", label: "Tokenizer", short: "Tokens", sub: "text → 77 tokens", x: 392, y: 110 },
    { id: "parse", kind: "scale", label: "Parser", short: "AST", sub: "tokens → syntax tree", x: 392, y: 285 },
    { id: "comp", kind: "chip", label: "Compiler", short: "Bytecode", sub: "AST → code object", x: 232, y: 412 },
    { id: "vm", kind: "fleet", label: "Virtual machine", short: "VM", sub: "eval loop · 1 instr at a time", x: 571, y: 185 },
    { id: "ns", kind: "tray", label: "Namespaces", short: "Names", sub: "globals dict · builtins", x: 571, y: 400 },
    { id: "heap", kind: "cylinder", label: "Heap objects", short: "Heap", sub: "id · type · value · refcount", x: 771, y: 262 }
  ],
  links: [
    { from: "term", to: "py" }, { from: "py", to: "src" }, { from: "src", to: "tok" }, { from: "tok", to: "parse" },
    { from: "parse", to: "comp" }, { from: "comp", to: "vm" }, { from: "vm", to: "ns" }, { from: "vm", to: "heap" },
    { from: "ns", to: "heap" }, { from: "vm", to: "out" }, { from: "out", to: "term" }
  ],
  infoAt: [14, 508],
  load: { min: 1000, max: 100000000, start: 62, unit: "rows in the real sales file" },
  loadModel: function (n, f) {
    var use = {}, id = f.id, t, mem, fmt = window.COURSE.fmtDur, BUD = 10000, RAM = 2e9;
    if (id === "syntax") {
      use.parse = 1;
      return { use: use, ok: false, line1: "SYNTAXERROR · 0 ROWS PROCESSED AT ANY SIZE", line2: "The file never compiles, so the size of the data does not matter: nothing runs." };
    }
    if (id === "typeerror") {
      mem = n * 54; use.vm = 1; use.heap = mem / RAM;
      return { use: use, ok: false, line1: "TYPEERROR ON ROW 1 · 0 + '120.0'", line2: "E.G. the text values also cost about 54 B per row instead of 32 B, and the job still dies on the first one." };
    }
    var per = id === "alias" ? 32 : 40;
    t = 15 + n * 6.5e-5 + n * 5.3e-6 + (id === "alias" ? 0 : n * 3e-6);
    mem = n * per;
    use.vm = t / BUD; use.heap = mem / RAM; use.ns = 0.05; use.py = t / BUD;
    var over = use.vm >= 1 || use.heap >= 1;
    return { use: use, ok: !over && id !== "alias",
      line1: (id === "alias" ? "ALIAS · NO COPY" : "LIST OF FLOATS + SHALLOW COPY") + " · E.G. " + fmt(t) + " OF 10 s · " + Math.round(mem / 1e6).toLocaleString("en-IN") + " MB OF 2 GB",
      line2: id === "alias" ? "Saves 8 B per row by not copying, and reports Items sold = rows + 1. Cheaper and wrong." :
        use.heap >= 1 ? "E.G. at about 32 + 8 B per row the lists no longer fit in 2 GB: stream rows with a generator (Module 8) or use pandas/NumPy at 8 B per value (Module 9)" :
        over ? "E.G. building millions of float objects one by one is the slow part, not sum(): push the work into C with NumPy or pandas (Module 9)" :
        "E.G. healthy: each row is one float object (24 B) plus a slot in each list (8 B + 8 B for the copy)"
    };
  },
  steps: []
};
