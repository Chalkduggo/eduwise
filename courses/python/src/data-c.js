/* ===== Module 1 steps 1-7 (part C). t is computed from ms. ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 1, from: "term", to: "py", type: "req", at: 0, ms: 12, info: "$ python3 daily_sales.py · start the CPython process",
    caption: "You type python3 daily_sales.py in a terminal. The operating system starts the CPython interpreter, which sets itself up and gets ready to read your file.",
    why: "'python3' is a program like any other. Which program the command finds (a system Python, a venv, a conda env) decides the version and the packages your script will see.",
    deep: "Start-up takes about 12 to 20 ms on a laptop: CPython initialises its runtime, builds the builtins module, imports site (which adds site-packages to sys.path) and fills sys.argv with ['daily_sales.py']. Run `which python3` (Mac/Linux) or `where python` (Windows) to see which interpreter answered; inside an activated venv it is the venv's copy. Running a script this way makes it the __main__ module.",
    say: "Running python3 script.py starts the CPython interpreter, which then compiles and executes the file as the __main__ module.",
    tip: "python3 is a program. Which one you ran matters.",
    decode: {
      parts: [{ name: "Command", share: 45, fields: [
        f("Program", "python3", "Found on your PATH. In a venv it is the venv's interpreter."),
        f("Argument", "daily_sales.py", "Becomes sys.argv[0]; the file to run as __main__.")
      ] }, { name: "Process", share: 55, fields: [
        f("Implementation", "CPython 3.13", "The standard interpreter, written in C. Others exist: PyPy, Jython.", true),
        f("Start-up", "≈ 12 ms", "Measured in this sandbox; laptops are similar.", true),
        f("sys.path[0]", "the script's folder", "Where imports are looked up first.")
      ] }],
      raw: "$ which python3\n/usr/local/bin/python3          (E.G.)\n$ python3 --version\nPython 3.13.x\n$ python3 daily_sales.py"
    }
  });

  S.push({
    n: 2, from: "py", to: "src", type: "req", ms: 0.05, info: "Read 305 bytes from disk, decode as UTF-8 text",
    caption: "The interpreter opens daily_sales.py and reads it: 305 bytes, decoded as UTF-8 into text. Nothing in it has been understood yet; it is just characters.",
    why: "Source code is a text file. Encoding problems (a curly quote pasted from Word, a file saved as UTF-16) fail here, before Python knows anything about your code.",
    deep: "Python 3 assumes source files are UTF-8 unless a coding comment on line 1 or 2 says otherwise. Names can use Unicode letters (prix_total, क = 1 are both legal), but quotes must be the plain ASCII ones; a curly ” from a document becomes 'SyntaxError: invalid character'.",
    say: "Source files are read as UTF-8 text; the interpreter has not interpreted anything yet.",
    tip: "Step zero: a text file becomes a string.",
    decode: {
      parts: [{ name: "File", share: 50, fields: [
        f("Path", "./daily_sales.py", "Relative to where you ran the command."),
        f("Size", "305 bytes · 9 lines", "Comments and blank space count too.")
      ] }, { name: "Text", share: 50, fields: [
        f("Encoding", "UTF-8", "The default for Python 3 source files."),
        f("Line 1", "# daily_sales.py - total…", "A comment: kept as text now, thrown away by the tokenizer next.")
      ] }],
      raw: "# daily_sales.py - total yesterday's sales with GST\nrate = 0.18\nprices = [120.0, 80.5, 99.5]\ntotal = sum(prices)\nwith_tax = round(total * (1 + rate), 2)\nreport = list(prices)          # a copy for the export\nreport.append(with_tax)\nprint(f\"Total with GST: {with_tax}\")\nprint(f\"Items sold: {len(prices)}\")"
    }
  });

  S.push({
    n: 3, from: "src", to: "tok", type: "write", ms: 0.1, info: "Tokenize: 77 tokens · line 5 = 14 tokens (NAME, OP, NUMBER)",
    caption: "The tokenizer chops the text into tokens, the words of Python: names like total, operators like * and (, and numbers like 2. Comments and spaces between tokens disappear; indentation becomes its own token.",
    why: "Tokens are why spacing inside a line does not matter (total*(1+rate) and total * (1 + rate) are identical) while indentation at the start of a line does.",
    deep: "Token types include NAME (identifiers and keywords), NUMBER, STRING, OP, NEWLINE, INDENT, DEDENT and COMMENT. An f-string is split into its own parts since Python 3.12. Unterminated strings and invalid characters are caught here. You can watch it yourself: python3 -m tokenize daily_sales.py.",
    say: "The tokenizer turns the source into a stream of tokens; whitespace inside a line is ignored, indentation becomes INDENT and DEDENT tokens.",
    tip: "Tokens: the words of the language.",
    decode: {
      parts: [{ name: "Names", share: 35, fields: [
        f("NAME", "with_tax · round · total · rate", "Identifiers. Nothing checks yet whether they exist.")
      ] }, { name: "Operators", share: 40, fields: [
        f("OP", "= ( * ( + ) , )", "Symbols. Brackets are counted, so a missing ) is noticed soon.")
      ] }, { name: "Literals", share: 25, fields: [
        f("NUMBER", "1 · 2", "Written values. They become constant objects later.")
      ] }],
      raw: "$ python3 peek.py      # section 1, line 5 only\nNAME     'with_tax'\nOP       '='\nNAME     'round'\nOP       '('\nNAME     'total'\nOP       '*'\nOP       '('\nNUMBER   '1'\nOP       '+'\nNAME     'rate'\nOP       ')'\nOP       ','\nNUMBER   '2'\nOP       ')'"
    }
  });

  S.push({
    n: 4, from: "tok", to: "parse", type: "write", ms: 0.2, info: "Parse the WHOLE file into an AST · syntax checked for all 9 lines",
    caption: "The parser fits the tokens into Python's grammar and builds a tree, the abstract syntax tree. Line 5 becomes: assign to with_tax the result of calling round on (total times (1 plus rate)) and 2.",
    why: "The whole file is parsed before anything runs. That is why one syntax error anywhere means zero lines run, and why a typo in a variable name is not a syntax error.",
    deep: "The AST records structure, not meaning: Name(id='total', ctx=Load()) says 'read a name called total' without checking that total exists. Grammar mistakes (unclosed brackets, a missing colon after if, bad indentation) raise SyntaxError or IndentationError here, with a caret under the place Python got confused, which is often just after the real mistake. Tools such as black, ruff and pytest's assertion rewriting work on this same tree.",
    say: "CPython parses the entire module into an AST before executing anything, so syntax errors are reported up front and nothing runs.",
    tip: "Whole file checked first. One bad bracket, zero lines run.",
    predict: { question: "Suppose line 5 were missing its last ). Line 2 is fine. What does running the script print?",
      options: ["Nothing from the script: only a SyntaxError", "Lines 2 to 4 run, then a SyntaxError at line 5", "A warning, and Python guesses the bracket"], answer: 0,
      explain: "Parsing covers the whole file and happens before execution, so the error stops the run before line 2. Lab 1 Part B adds print(\"line 1 ran\") at the top and proves it is never printed. Compare with a NameError, which only fires when its line runs." },
    decode: {
      parts: [{ name: "Statement", share: 30, fields: [
        f("Assign", "targets = [with_tax]", "A name will be bound (ctx=Store).")
      ] }, { name: "Call", share: 40, fields: [
        f("func", "Name 'round' (Load)", "Read a name called round; existence is checked later, at run time."),
        f("args", "BinOp(*), Constant 2", "Two arguments: the product and the number of decimals.")
      ] }, { name: "Expression", share: 30, fields: [
        f("BinOp", "total * (1 + rate)", "The brackets are gone: the tree shape now holds the order of operations.")
      ] }],
      raw: "Assign(\n targets=[Name(id='with_tax', ctx=Store())],\n value=Call(\n  func=Name(id='round', ctx=Load()),\n  args=[\n   BinOp(\n    left=Name(id='total', ctx=Load()),\n    op=Mult(),\n    right=BinOp(\n     left=Constant(value=1),\n     op=Add(),\n     right=Name(id='rate', ctx=Load()))),\n   Constant(value=2)]))"
    }
  });

  S.push({
    n: 5, from: "parse", to: "comp", type: "write", ms: 0.2, info: "Compile AST → code object: bytecode + constants + names · 0 lines run so far",
    caption: "The compiler walks the tree and writes bytecode: a flat list of small instructions such as LOAD_NAME total, BINARY_OP *, STORE_NAME with_tax. Constants and names are stored alongside in one code object.",
    why: "Bytecode is what Python actually runs. Seeing it explains why Python is 'compiled and interpreted' and why each line costs several tiny steps.",
    deep: "The code object holds co_code (bytes), co_consts (0.18, the tuple (120.0, 80.5, 99.5), 1, 2, the f-string pieces), co_names ('rate', 'prices', 'sum', …) and a line table that maps each instruction back to a source line for tracebacks. When you import a module, this code object is cached in __pycache__/name.cpython-313.pyc so the next import skips steps 2 to 5; the script you run directly is not cached. Bytecode changes between Python versions, so .pyc files are versioned.",
    say: "CPython compiles the AST to bytecode stored in a code object; imported modules cache it as .pyc files.",
    tip: "Bytecode: the instructions the VM runs.",
    decode: {
      parts: [{ name: "Code object", share: 40, fields: [
        f("co_names", "rate, prices, sum, total, round, with_tax, list, report, …", "Every name the code mentions. Still not checked."),
        f("co_consts", "0.18, (120.0, 80.5, 99.5), 1, 2, …", "Literal values, prepared once.")
      ] }, { name: "Line 5", share: 60, fields: [
        f("LOAD_NAME", "round, total, rate", "Push the object a name points to."),
        f("BINARY_OP", "+ then *", "Inner bracket first: 1 + rate, then total * that."),
        f("CALL 2", "round(product, 2)", "Call with two arguments."),
        f("STORE_NAME", "with_tax", "Bind the name to the result.")
      ] }],
      raw: "$ python3 -m dis daily_sales.py     # lines 4-5, Python 3.13\n  4   LOAD_NAME     2 (sum)\n      PUSH_NULL\n      LOAD_NAME     1 (prices)\n      CALL          1\n      STORE_NAME    3 (total)\n\n  5   LOAD_NAME     4 (round)\n      PUSH_NULL\n      LOAD_NAME     3 (total)\n      LOAD_CONST    2 (1)\n      LOAD_NAME     0 (rate)\n      BINARY_OP     0 (+)\n      BINARY_OP     5 (*)\n      LOAD_CONST    3 (2)\n      CALL          2\n      STORE_NAME    5 (with_tax)"
    }
  });

  S.push({
    n: 6, from: "comp", to: "vm", type: "req", ms: 0.01, info: "VM starts the eval loop · new frame · globals = {'__name__': '__main__', …}",
    caption: "The virtual machine takes the code object and starts executing it, one instruction at a time. It creates a frame whose global namespace is a dictionary that already holds __name__ = '__main__' and a link to the builtins.",
    why: "From here on, errors depend on what actually runs. A broken name on a line that never executes will never be noticed, which is how bugs hide in rarely-used branches.",
    deep: "The eval loop in CPython (ceval.c) reads an instruction, does it, moves to the next: a big switch statement. Each frame has a value stack for intermediate results, a pointer to globals and builtins, and its own locals for functions. Since 3.11 the VM specialises hot instructions (for example a BINARY_OP that always sees floats) to run faster; you can see this with dis.dis(code, adaptive=True) after running it a few times.",
    say: "The bytecode runs in CPython's evaluation loop inside a frame; at module level, locals and globals are the same dict.",
    tip: "Now, and only now, lines run.",
    decode: {
      parts: [{ name: "Frame", share: 50, fields: [
        f("Code", "<module> of daily_sales.py", "The whole script is one code object."),
        f("Value stack", "empty", "Scratch space for each expression.")
      ] }, { name: "globals()", share: 50, fields: [
        f("__name__", "'__main__'", "Run directly, so this is the main module. Module 6 uses this."),
        f("__builtins__", "module builtins", "Where print, sum, len, round, list live: 150-plus names.", true)
      ] }],
      raw: ">>> globals()                         # at the start of the run\n{'__name__': '__main__', '__doc__': None, '__package__': None,\n '__loader__': <...SourceFileLoader...>, '__spec__': None,\n '__annotations__': {}, '__builtins__': <module 'builtins' (built-in)>,\n '__file__': '/home/you/daily_sales.py', '__cached__': None}   (E.G. paths)"
    }
  });

  S.push({
    n: 7, from: "vm", to: "ns", type: "write", ms: 0.0001, info: "rate = 0.18 · bind name 'rate' → float object (24 B)",
    caption: "Line 2 runs. The float 0.18, prepared by the compiler, is pushed on the stack and STORE_NAME writes 'rate' into the globals dictionary, pointing at that object.",
    why: "This is what assignment always does: it binds a name to an object. The name has no type; the object does. Rebinding rate later would move the name, not change the object.",
    deep: "A float object holds a C double (8 bytes) plus a header with its reference count and a pointer to its type: 24 bytes in total. Python is dynamically typed (names can be rebound to anything) but strongly typed (operations check the object's type, so 0.18 + '1' fails). 0.18 cannot be stored exactly in binary floating point; it is stored as the nearest double, which is fine for a tax rate but is why money totals use round() or decimal.Decimal (Module 2).",
    say: "Assignment binds a name in the current namespace to an object; type information lives on the object.",
    tip: "Name → object. Never 'a box called rate'.",
    decode: {
      parts: [{ name: "Name", share: 40, fields: [
        f("Namespace", "globals()", "The module's dictionary of names."),
        f("Key", "'rate'", "Just a string key in that dict.")
      ] }, { name: "Object", share: 60, fields: [
        f("type", "float", "Belongs to the object. type(rate) asks the object."),
        f("value", "0.18", "Stored as the nearest binary double: 0.179999999999999993338…"),
        f("id", "…01872", "Unique while the object lives; in CPython, its memory address.", true),
        f("size", "24 B", "sys.getsizeof(0.18). Same for every float.")
      ] }],
      raw: ">>> rate = 0.18\n>>> type(rate), sys.getsizeof(rate)\n(<class 'float'>, 24)\n>>> globals()['rate'] is rate\nTrue\n>>> f\"{rate:.20f}\"\n'0.17999999999999999334'"
    }
  });
})();
