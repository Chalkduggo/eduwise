/* ===== Module 1 steps 8-14 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }

  S.push({
    n: 8, from: "vm", to: "heap", type: "write", ms: 0.0002, info: "prices = [120.0, 80.5, 99.5] · list object (88 B) holding 3 references",
    caption: "Line 3 builds a new list on the heap. The list does not contain the numbers themselves: it holds three references, each pointing at a float object. Then 'prices' is bound to the list.",
    why: "Containers hold references, not values. That single fact explains aliasing, shallow copies, and why a list of a million floats takes about 32 MB.",
    deep: "A list object is a header (56 bytes in CPython 3.13 on 64-bit) plus a separate array of 8-byte pointers with some spare capacity: here 4 slots for 3 items, so sys.getsizeof says 88. Each float is its own 24-byte object elsewhere on the heap. Lists are mutable: append, sort, item assignment and del change this same object in place. A tuple (120.0, 80.5, 99.5) would be immutable and slightly smaller; the compiler actually keeps that tuple as a constant and copies it into the new list with LIST_EXTEND.",
    say: "A list stores references to objects, so its own memory is about 8 bytes per slot plus the objects it points to.",
    tip: "Lists hold arrows, not numbers.",
    decode: {
      parts: [{ name: "List", share: 45, fields: [
        f("type", "list (mutable)", "Can change in place after creation."),
        f("size", "88 B", "56 B header + 4 slots × 8 B; one slot is spare."),
        f("len", "3", "Slots in use.")
      ] }, { name: "Items", share: 55, fields: [
        f("[0]", "→ float 120.0", "A reference to a separate 24-byte object."),
        f("[1]", "→ float 80.5", "Same."),
        f("[2]", "→ float 99.5", "Same."),
        f("Total memory", "≈ 88 + 3 × 24 = 160 B", "For 1 million prices: about 32 MB. Slide Load to see it grow.", true)
      ] }],
      raw: "  3   BUILD_LIST     0\n      LOAD_CONST     1 ((120.0, 80.5, 99.5))\n      LIST_EXTEND    1\n      STORE_NAME     1 (prices)\n\n>>> sys.getsizeof(prices)\n88\n\nglobals            heap\n prices ──────▶ [ • , • , • , _ ]\n                  │   │   └──▶ float 99.5\n                  │   └──────▶ float 80.5\n                  └──────────▶ float 120.0"
    }
  });

  S.push({
    n: 9, from: "ns", to: "vm", type: "hit", ms: 0.0004, info: "total = sum(prices) · 'sum' not in globals → found in builtins · 300.0",
    caption: "Line 4 needs the name sum. The VM looks in the module's globals, does not find it, then looks in builtins and finds the built-in function. It calls sum with the list, which adds the three floats in C and returns a new float, 300.0, bound to total.",
    why: "This lookup is where NameError comes from: if a name is in none of the namespaces when the line runs, Python raises it then, not earlier. It is also why naming your own variable sum or list hides the built-in.",
    deep: "Name lookup follows LEGB: Local (inside the current function), Enclosing (outer functions), Global (the module), Built-in. At module level, L and G are the same dict. sum starts at 0 and adds each item: 0 + 120.0 + 80.5 + 99.5. Because the loop runs in C, it costs about 5 ns per item against about 30 to 40 ns per item for a hand-written Python for loop. If someone had written sum = 0 earlier in the file, sum(prices) would fail with TypeError: 'int' object is not callable.",
    say: "Names are resolved at run time in LEGB order; sum is found in builtins and runs its loop in C.",
    tip: "Lookup order: Local, Enclosing, Global, Built-in.",
    decode: {
      parts: [{ name: "Lookup", share: 45, fields: [
        f("1 · globals", "'sum' missing", "Your module did not define sum."),
        f("2 · builtins", "'sum' found", "<built-in function sum>. A found name, so this step is green.")
      ] }, { name: "Call", share: 55, fields: [
        f("Argument", "prices → the list", "The reference is passed; the list is not copied."),
        f("Work", "0 + 120.0 + 80.5 + 99.5", "Starts from 0, which matters in the TypeError replay."),
        f("Result", "float 300.0 (new object)", "Bound to total."),
        f("Speed", "≈ 5 ns per item", "Measured in Lab 1 at 1 million floats.", true)
      ] }],
      raw: ">>> 'sum' in globals(), 'sum' in vars(builtins)\n(False, True)\n>>> total = sum(prices)\n>>> total\n300.0\n\n# shadowing the built-in:\n>>> sum = 0\n>>> sum(prices)\nTypeError: 'int' object is not callable"
    }
  });

  S.push({
    n: 10, from: "vm", to: "heap", type: "write", ms: 0.0004, info: "with_tax = round(total * (1 + rate), 2) · temporaries 1.18, 354.0 · result 354.0",
    caption: "Line 5 evaluates the expression from the inside out: 1 + rate makes a temporary float 1.18, total times that makes another, and round(…, 2) returns the final 354.0. The temporaries are freed as soon as nothing points at them.",
    why: "Every operation on immutable numbers makes a new object. Knowing that explains why x += 1 on an int rebinds the name, and how CPython keeps memory tidy with reference counts.",
    deep: "Each object carries a reference count: how many names, containers or stack slots point at it. When it drops to 0 the object is freed at once (a separate cycle collector handles objects that point at each other). Floats are binary approximations: 0.1 + 0.2 gives 0.30000000000000004. Here 300.0 × 1.18 happens to round to exactly 354.0, but money sums over many rows drift by fractions of a paisa, so round only at the end for display, or use decimal.Decimal('0.18') for amounts that must be exact (Module 2).",
    say: "Arithmetic on immutable numbers creates new objects; CPython frees temporaries immediately through reference counting.",
    tip: "Numbers never change. New result, new object.",
    predict: { question: "In a new Python session you type 0.1 + 0.2 == 0.3. What do you get?",
      options: ["True", "False", "TypeError"], answer: 1,
      explain: "0.1 and 0.2 have no exact binary representation, so their sum is 0.30000000000000004, which is not equal to the nearest double to 0.3. Compare floats with math.isclose(a, b), and use Decimal for money. This is a favourite interview warm-up." },
    decode: {
      parts: [{ name: "Inner", share: 30, fields: [
        f("1 + rate", "1.18 (temporary)", "int 1 + float 0.18 → float. Freed after the multiply.")
      ] }, { name: "Outer", share: 30, fields: [
        f("total * 1.18", "354.0 (temporary)", "Also freed once round has used it.")
      ] }, { name: "Result", share: 40, fields: [
        f("round(x, 2)", "354.0", "New float, bound to with_tax."),
        f("refcount", "drops to 0 → freed", "What happens to each temporary."),
        f("Float check", "0.1 + 0.2 = 0.30000000000000004", "Why money needs care.")
      ] }],
      raw: ">>> 1 + rate\n1.18\n>>> total * (1 + rate)\n354.0\n>>> round(total * (1 + rate), 2)\n354.0\n>>> 0.1 + 0.2\n0.30000000000000004\n>>> import math; math.isclose(0.1 + 0.2, 0.3)\nTrue"
    }
  });

  S.push({
    n: 11, from: "vm", to: "ns", type: "write", ms: 0.0003, info: "report = list(prices) · NEW list (88 B), same 3 float objects · report is prices → False",
    caption: "Line 6 makes a new list with list(prices) and binds report to it. It is a shallow copy: a second list object whose slots point at the same three float objects as prices.",
    why: "The export needs the prices plus the tax line, but prices itself must stay untouched for the item count. Copying here is the whole difference between a correct and a silently wrong dashboard.",
    deep: "Ways to make a shallow copy of a list: list(x), x.copy(), x[:], [*x]. All cost O(n) time and 8 bytes per item, because only references are copied; the floats are shared, which is safe because floats are immutable. If the items were mutable (a list of dicts, say), changing a dict through report would still show in prices; copy.deepcopy copies nested objects too, at a much higher cost. Without the copy, report = prices would bind a second name to the one existing list: that is the Alias replay.",
    say: "list(prices) creates a shallow copy: a new list object referencing the same elements; plain assignment would only alias.",
    tip: "Assignment shares. list(), .copy() and [:] copy one level.",
    predict: { question: "Line 7 runs report.append(with_tax). After that, how many items does prices have?",
      options: ["3", "4", "It raises an error"], answer: 0,
      explain: "report is a different list object (different id), so appending to it leaves prices at 3 items. If line 6 were report = prices, both names would point at one list and prices would have 4. Try the Alias replay under What breaks." },
    decode: {
      parts: [{ name: "Names", share: 40, fields: [
        f("prices", "→ list …44256", "The original list.", true),
        f("report", "→ list …80864", "A different object: different id.", true),
        f("report is prices", "False", "Identity check: two separate objects.")
      ] }, { name: "Items", share: 60, fields: [
        f("report[0] is prices[0]", "True", "Shallow copy: both lists point at the same float objects."),
        f("Cost", "O(n) · 8 B per item", "Only references are copied."),
        f("Safe because", "floats are immutable", "Nobody can change 120.0 in place.")
      ] }],
      raw: ">>> report = list(prices)\n>>> report is prices, report == prices\n(False, True)\n>>> report[0] is prices[0]\nTrue\n\n prices ──▶ [ • , • , • , _ ]──┐\n report ──▶ [ • , • , • , _ ]──┴──▶ 120.0 · 80.5 · 99.5"
    }
  });

  S.push({
    n: 12, from: "vm", to: "heap", type: "write", ms: 0.0001, info: "report.append(354.0) · uses the spare 4th slot · prices still has 3 items",
    caption: "Line 7 looks up the append method on the report list and calls it. The list changes in place: its spare fourth slot now points at the 354.0 float. prices is untouched.",
    why: "Methods like append, sort, extend and clear change the object itself and return None. That is mutation, and it is visible through every name that points at the object.",
    deep: "list.append is amortised O(1): when the spare capacity runs out, CPython allocates a bigger array (about 12.5% larger plus a small constant) and copies the pointers, so the average cost per append stays constant. Here there was a spare slot, so sys.getsizeof(report) stays 88. A common slip is report = report.append(x), which sets report to None because append returns None.",
    say: "append mutates the list in place in amortised constant time and returns None.",
    tip: "Mutating methods change the object, return None.",
    decode: {
      parts: [{ name: "Method", share: 40, fields: [
        f("LOAD_ATTR", "report.append", "Find the method on the list object."),
        f("Returns", "None", "Mutating list methods return None.")
      ] }, { name: "Effect", share: 60, fields: [
        f("report", "[120.0, 80.5, 99.5, 354.0]", "4 items, still 88 B: the spare slot was used."),
        f("prices", "[120.0, 80.5, 99.5]", "Unchanged, because it is a different list."),
        f("with_tax refcount", "+1", "Now referenced by the name and by report[3].")
      ] }],
      raw: "  7   LOAD_NAME      7 (report)\n      LOAD_ATTR     17 (append + NULL|self)\n      LOAD_NAME      5 (with_tax)\n      CALL           1\n      POP_TOP                    # throw away the None\n\n>>> len(prices), len(report), sys.getsizeof(report)\n(3, 4, 88)"
    }
  });

  S.push({
    n: 13, from: "vm", to: "out", type: "resp", ms: 0.02, info: "print(f\"…\") ×2 → 'Total with GST: 354.0' · 'Items sold: 3' to stdout",
    caption: "Lines 8 and 9 build two strings with f-strings, converting the float and the integer to text, and print writes them to standard output with a newline each. The dashboard job captures that output.",
    why: "print converts objects to text with str(). Output is the first moment anything is visible to a human, so this is where a wrong count would have been discovered, or not.",
    deep: "An f-string calls format() on each {} expression: f\"{with_tax}\" gives '354.0', f\"{with_tax:.2f}\" would give '354.00', and f\"{with_tax:,.2f}\" gives '354.00' with thousands separators for big totals. print writes to sys.stdout, which is buffered: when output goes to a file or another program it may not appear until the buffer fills or the program ends (python3 -u or print(..., flush=True) changes that). Errors go to a separate stream, stderr.",
    say: "f-strings format values into a new str; print writes str(obj) plus a newline to the buffered sys.stdout.",
    tip: "Output is text. stdout for results, stderr for errors.",
    decode: {
      parts: [{ name: "Line 8", share: 50, fields: [
        f("f-string", "f\"Total with GST: {with_tax}\"", "Calls format(354.0, '') → '354.0'."),
        f("Output", "Total with GST: 354.0", "Plus a newline.")
      ] }, { name: "Line 9", share: 50, fields: [
        f("len(prices)", "3", "Builtins lookup again; the right count, thanks to the copy."),
        f("Stream", "sys.stdout (buffered)", "Errors would go to sys.stderr.")
      ] }],
      raw: "$ python3 daily_sales.py\nTotal with GST: 354.0\nItems sold: 3"
    }
  });

  S.push({
    n: 14, from: "out", to: "term", type: "resp", ms: 2, info: "End of file · objects freed · process exits with code 0",
    caption: "The VM reaches the end of the code object. Python flushes stdout, drops the module's names so the objects' reference counts fall to zero, and the process exits with code 0, which the dashboard scheduler reads as success.",
    why: "Exit code 0 means 'no unhandled exception', not 'the numbers are right'. The failure replays show one run that exits 0 with a wrong answer.",
    deep: "An unhandled exception prints a traceback to stderr and exits with code 1; sys.exit(2) lets you choose a code. Schedulers (cron, Airflow, CI) rely on the exit code, so a script that catches every error and carries on will look healthy while doing nothing. In your shell: echo $? (Mac/Linux) or echo %ERRORLEVEL% (Windows cmd) shows the last exit code.",
    say: "At the end of the module, CPython cleans up and exits with status 0 unless an exception escaped, in which case it prints a traceback and exits 1.",
    tip: "Exit 0 = no crash. It does not mean correct.",
    decode: {
      parts: [{ name: "Shutdown", share: 50, fields: [
        f("stdout", "flushed", "Buffered text is written out."),
        f("Objects", "refcounts → 0, freed", "The OS reclaims the rest of the memory at exit.")
      ] }, { name: "Result", share: 50, fields: [
        f("Exit code", "0", "Success: no exception escaped."),
        f("Wall time", "≈ 15 ms", "Almost all of it is interpreter start-up, not your 9 lines.", true)
      ] }],
      raw: "$ python3 daily_sales.py\nTotal with GST: 354.0\nItems sold: 3\n$ echo $?\n0"
    }
  });
})();
