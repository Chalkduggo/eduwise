/* ===== Module 1: glossary, flashcards, wrap-up, next (part F) ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function g(term, plain, formal, example) { return { term: term, plain: plain, formal: formal, example: example }; }

  M.glossary = [
    g("CPython", "The standard Python program you install from python.org.", "The reference implementation of Python, written in C: compiler plus bytecode virtual machine.", "python3 --version → Python 3.13.x"),
    g("Token", "One 'word' of Python source.", "The smallest unit the tokenizer produces: NAME, NUMBER, STRING, OP, NEWLINE, INDENT, DEDENT.", "total, *, (, 2"),
    g("AST", "A tree that shows the structure of your code.", "Abstract syntax tree: the parser's output, one node per construct, without brackets or spacing.", "Assign(targets=[Name('with_tax')], value=Call(...))"),
    g("Bytecode", "The simple instructions Python actually runs.", "A compact, version-specific instruction set executed by the CPython VM, stored in code objects.", "LOAD_NAME total · BINARY_OP * · STORE_NAME with_tax"),
    g("Code object", "The compiled form of a module or function.", "Holds bytecode, constants, names and line tables; cached in .pyc files for imported modules.", "compile(src, 'daily_sales.py', 'exec')"),
    g("Virtual machine (eval loop)", "The part that carries out bytecode one instruction at a time.", "CPython's interpreter loop that executes code objects inside frames with a value stack.", "Runs STORE_NAME rate after LOAD_CONST 0.18"),
    g("Object", "Any value in Python: a number, a list, a function.", "A heap-allocated structure with identity, type and value, plus a reference count in CPython.", "the float 300.0"),
    g("Identity (id)", "Which object it is, like a serial number.", "An integer unique among live objects; in CPython the memory address.", "id(report) != id(prices)"),
    g("Name / variable", "A label that points at an object.", "An identifier bound to an object in a namespace.", "prices → the list object"),
    g("Binding", "Attaching a name to an object.", "Assignment, import, def, for and function parameters bind names; they never copy objects.", "report = prices binds a second name"),
    g("Namespace", "A table from names to objects.", "A mapping (a dict for modules and classes) holding a scope's bindings.", "globals()['rate']"),
    g("LEGB", "The order Python searches for a name.", "Local, Enclosing, Global, Built-in scopes, searched at run time.", "sum found in builtins"),
    g("Dynamic typing", "Names can point at any type, and can change.", "Types are attached to objects, not to names; checked at run time.", "x = 5; x = 'five'"),
    g("Strong typing", "Python will not silently mix incompatible types.", "Operations check operand types and raise TypeError instead of converting implicitly.", "0 + '120.0' → TypeError"),
    g("Mutable / immutable", "Can or cannot be changed after creation.", "Mutable objects support in-place change (list, dict, set); immutable ones never change (int, float, str, tuple).", "prices.append(1) vs 'abc'.upper() returns a new str"),
    g("Aliasing", "Two names pointing at one object.", "Multiple references to the same mutable object, so a change through one is visible through all.", "report = prices"),
    g("Shallow / deep copy", "Copy the outer container only, or everything inside too.", "copy.copy duplicates one level and shares elements; copy.deepcopy recursively duplicates.", "list(prices) vs copy.deepcopy(rows)"),
    g("Reference count", "How many things point at an object.", "CPython's per-object counter; the object is freed when it reaches zero. A cycle collector handles loops.", "the temporary 1.18 is freed after the multiply"),
    g("Exit code", "The number a program returns to say how it ended.", "Process status: 0 for success, non-zero (1 for an unhandled exception) for failure.", "echo $? → 0")
  ];

  M.flashcards = [
    { q: "Compiled or interpreted?", a: "Both: compiled to bytecode, then interpreted by the CPython VM." },
    { q: "Order of stages when you run a script?", a: "Read bytes → tokenize → parse to AST → compile to bytecode → run in the eval loop." },
    { q: "Syntax error on line 50 of 100. How many lines run?", a: "None. The whole file is parsed before execution." },
    { q: "When is a NameError raised?", a: "Only when the line that uses the name actually runs." },
    { q: "What does assignment do?", a: "Binds a name to an object. It never copies." },
    { q: "Three properties of every object?", a: "Identity (id), type, value." },
    { q: "Dynamic vs strong typing?", a: "Dynamic: names can point at any type. Strong: operations refuse mismatched types (TypeError)." },
    { q: "Mutable built-ins? Immutable?", a: "Mutable: list, dict, set. Immutable: int, float, str, tuple, frozenset, bool, None." },
    { q: "== vs is?", a: "== equal values; is the same object. Use is only for None, True, False." },
    { q: "Three ways to shallow-copy a list?", a: "list(x), x.copy(), x[:] (also [*x], copy.copy)." },
    { q: "LEGB?", a: "Local, Enclosing, Global, Built-in: the name lookup order." },
    { q: "Memory for 1 M floats in a list?", a: "About 32 MB: 24 B per float object + 8 B per slot." },
    { q: "When is an object freed in CPython?", a: "When its reference count hits 0; cycles by the garbage collector." }
  ];

  M.summary = [
    "Running python3 script.py starts CPython, which reads the file, tokenizes it, parses the whole file into an AST and compiles it to bytecode before any line runs.",
    "So SyntaxError and IndentationError stop everything up front; NameError and TypeError appear only when their line executes.",
    "The VM runs bytecode one instruction at a time in a frame; module names live in the globals dict, looked up in LEGB order.",
    "Every value is an object with an id, a type and a value. Names have no type: Python is dynamically but strongly typed.",
    "Assignment and argument passing bind names to objects; they never copy. Containers hold references.",
    "Mutable objects (list, dict, set) can change in place, so aliases see each other's changes. Immutable objects (int, float, str, tuple) are safe to share.",
    "Copy deliberately: list(x), x.copy() or x[:] for one level, copy.deepcopy for nested data. Use == for values and is for None.",
    "Convert text to numbers where data enters the program, and remember that exit code 0 means no crash, not a correct answer."
  ];

  M.cheatsheet = [
    "STAGES    read UTF-8 → tokenize → parse (AST) → compile (bytecode) → VM eval loop",
    "ERRORS    before run: SyntaxError, IndentationError · at run: NameError, TypeError, ValueError …",
    "OBJECT    id · type · value · refcount    type(x)  id(x)  sys.getsizeof(x)",
    "NAMES     x = obj binds, never copies · LEGB lookup at run time · don't shadow list/sum/id",
    "MUTABLE   list dict set (and most objects)  ·  IMMUTABLE int float str tuple frozenset bool None",
    "COPY      list(x) / x.copy() / x[:] shallow · copy.deepcopy(x) nested",
    "COMPARE   == values · is identity · x is None · floats: math.isclose · money: Decimal",
    "PEEK      python3 -m tokenize f.py · ast.dump(ast.parse(src)) · python3 -m dis f.py",
    "MEMORY    float 24 B · int 28 B · list 56 B + 8 B/slot · 1 M floats in a list ≈ 32 MB",
    "EXIT      0 = no unhandled exception · 1 = traceback · echo $?"
  ];

  M.checklist = [
    { kind: "Explain", text: "the five stages from python3 script.py to output, and where each kind of error appears" },
    { kind: "Explain", text: "names vs objects: id, type, value, and why assignment never copies" },
    { kind: "Explain", text: "mutable vs immutable, aliasing, and shallow vs deep copy, with the report = prices example" },
    { kind: "Do", text: "show the tokens, AST and bytecode of a line with tokenize, ast and dis (Lab 1)" },
    { kind: "Do", text: "use id(), is and == to prove whether two names share an object" },
    { kind: "Debug", text: "a SyntaxError vs a NameError vs a TypeError from a traceback, and an aliasing bug that raises nothing" }
  ];

  M.teachBack = "In chat, explain in your own words: in the SyntaxError replay nothing printed, but in the TypeError replay lines 2 and 3 ran. Why the difference? And in the Alias replay, why did the item count change when line 9 never touched report?";

  M.whatChanged = "What changed: you followed one 9-line script from the terminal to its exit code. The whole file was checked and compiled to bytecode before any line ran; each line then bound a name to an object on the heap; sum was found in builtins at run time; and one explicit copy, list(prices), was the difference between Items sold: 3 and a silently wrong 4.";

  M.progressNote = "PROGRESS NOTE · Python course\nDone: Module 1 (how CPython runs code, names and objects, types, mutability, aliasing, == vs is, errors and exit codes)\nLab 1: [done / not done]   Quiz 1: [score] of 5\nMy speed.py lines: build [__] ms · loop [__] ms · sum() [__] ms\nWeak spots: [fill in from quiz misses, or leave for me to fill]";

  M.next = { id: "m2", label: "Module 2", title: "Numbers, strings and control flow",
    text: "We open the objects you met here. You will see why float money totals drift and how Decimal fixes them, slice and format strings for reports, clean messy text from a CSV, and write if, for and while loops, including truthiness, break and continue, the walrus operator and match. The scene follows one messy CSV row being cleaned, validated and turned into a dashboard number.",
    how: "Take the 5-question quiz, send me your score, your teach-back and your speed.py lines, then say \"next module\"." };
})();
