/* ===== Reverse Engineering Module 1 steps 9-15 (part D) ===== */
(function () {
  var S = window.COURSE.modules.m1.steps;
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  var MIN = 60000;

  S.push({
    n: 9, from: "registry", to: "steps", type: "hit", ms: 4 * MIN, info: "Found it · @step(10) drop_cancelled, @step(20) to_inr, @step(30) drop_small · run in number order, not file order",
    caption: "steps.py has three small functions, each with @step(n). That is the hidden wiring: importing the file registered them, and the numbers set the order: drop cancelled, convert to INR, drop small.",
    why: "Now you know the real chain, and also its rule: order comes from the numbers, not from where the functions sit in the file. Anyone adding a step must pick a number, and a wrong number silently changes results.",
    deep: "Every step has the same contract: it takes (row, settings) and returns either a row (maybe a new dict) or None, and None means 'drop this row'. drop_cancelled returns None when status is 'cancelled'. to_inr converts the amount text to a float, multiplies USD by settings.fx_usd_inr and returns a new dict {**row, 'amount_inr': ...}, so the original row is not changed. drop_small compares amount_inr with settings.min_amount, so it must run after to_inr: that is why it is 30, not 15. If someone gave drop_small the number 15, it would hit row['amount_inr'] before it exists and fail with KeyError. A contract like this (same signature, None means stop) is worth one line in your map, because every future step must follow it.",
    say: "Each step takes a row and settings and returns a row or None; the decorator numbers set the order, which matters because drop_small needs the INR amount.",
    tip: "Write down the contract and the order.",
    decode: {
      parts: [{ name: "The chain", share: 60, fields: [
        f("10 drop_cancelled", "status == 'cancelled' → None", "Removes cancelled orders before anything else."),
        f("20 to_inr", "amount text → float; USD × 84.0 → amount_inr", "Adds a new key, rounded to 2 decimals. Returns a new dict."),
        f("30 drop_small", "amount_inr < 50.0 → None", "Needs amount_inr, so it must run after 20."),
        f("Order rule", "sorted by the decorator number", "File order is irrelevant. A new step at 25 would run between the two.")
      ] }, { name: "Contract", share: 40, fields: [
        f("Input", "(row: dict of str, settings: Settings)", "Same for every step."),
        f("Output", "row (dict) to continue, None to drop", "None is a signal, checked in the loop (step 12)."),
        f("{**row, 'amount_inr': x}", "copy plus one key", "Does not mutate the input dict. Safer, and easier to trace.")
      ] }],
      raw: "# dailyflow/steps.py\nfrom .registry import step\n\n\n@step(10)\ndef drop_cancelled(row, settings):\n    if row[\"status\"] == \"cancelled\":\n        return None\n    return row\n\n\n@step(20)\ndef to_inr(row, settings):\n    amount = float(row[\"amount\"])\n    if row[\"currency\"] == \"USD\":\n        amount = amount * settings.fx_usd_inr\n    return {**row, \"amount_inr\": round(amount, 2)}\n\n\n@step(30)\ndef drop_small(row, settings):\n    if row[\"amount_inr\"] < settings.min_amount:\n        return None\n    return row"
    }
  });

  S.push({
    n: 10, from: "pipeline", to: "io", type: "req", ms: 2 * MIN, info: "rows = read_orders(path) · returns a generator object · 0 lines read so far",
    caption: "Back in run_pipeline, rows = read_orders(path). Because read_orders contains yield, this line reads nothing: it only creates a generator, a paused function waiting to be asked for rows.",
    why: "Knowing what is lazy tells you when work really happens and why some debugging tricks break things. The file is opened at the first loop iteration, not here, and once the generator is used up it stays empty.",
    deep: "Any def containing yield is a generator function. Calling it runs none of its body and returns a generator object (print shows <generator object read_orders at 0x...>). Each next() resumes the body until the next yield: the first next() opens the file, creates csv.DictReader and yields row 1; the with block keeps the file open until the last row, then closes it. Consequences a reader must spot: (1) errors such as a missing file appear at the for loop, not at the read_orders line, so a traceback may point at the loop; (2) a generator can be consumed only once, so list(rows) or len(list(rows)) used for a quick look leaves nothing for the loop; (3) memory stays flat, one row at a time, which is good for big files.",
    say: "read_orders is a generator: calling it reads nothing, the loop pulls one row at a time, and it can only be used once.",
    tip: "yield = lazy and single-use.",
    predict: { question: "Right after rows = read_orders(path) runs, how many lines of the CSV have been read?",
      options: ["All 9 (header plus 8 rows)", "Zero: the function body has not started; the file opens when the loop asks for the first row", "Only the header"], answer: 1,
      explain: "Calling a generator function builds the generator and stops. Not even open(path) has run. That is also why a wrong path raises FileNotFoundError at the for loop, one line further down than you might expect." },
    decode: {
      parts: [{ name: "Generator", share: 60, fields: [
        f("read_orders(path)", "<generator object read_orders at 0x7ff6…>", "Real output from the lab. A paused function, not a list.", true),
        f("Lines read", "0", "The body has not started."),
        f("First next()", "opens file, yields row 1", "Happens at for row in rows in step 11."),
        f("After the last row", "file closed, generator empty", "A second loop over rows would see nothing.")
      ] }, { name: "io.py", share: 40, fields: [
        f("csv.DictReader(fh)", "header row → dict keys", "Each row becomes a dict keyed by column name."),
        f("newline='', encoding='utf-8'", "csv module's advice", "Correct handling of line endings and non-ASCII names."),
        f("write_summary", "used in step 13", "The only function that writes anything.")
      ] }],
      raw: "# dailyflow/io.py\ndef read_orders(path):\n    \"\"\"Yield one order at a time as a dict of strings.\"\"\"\n    with open(path, newline=\"\", encoding=\"utf-8\") as fh:\n        for row in csv.DictReader(fh):\n            yield row\n\n>>> g = read_orders(\"data/orders_2026-11-25.csv\")\n>>> g\n<generator object read_orders at 0x7ff6a6302890>\n>>> next(g)\n{'order_id': '1001', 'order_date': '2026-11-25', 'city': 'Kolkata', 'amount': '1200.00', 'currency': 'INR', 'status': 'delivered'}"
    }
  });

  S.push({
    n: 11, from: "io", to: "csv", type: "req", ms: 2 * MIN, info: "First iteration · open orders_2026-11-25.csv · row 1001: {'city': 'Kolkata', 'amount': '1200.00', ...} · every value is text",
    caption: "The loop asks for the first row. The file opens and row 1001 arrives as a dictionary where every value is a string, including the amount '1200.00'.",
    why: "Knowing the exact shape of one record (keys and types) is what lets you read every function that touches it. It explains why to_inr starts with float(row['amount']): CSV gives you text, never numbers.",
    deep: "Pick one concrete record and carry it through the code in your head; it is far easier than reasoning about 'rows' in general. Write its shape in your map: order_id, order_date, city, amount, currency, status, all str. After step 20 it gains amount_inr: float. That second shape is what summarise() expects, which matters in the 'What breaks' replay: if the steps never run, rows reach summarise without amount_inr. Also scan the sample data for the edge cases the code must handle: two USD rows (1003, 1008), one cancelled (1004), two under ₹50 (1002 at ₹35, 1006 at ₹40). Each edge case points to one step.",
    say: "I carry one concrete record through the code and write down its shape at each stage: here all strings, then amount_inr is added.",
    tip: "Trace one real record.",
    decode: {
      parts: [{ name: "Row 1001", share: 55, fields: [
        f("order_id", "'1001'", "Text, even though it looks like a number."),
        f("city", "'Kolkata'", "The grouping key in summarise()."),
        f("amount", "'1200.00'", "Text. Comparing it with 50 without float() would raise TypeError."),
        f("currency", "'INR'", "Decides whether to_inr multiplies."),
        f("status", "'delivered'", "Decides drop_cancelled.")
      ] }, { name: "Edge cases in the data", share: 45, fields: [
        f("1003, 1008", "USD 18.50, USD 12.00", "→ to_inr: ₹1,554.00 and ₹1,008.00 at 84.0.", true),
        f("1004", "status cancelled", "→ dropped at step 10 of the chain."),
        f("1002, 1006", "₹35, ₹40", "→ dropped by drop_small (below 50.0)."),
        f("Others", "1001, 1005, 1007", "Pass every step unchanged except amount_inr.")
      ] }],
      raw: "order_id,order_date,city,amount,currency,status\n1001,2026-11-25,Kolkata,1200.00,INR,delivered\n1002,2026-11-25,Kolkata,35.00,INR,delivered\n1003,2026-11-25,Bengaluru,18.50,USD,delivered\n1004,2026-11-25,Kolkata,860.00,INR,cancelled\n1005,2026-11-25,Bengaluru,2400.00,INR,delivered\n1006,2026-11-25,Pune,40.00,INR,delivered\n1007,2026-11-25,Pune,1500.00,INR,delivered\n1008,2026-11-25,Kolkata,12.00,USD,delivered"
    }
  });

  S.push({
    n: 12, from: "pipeline", to: "steps", type: "req", ms: 6 * MIN, info: "The loop · 8 rows × up to 3 steps · break on None · for … else appends · read 8, kept 5, skipped 3",
    caption: "The heart of the program: for each row, run the three steps in order. If a step returns None, count it as skipped and break. If all three pass, the else branch keeps the row. Result: 8 read, 5 kept, 3 skipped.",
    why: "Reading a loop means tracking three things for each pass: the data, the counters and the exit path. Here the unusual part is for ... else, where else means 'the inner loop finished without break', which is exactly 'every step accepted the row'.",
    deep: "Outer loop: for row in rows pulls from the generator, read += 1. Inner loop: for fn in chain calls drop_cancelled, to_inr, drop_small in turn, reassigning row each time (so after to_inr, row is the new dict with amount_inr). If any returns None, skipped += 1 and break leaves the inner loop, which also skips its else. If the inner loop runs to the end, the else runs and kept.append(row) stores the final dict. Trace table: 1001 kept (₹1,200), 1002 dropped by drop_small (₹35), 1003 kept (₹1,554), 1004 dropped by drop_cancelled after 1 call, 1005 kept, 1006 dropped (₹40), 1007 kept, 1008 kept (₹1,008). Calls made: 3+3+3+1+3+3+3+3 = 22. A debugger confirms it: with a breakpoint on line 28, p [f.__name__ for f in chain] prints ['drop_cancelled', 'to_inr', 'drop_small'].",
    say: "I trace a loop with a table: one row per pass, columns for the data, each step's result, and the counters; for ... else runs only when there was no break.",
    tip: "Loop = table of passes.",
    predict: { question: "Row 1004 is cancelled. In the loop, what happens after drop_cancelled returns None for it?",
      options: ["to_inr and drop_small still run, then the else appends it", "skipped += 1, break leaves the inner loop, and the else is skipped, so the row is not kept", "The program raises an error because row is None"], answer: 1,
      explain: "break exits the inner for and cancels its else clause. That is the whole purpose of for ... else here: 'append only if no step broke out'. to_inr is never called with None because break happens first." },
    decode: {
      parts: [{ name: "Trace table", share: 70, fields: [
        f("1001 Kolkata ₹1,200.00 INR", "✓ ✓ ✓ → kept", "3 calls · amount_inr 1200.0"),
        f("1002 Kolkata ₹35.00 INR", "✓ ✓ ✗ drop_small", "3 calls · skipped 1"),
        f("1003 Bengaluru $18.50", "✓ ✓ ✓ → kept", "3 calls · 18.50 × 84.0 = 1554.0", true),
        f("1004 Kolkata cancelled", "✗ drop_cancelled", "1 call · skipped 2"),
        f("1005 Bengaluru ₹2,400.00", "✓ ✓ ✓ → kept", ""),
        f("1006 Pune ₹40.00", "✓ ✓ ✗ drop_small", "skipped 3"),
        f("1007 Pune ₹1,500.00", "✓ ✓ ✓ → kept", ""),
        f("1008 Kolkata $12.00", "✓ ✓ ✓ → kept", "12.00 × 84.0 = 1008.0", true)
      ] }, { name: "Counters", share: 30, fields: [
        f("read", "8", "One per outer pass."),
        f("skipped", "3", "One per break."),
        f("kept", "5 dicts", "One per else. Held in memory until summarise.")
      ] }],
      raw: "# dailyflow/pipeline.py, lines 24-32\n    for row in rows:\n        read += 1\n        for fn in chain:\n            row = fn(row, settings)\n            if row is None:\n                skipped += 1\n                break\n        else:\n            kept.append(row)\n\n(Pdb) b dailyflow/pipeline.py:28\n(Pdb) c\n> dailyflow/pipeline.py(28)run_pipeline()\n-> if row is None:\n(Pdb) p read, row[\"order_id\"], row[\"amount\"]\n(1, '1001', '1200.00')\n(Pdb) p [f.__name__ for f in chain]\n['drop_cancelled', 'to_inr', 'drop_small']"
    }
  });

  S.push({
    n: 13, from: "io", to: "db", type: "write", ms: 3 * MIN, info: "summarise(kept) → 3 cities · write_summary: one transaction, DELETE run_date = '2026-11-25', INSERT 3 rows",
    caption: "summarise() adds up orders and INR per city (Bengaluru ₹3,954, Kolkata ₹2,208, Pune ₹1,500). write_summary() then, in one transaction, deletes that day's rows and inserts the new ones.",
    why: "Side effects are what a reviewer and an on-call engineer care about most: what does this program change in the world? 'Delete the day, then insert' means a rerun gives the same table (idempotent), and also that an empty run wipes the day.",
    deep: "summarise uses defaultdict(lambda: {'orders': 0, 'amount_inr': 0.0}) so the first row for a city creates its entry automatically, then returns the cities sorted by name. write_summary creates out/ if needed, connects to SQLite, and uses with con: as a transaction: commit if the block succeeds, roll back if anything raises. Inside: CREATE TABLE IF NOT EXISTS (so the schema lives in code, not in a migration), DELETE for the run_date, then executemany INSERT. Write three facts into your map: the table name and key (run_date, city), the delete-then-insert pattern, and the location (relative path out/dailyflow.db). The delete-then-insert pattern becomes important in the 'What breaks' replays: if the loop kept no rows, the DELETE still runs and the day disappears from the dashboard.",
    say: "The only side effect is one transaction that deletes the day and inserts it again, so reruns are safe but an empty run wipes the day.",
    tip: "List every side effect.",
    decode: {
      parts: [{ name: "summarise", share: 45, fields: [
        f("Bengaluru", "2 orders · ₹3,954.00", "1003 (1554.0) + 1005 (2400.0)."),
        f("Kolkata", "2 orders · ₹2,208.00", "1001 (1200.0) + 1008 (1008.0)."),
        f("Pune", "1 order · ₹1,500.00", "1007.")
      ] }, { name: "write_summary", share: 55, fields: [
        f("with con:", "one transaction", "All or nothing: an error rolls back the delete too."),
        f("DELETE … WHERE run_date = ?", "removes the day first", "Makes reruns idempotent: run twice, same table."),
        f("INSERT … executemany", "3 rows", "One per city in the summary."),
        f("PRIMARY KEY (run_date, city)", "no duplicates per city per day", "A second insert for the same pair would fail, which the DELETE prevents.")
      ] }],
      raw: "# dailyflow/io.py\ndef write_summary(db_path, run_date, summary):\n    Path(db_path).parent.mkdir(parents=True, exist_ok=True)\n    con = sqlite3.connect(db_path)\n    with con:  # one transaction: delete the day, then insert it again\n        con.execute(\"CREATE TABLE IF NOT EXISTS city_daily (\"\n                    \"run_date TEXT, city TEXT, orders INTEGER, amount_inr REAL, \"\n                    \"PRIMARY KEY (run_date, city))\")\n        con.execute(\"DELETE FROM city_daily WHERE run_date = ?\", (run_date,))\n        con.executemany(\"INSERT INTO city_daily VALUES (?, ?, ?, ?)\", [...])\n    con.close()\n\nsqlite> SELECT * FROM city_daily;\n2026-11-25|Bengaluru|2|3954.0\n2026-11-25|Kolkata|2|2208.0\n2026-11-25|Pune|1|1500.0"
    }
  });

  S.push({
    n: 14, from: "cli", to: "terminal", type: "resp", ms: 1 * MIN, info: "run_pipeline returns {read, kept, skipped, summary} · main() prints 4 lines · exit code 0",
    caption: "run_pipeline returns a small dictionary, and main() prints it: 'read 8, kept 5, skipped 3' and one line per city. The real run matches your traced numbers exactly.",
    why: "A run that matches your prediction is the proof that your map is right. If any number had differed, the difference would point you to the exact step where your understanding was wrong.",
    deep: "This is the confirm stage of the method: predict, then run. You predicted 8, 5, 3 and the three city totals by reading alone; the real output agrees. When it does not, compare stage by stage: counters wrong means the loop or the steps; totals wrong with right counters means a conversion or summarise; nothing at all means the entry point or an exception. The exit code (0) is what a scheduler such as cron, Airflow or a CI job sees. Note that the program prints 1 orders for Pune, a small grammar bug that tells you nobody reviewed the output format; worth a line in your notes, not a fix today.",
    say: "I confirm the map with one real run: my predicted counters and totals match the output exactly.",
    tip: "Predict, then run, then compare.",
    decode: {
      parts: [{ name: "Output", share: 60, fields: [
        f("Line 1", "2026-11-25: read 8, kept 5, skipped 3", "Matches the trace table in step 12."),
        f("Bengaluru", "2 orders  INR 3,954.00", "Matches summarise."),
        f("Kolkata", "2 orders  INR 2,208.00", "Matches."),
        f("Pune", "1 orders  INR 1,500.00", "Matches, with a small plural bug.")
      ] }, { name: "Return value", share: 40, fields: [
        f("read / kept / skipped", "8 / 5 / 3", "Counters from the loop."),
        f("summary", "dict of 3 cities", "The same dict that was written to SQLite."),
        f("Exit code", "0", "main returns 0 → SystemExit(0) → success for schedulers.")
      ] }],
      raw: "$ python -m dailyflow run --date 2026-11-25\n2026-11-25: read 8, kept 5, skipped 3\n  Bengaluru  2 orders  INR 3,954.00\n  Kolkata    2 orders  INR 2,208.00\n  Pune       1 orders  INR 1,500.00\n$ echo $?\n0"
    }
  });

  S.push({
    n: 15, from: "terminal", to: "you", type: "hit", ms: 5 * MIN, info: "Write the one-page map · entry, call chain, hidden wiring, config precedence, data shape, side effects, open questions",
    caption: "You write the map on one page: how it starts, the chain of calls, the two hidden connections, where settings come from, the shape of a row, what it changes, and three open questions. That page is what you show your manager.",
    why: "Understanding that is not written down fades by tomorrow and cannot be reviewed. A one-page map is also the best interview story: it shows a method, not just that you read some code.",
    deep: "A good map has seven parts, in this order. 1 Start: dailyflow → dailyflow.cli:main (or python -m dailyflow). 2 Chain: main → load_settings → run_pipeline → read_orders → [drop_cancelled → to_inr → drop_small] per row → summarise → write_summary → print. 3 Hidden wiring: from . import steps registers the steps via @step at import time; order comes from the numbers. 4 Config: default < DAILYFLOW_* env < --min-amount; effective values. 5 Data shape: dict of str; plus amount_inr float after step 20. 6 Side effects: SQLite out/dailyflow.db, table city_daily, delete-then-insert per day in one transaction. 7 Open questions: who updates fx_usd_inr? where are DAILYFLOW_* set in production? should an empty input wipe the day? Your manager's second question (why Kolkata looked low last week) now has three testable suspects from the map: an environment override of min_amount, cancelled orders, or the fixed USD rate. The 'What breaks' replays show the first one.",
    say: "I finish with a one-page map: start, chain, hidden wiring, config precedence, data shape, side effects and open questions.",
    tip: "If it is not on one page, you have not finished.",
    decode: {
      parts: [{ name: "The map", share: 70, fields: [
        f("1 Start", "dailyflow → dailyflow.cli:main", "Also python -m dailyflow via __main__.py."),
        f("2 Chain", "main → load_settings → run_pipeline → loop → summarise → write_summary → print", "The path execution takes."),
        f("3 Hidden wiring", "from . import steps → @step registers 3 functions", "Never delete that import."),
        f("4 Config", "default < DAILYFLOW_* < --min-amount", "Check env first when numbers differ by machine."),
        f("5 Data shape", "dict of str → + amount_inr float", "What every step expects."),
        f("6 Side effects", "city_daily: delete day, insert cities, one transaction", "An empty run wipes the day.")
      ] }, { name: "Open questions", share: 30, fields: [
        f("fx_usd_inr = 84.0", "who updates it?", "Hard-coded rate."),
        f("Production env", "where are DAILYFLOW_* set?", "Scheduler or container config."),
        f("Empty input", "should it wipe the day?", "Ask before changing.")
      ] }],
      raw: "DAILYFLOW · how it works (reverse-engineered 26 Nov 2026)\n\nSTART   dailyflow run --date D  →  dailyflow.cli:main   (or python -m dailyflow)\nCHAIN   main → load_settings → run_pipeline(settings, D)\n          read_orders(data/orders_D.csv)  [generator, 1 row at a time]\n          per row: drop_cancelled(10) → to_inr(20) → drop_small(30)   None = drop\n          summarise → write_summary(out/dailyflow.db) → print\nHIDDEN  pipeline.py: `from . import steps` runs @step decorators → STEPS list\nCONFIG  Settings default < DAILYFLOW_<FIELD> env < --min-amount\nROW     {order_id, order_date, city, amount, currency, status: str} + amount_inr: float\nWRITES  city_daily (run_date, city) · DELETE day + INSERT, one transaction\nOPEN    fx rate owner? · prod env vars? · empty input wipes the day: intended?"
    }
  });
})();
