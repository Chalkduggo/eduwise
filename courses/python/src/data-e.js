/* ===== Module 1: failures, practice, mistakes, interview (part E) ===== */
(function () {
  var M = window.COURSE.modules.m1;

  M.failures = [
    { id: "none", label: "Healthy (copy, then append)", note: "" },
    { id: "syntax", label: "SyntaxError: a missing bracket", killNodes: ["comp", "vm", "ns", "heap"],
      note: "Rewind. Someone edits line 5 on the server and deletes one ) by accident: with_tax = round(total * (1 + rate, 2). Nobody runs it before the 7 AM job.",
      fix: "Fix: run the file (or ruff check, or let your editor underline it) before shipping, and read the caret: Python points at the bracket it could not close. Because parsing covers the whole file, a syntax error costs zero rows of work, at any data size, and is the cheapest error to catch: a CI step that runs python -m py_compile on every file catches it.",
      patch: {
        4: { type: "fail", info: "SyntaxError: '(' was never closed (line 5) · the parse stops here",
             caption: "The parser reaches the end of line 5 with an open bracket and cannot fit the tokens into the grammar. It raises SyntaxError and points a caret at the unclosed (.",
             why: "Syntax is checked for the whole file before anything runs, so the error appears no matter which line it is on.", tip: "One bad bracket stops the whole file.", decode: { parts: [{ name: "Error", share: 50, fields: [{ k: "Type", v: "SyntaxError", note: "Raised by the parser, before the VM starts." }, { k: "Where", v: "line 5, the ( after round", note: "The caret marks the bracket that was opened and never closed. The real mistake is often just after it." }] }, { name: "Cost", share: 50, fields: [{ k: "Lines run", v: "0", note: "Compile-time error: all or nothing." }] }], raw: "  File \"daily_sales.py\", line 5\n    with_tax = round(total * (1 + rate, 2)\n                    ^\nSyntaxError: '(' was never closed" } },
        5: null, 6: null, 7: null, 8: null, 9: null, 10: null, 11: null, 12: null, 13: null,
        14: { type: "fail", from: "py", info: "Traceback to stderr · exit code 1 · 'line 1 ran' is NEVER printed",
              caption: "Python prints the SyntaxError to stderr and exits with code 1. Not one line ran: even a print on line 1 would not appear. The dashboard shows yesterday's number.",
              why: "Compile-time errors are all-or-nothing. That makes them loud, which is good: they cannot hide." }
      } },
    { id: "typeerror", label: "TypeError: prices read as text", killNodes: [],
      note: "This time the prices come from a CSV export, and csv.reader gives every field as a string: prices = [\"120.0\", \"80.5\", \"99.5\"]. The file looks the same when printed.",
      fix: "Fix: convert at the boundary, the moment data enters your program: prices = [float(p) for p in raw] (or Decimal(p) for money), and fail clearly on bad rows. Python is strongly typed: it will not guess that '120.0' is a number. pandas read_csv infers numeric types for you, but check df.dtypes, because one stray 'N/A' turns the whole column into text.",
      patch: {
        8: { type: "write", info: "prices = ['120.0', '80.5', '99.5'] · a list of 3 str objects (46 B each)",
             caption: "Line 3 now builds a list of three strings. Nothing complains: a list can hold anything, and printing it looks almost the same.",
             why: "Dynamic typing: the name and the list accept any object. The type mistake is still invisible.", tip: "Looks like numbers. Is text." },
        9: { type: "fail", info: "sum(prices): 0 + '120.0' → TypeError: unsupported operand type(s) for +: 'int' and 'str'",
             caption: "sum starts from 0 and tries 0 + '120.0'. int and str do not add, so Python raises TypeError on line 4, at the very first item.",
             why: "Strong typing: Python refuses to mix text and numbers instead of guessing. The error appears only now, when the line runs, not at compile time.", decode: { parts: [{ name: "Error", share: 50, fields: [{ k: "Type", v: "TypeError", note: "Raised by the VM while running line 4." }, { k: "Message", v: "unsupported operand type(s) for +: 'int' and 'str'", note: "sum's start value 0 (int) met '120.0' (str)." }] }, { name: "Cause", share: 50, fields: [{ k: "Fix at the boundary", v: "[float(p) for p in raw]", note: "Convert text to numbers where data enters the program." }] }], raw: "Traceback (most recent call last):\n  File \"daily_sales.py\", line 4, in <module>\n    total = sum(prices)\nTypeError: unsupported operand type(s) for +: 'int' and 'str'" } },
        10: null, 11: null, 12: null, 13: null,
        14: { type: "fail", from: "py", info: "Traceback (line 4) to stderr · exit code 1 · lines 2 and 3 DID run",
              caption: "Python prints the traceback, naming line 4, and exits with code 1. Unlike the syntax error, lines 2 and 3 ran: a print on line 1 would have appeared.",
              why: "Run-time errors happen at the line that runs, so everything before it already happened. In a longer job that might include writing half a file." }
      } },
    { id: "alias", label: "Alias, not a copy", killNodes: [],
      note: "A tidy-up 'simplifies' line 6 to report = prices, reasoning that copying is wasteful. Every test still passes, because no test checks the item count.",
      fix: "Fix: copy when you intend to change a list that someone else also uses: report = list(prices), prices.copy(), prices[:], or build a new list directly with report = [*prices, with_tax]. Better still, avoid mutating inputs at all. Add an assertion or test on the item count. Use id() or the is operator when debugging to check whether two names share one object.",
      patch: {
        11: { type: "write", info: "report = prices · NO new list · two names → one list (same id) · report is prices → True",
              caption: "Line 6 now binds a second name to the existing list. No object is created; report and prices are two sticky notes tied to one list.",
              why: "Assignment never copies. It is fast and free, and that is exactly why it is easy to do by accident.", tip: "Two names, one list." },
        12: { type: "fail", info: "report.append(354.0) changes THE list · prices now has 4 items",
              caption: "append changes the one shared list. Through the name prices, the list now holds the three prices and the tax total.",
              why: "Mutation is visible through every name bound to the object. No error is raised: Python did exactly what was written." },
        13: { type: "fail", info: "'Total with GST: 354.0' · 'Items sold: 4' (wrong, no error)",
              caption: "The total is still right, but the item count is 4: the tax line has been counted as an item sold. On the real file, every day's count is one too high.",
              why: "Aliasing bugs show up far from their cause: the bad line is 6, the wrong number appears on line 9.", decode: { parts: [{ name: "Names", share: 50, fields: [{ k: "report is prices", v: "True", note: "Same object, same id: an alias." }, { k: "len(prices)", v: "4", note: "The tax total became an item." }] }, { name: "Output", share: 50, fields: [{ k: "Errors", v: "none \u00b7 exit code 0", note: "Only a check on the answer catches this." }] }], raw: ">>> report = prices\n>>> report is prices\nTrue\n>>> report.append(with_tax)\n>>> prices\n[120.0, 80.5, 99.5, 354.0]\n\n$ python3 daily_sales.py\nTotal with GST: 354.0\nItems sold: 4" } },
        14: { type: "resp", info: "Exit code 0 · scheduler reports success · dashboard shows the wrong count",
              caption: "The script exits with code 0. The scheduler is happy and the dashboard shows Items sold: 4. Someone notices a week later when the count does not match the warehouse.",
              why: "The most expensive bugs pass every check that does not look at the answer." }
      } }
  ];

  M.practice = [
    { level: "Easy", task: "For each, say whether it fails BEFORE any line runs or only WHEN its line runs, and name the error: (a) if total > 100 (missing colon); (b) print(totl) where totl was never defined; (c) '5' + 5; (d) a line indented with one extra space at the top level.",
      hint1: "Ask: is this about grammar (the parser can tell) or about what a name or object turns out to be (only the VM can tell)?",
      hint2: "Grammar and indentation are checked when the file is parsed. Names and types are checked when the instruction runs.",
      solution: "(a) before: SyntaxError: expected ':' · (b) when it runs: NameError: name 'totl' is not defined · (c) when it runs: TypeError: can only concatenate str (not \"int\") to str · (d) before: IndentationError: unexpected indent.",
      why: "Knowing which errors are compile-time tells you which ones a quick run catches always, and which ones hide in branches until the data takes that path." },
    { level: "Easy", task: "Predict the output of each, then check in the REPL: (a) a = [1, 2]; b = a; b += [3]; print(a) (b) a = (1, 2); b = a; b += (3,); print(a) (c) x = 10; y = x; y += 1; print(x)",
      hint1: "Which of these types are mutable?",
      hint2: "For a list, += changes the list in place. For a tuple or an int, += makes a new object and rebinds the name.",
      solution: "(a) [1, 2, 3]: list += is in-place (it calls extend), so a sees it · (b) (1, 2): tuples are immutable, so b += (3,) builds a new tuple and rebinds b only · (c) 10: ints are immutable, y += 1 rebinds y to 11.",
      why: "The same-looking operator behaves differently on mutable and immutable objects. This exact trio is a standard interview question." },
    { level: "Medium", task: "A function def add_tax(prices): prices.append(sum(prices) * 0.18); return prices is called as with_tax = add_tax(today). After the call, what are today and with_tax? Rewrite the function so it does not change its argument, two ways.",
      hint1: "Arguments are passed the same way as assignment: the parameter name is bound to the caller's object.",
      hint2: "Either copy inside the function before appending, or build and return a new list.",
      solution: "today and with_tax are the same list, and both now include the tax line: the caller's data was changed. Fix 1: def add_tax(prices): out = list(prices); out.append(sum(prices) * 0.18); return out. Fix 2: def add_tax(prices): return [*prices, sum(prices) * 0.18]. Fix 2 is clearer: a function that returns a new value should not also change its input.",
      why: "Python passes references to objects (often called 'pass by object reference' or 'call by sharing'). This is where aliasing does most damage in real code: a helper quietly changes a DataFrame or list the caller still uses." },
    { level: "Interview", task: "Interviewer: 'Is Python compiled or interpreted? Walk me through what happens when I run python app.py.' Answer in under a minute, out loud.",
      hint1: "Name the stages in order and say where each kind of error appears.",
      hint2: "Read → tokenize → parse to AST → compile to bytecode (code object, cached as .pyc for imports) → eval loop in a frame with globals and builtins.",
      solution: "A strong answer: 'Both. CPython reads the file as UTF-8, tokenizes it, parses the whole file into an AST, and compiles that into bytecode in a code object. Imported modules cache this as .pyc files in __pycache__. Syntax errors are raised at this stage, so nothing runs. Then the virtual machine executes the bytecode one instruction at a time in a frame whose namespace is a dict; names are looked up at run time in local, enclosing, global and built-in scope, so NameErrors and TypeErrors appear only when their line executes. Other implementations like PyPy add a JIT on top.'",
      why: "This question checks whether you have a working model or just memorised 'interpreted'. Saying where errors appear shows you understand why the model matters." },
    { level: "Debug", task: "This runs without error but the export file has the tax line twice after the second run in the same Python session (a notebook):\n\nexport = []\ndef build(prices, rows=export):\n    rows.extend(prices)\n    rows.append(round(sum(prices) * 1.18, 2))\n    return rows\n\nWhat is wrong, and how do you fix it?",
      hint1: "When is the default value rows=export evaluated, and how many list objects exist?",
      hint2: "The default is one object, created once when def runs, and the same list is reused on every call.",
      solution: "rows defaults to the single module-level list export, and the function mutates it, so every call adds to the same list: the second call returns the first call's rows plus the new ones. Fix: def build(prices, rows=None): rows = [] if rows is None else list(rows); …; return rows. Note 'is None', not '== None'. Module 4 covers this mutable-default trap in full.",
      why: "It combines this module's three ideas, names, shared mutable objects and is vs ==, in the bug that most often catches data people in notebooks." },
    { level: "Mini-project", task: "Mini-project 1 · Take a Python script or notebook cell from your own BI work (or a 10-line script you write that reads a CSV and totals a column). Run Lab 1's peek.py ideas on it: find one line and show its tokens, AST and bytecode; list every name it binds in globals and the type of the object each points to; and find one place where two names share a mutable object (or prove there is none with is). Send me a 5-line summary.",
      hint1: "dis.dis(compile(open('your_file.py').read(), 'your_file.py', 'exec')) shows the bytecode of a whole file.",
      hint2: "After exec(code, ns), loop over ns and print name, type(obj).__name__ and id(obj); equal ids mean shared objects.",
      solution: "A strong answer: 'My refresh_kpis.py binds 11 globals: 3 str, 2 float, 4 list, 1 dict, 1 DataFrame. df_clean = df and then df_clean.dropna(inplace=True) changed the original df too: same id. Fixed with df_clean = df.dropna(). Bytecode of the total line is 9 instructions. No SyntaxErrors, but ruff found an unused name.'",
      why: "Applying the model to your own code is what makes it stick, and gives you a concrete story for 'tell me about a bug you found'." }
  ];

  M.mistakes = [
    { m: "Thinking b = a copies a list or dict.", fix: "It binds a second name to the same object. Copy explicitly with list(a), a.copy(), dict(a) or copy.deepcopy for nested data." },
    { m: "Using is to compare values: if count is 1, if name is 'IN'.", fix: "Use == for values. Use is only for singletons: x is None, x is True. Python 3.8+ even warns about it with a SyntaxWarning." },
    { m: "Assuming a script that ran once is free of NameErrors.", fix: "Names are checked only on lines that run. Use a linter (ruff, pyflakes) and tests that reach every branch." },
    { m: "Adding numbers that arrived as text: '120.0' + 5.", fix: "Convert at the boundary with float(), int() or Decimal(), and check types when reading CSV, JSON or form input." },
    { m: "Naming variables list, dict, sum, id, type or input.", fix: "That shadows the built-in for the rest of the module: list(x) then fails. Pick another name such as items, totals, row_id." },
    { m: "Writing x = x.append(y) or x = x.sort().", fix: "Mutating methods return None. Call x.append(y) on its own line, or use sorted(x) when you need a new list." },
    { m: "Comparing floats with ==, or summing money as float.", fix: "Use math.isclose for floats and decimal.Decimal for amounts that must be exact; round only for display." }
  ];

  M.daily = [
    { p: "In a notebook, a cleaned DataFrame and the raw one both lost their null rows.", fix: "df_clean = df made an alias. Use df_clean = df.dropna() (returns a new frame) or df.copy() before changing it in place." },
    { p: "A scheduled job ran for months, then failed one Monday with NameError.", fix: "The name was on a branch that only runs for a new month or a holiday. Add a linter to CI and a test for that branch." },
    { p: "A total from a CSV is '120.080.599.5' instead of 300.0.", fix: "The values were strings, and + on strings concatenates. Convert with float() on read, or set dtype in pandas read_csv." }
  ];

  M.spoken60 = "When I run python app.py, CPython reads the file, tokenizes it, parses the whole thing into an abstract syntax tree and compiles that to bytecode. That is why a syntax error anywhere means nothing runs. Then the virtual machine executes the bytecode one instruction at a time. Each assignment binds a name in a namespace, which is really a dictionary, to an object on the heap. Every object has an identity, a type and a value; names have no type, which is what dynamic typing means, but operations check the object's type, so Python is also strongly typed and refuses to add a string to a number. Names are looked up at run time in local, enclosing, global and built-in order, so NameErrors only appear when the line runs. The key practical point is that assignment never copies: two names can point at one mutable list, and changing it through one is visible through the other. So I copy explicitly when I need independent data, I use equals for values and is only for None, and I convert text to numbers at the boundary where data enters.";

  M.interview = [
    { q: "Is Python compiled or interpreted?",
      a: "Both, in CPython. The source is compiled to bytecode first: read, tokenize, parse into an AST, compile into a code object. Imported modules cache that bytecode as .pyc files. Then the bytecode is interpreted by a virtual machine loop. It is not compiled to machine code ahead of time like C. The practical consequence: syntax errors are found before anything runs, but name and type errors only when the line executes. PyPy adds a just-in-time compiler, and CPython 3.13 has an experimental JIT build option.",
      followUp: "Where do .pyc files come from and when are they used? (From importing a module; stored in __pycache__ and reused if the source has not changed. The script you run directly is not cached.)" },
    { q: "What is a variable in Python?",
      a: "A name bound to an object. The object has an identity, a type and a value; the name is just a key in a namespace, which is a dict for modules. Assignment binds or rebinds a name, it never copies the object, and the same rule applies to passing arguments. So names have no type: x can point at an int and then at a string. That is dynamic typing. Python is still strongly typed, because operations check the types of the objects and raise TypeError rather than converting silently.",
      followUp: "Is Python pass by value or pass by reference? (Neither exactly: pass by object reference. The function gets a reference to the same object; rebinding the parameter does not affect the caller, but mutating the object does.)",
      trap: "Trap: saying 'variables are boxes that hold values'. That model cannot explain aliasing." },
    { q: "What is the difference between == and is?",
      a: "== asks whether two objects have equal values, by calling __eq__. is asks whether two names point at the same object, the same identity. Two separate lists [1, 2] are == but not is. Use is only for singletons like None, True and False. Using is for numbers or strings is a bug that sometimes seems to work because CPython caches small integers from -5 to 256 and interns some strings.",
      followUp: "Why does a = 256; b = 256; a is b give True but the same with 257 can give False? (Small-int cache; 257 creates separate objects, though constants in one compiled block may be shared. It is an implementation detail, which is exactly why you must not rely on it.)",
      trap: "Trap: 'is is faster so I use it for comparisons'. It is a different question, not a faster ==." },
    { q: "Explain mutable vs immutable with an example of a bug.",
      a: "Immutable objects, such as int, float, str, tuple and frozenset, cannot change after creation; operations return new objects. Mutable ones, such as list, dict, set and most class instances, change in place. Aliasing only matters for mutable objects: report = prices, then report.append(x), changes prices too. Another classic is a mutable default argument, def f(rows=[]), which is created once and shared across calls. Immutability is also why only immutable, hashable objects can be dict keys or set members.",
      followUp: "Can a tuple change? (The tuple cannot, but if it holds a list, that list can be mutated: t = ([1], 2); t[0].append(3) works. Such a tuple is not hashable.)" },
    { q: "What is the difference between a shallow and a deep copy?",
      a: "A shallow copy, list(x), x.copy(), x[:] or copy.copy, creates a new outer container whose slots point at the same inner objects. A deep copy, copy.deepcopy, recursively copies the inner objects too. For a flat list of numbers or strings a shallow copy is enough, because the items are immutable. For a list of dicts or a nested structure, changing an inner dict through the shallow copy still shows in the original. Deep copies are slower and use more memory, so I use them only when nested data must be independent.",
      followUp: "How do you check whether two lists share elements? (Compare ids or use is on the elements: a[0] is b[0].)" },
    { q: "How does Python manage memory?",
      a: "Every object has a reference count. When a name, a container slot or a stack slot starts pointing at it, the count goes up; when that reference goes away, it goes down, and at zero CPython frees the object immediately. That handles most objects. Objects that refer to each other in a cycle never reach zero, so a separate generational garbage collector finds and frees unreachable cycles periodically. Small objects come from a dedicated allocator, pymalloc. In practice, I think about memory per object: a float is 24 bytes and each list slot 8 more, which is why a million floats in a list cost about 32 MB but 8 MB in a NumPy array.",
      followUp: "What does del x do? (It removes the name x, decreasing the object's refcount by one. The object is freed only if nothing else refers to it.)" }
  ];
})();
