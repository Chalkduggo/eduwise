/* ===== Module 1: lab (part H, generated from the tested scripts) ===== */
window.COURSE.modules.a1.lab = {
 "title": "Lab 1 · A three-layer data platform on your laptop",
 "time": "about 20 minutes · free · needs Python 3.10+ (DuckDB is installed in step 1)",
 "intro": "You build the scene in miniature: two sources, a raw layer, a clean layer with tests, and a gold table with one definition of net revenue. Then you break a source silently, watch the tests miss it, and add the test that catches it. Commands are for Windows PowerShell, with Mac differences in comments.",
 "steps": [
  {
   "t": "1 · Set up Python and DuckDB",
   "body": "DuckDB is a small analytics database that runs inside Python, so it can play the warehouse on your laptop. Open a terminal (PowerShell on Windows, Terminal on Mac) and make a folder for the lab.",
   "code": "mkdir da-lab\ncd da-lab\npython --version            # Mac: python3 --version\npip install duckdb          # Mac: pip3 install duckdb\npython -c \"import duckdb; print(duckdb.__version__)\"",
   "out": "Python 3.10 or newer\nSuccessfully installed duckdb-...\n2.0.0        (tested on 2.0.0; recent 1.x should also work)",
   "fix": "'python' opens the Microsoft Store: use  py  instead of  python , and  py -m pip install duckdb .\n'pip not recognized': use  python -m pip install duckdb .\n'externally-managed-environment' on Mac or Linux: run  python3 -m venv .venv  then  source .venv/bin/activate  and install again.\nCorporate network blocks pip: ask IT for the proxy setting, or run the lab at home."
  },
  {
   "t": "2 · Create two source systems",
   "body": "These files stand in for the orders database export and the payments API. Order 88213 appears twice on purpose (a CDC replay), and one order was cancelled. Save this as make_sources.py in da-lab, then run it.",
   "code": "import csv, json\norders = [\n    [\"order_id\", \"customer_id\", \"city\", \"placed_at\", \"amount_inr\", \"status\"],\n    [88211, \"c101\", \"Pune\", \"2026-11-18 12:05:00\", 410, \"delivered\"],\n    [88212, \"c102\", \"Pune\", \"2026-11-18 12:40:00\", 980, \"delivered\"],\n    [88213, \"c103\", \"Kolkata\", \"2026-11-18 19:42:00\", 642, \"delivered\"],\n    [88213, \"c103\", \"Kolkata\", \"2026-11-18 19:42:00\", 642, \"delivered\"],\n    [88214, \"c104\", \"Kolkata\", \"2026-11-18 20:10:00\", 1250, \"cancelled\"],\n    [88215, \"c105\", \"Pune\", \"2026-11-18 21:00:00\", 300, \"delivered\"],\n]\nwith open(\"orders.csv\", \"w\", newline=\"\") as f:\n    csv.writer(f).writerows(orders)\npayments = [\n    {\"payment_id\": \"pay_01\", \"order_id\": 88211, \"captured_inr\": 410, \"refunded_inr\": 0},\n    {\"payment_id\": \"pay_02\", \"order_id\": 88212, \"captured_inr\": 980, \"refunded_inr\": 200},\n    {\"payment_id\": \"pay_03\", \"order_id\": 88213, \"captured_inr\": 642, \"refunded_inr\": 0},\n    {\"payment_id\": \"pay_05\", \"order_id\": 88215, \"captured_inr\": 300, \"refunded_inr\": 0},\n]\nwith open(\"payments.json\", \"w\") as f:\n    json.dump(payments, f, indent=1)\nprint(\"wrote orders.csv (7 lines) and payments.json (4 payments)\")\n\n# then run:\n# python make_sources.py",
   "out": "wrote orders.csv (7 lines) and payments.json (4 payments)",
   "fix": "Notepad saved it as make_sources.py.txt: in Save As choose 'All files', or run  Rename-Item make_sources.py.txt make_sources.py .\n'IndentationError': the lines inside the for loops and with blocks must keep their 4-space indent when you paste."
  },
  {
   "t": "3 · Build raw, clean and gold",
   "body": "One script plays ingestion, transformation and governance: it lands both sources as raw tables, builds a clean table (deduplicated, delivered only, joined to payments), runs two tests, and publishes a gold table with one definition of net revenue. Save as pipeline.py and run it.",
   "code": "import duckdb\ndb = duckdb.connect(\"platform.duckdb\")\ndef run(sql):\n    return db.execute(sql).fetchall()\n\n# 1. RAW (bronze): land the sources exactly as they arrived\nrun(\"CREATE SCHEMA IF NOT EXISTS raw\")\nrun(\"CREATE OR REPLACE TABLE raw.orders AS SELECT * FROM read_csv_auto('orders.csv')\")\nrun(\"CREATE OR REPLACE TABLE raw.payments AS SELECT * FROM read_json_auto('payments.json')\")\nprint(\"raw.orders rows:\", run(\"SELECT count(*) FROM raw.orders\")[0][0])\n\n# 2. CLEAN (silver): remove duplicates, keep only real orders, join payments\nrun(\"CREATE SCHEMA IF NOT EXISTS clean\")\nrun(\"\"\"\nCREATE OR REPLACE TABLE clean.orders AS\nSELECT DISTINCT o.order_id, o.customer_id, o.city,\n       CAST(o.placed_at AS DATE) AS order_date,\n       p.captured_inr, p.refunded_inr\nFROM raw.orders o\nJOIN raw.payments p USING (order_id)\nWHERE o.status = 'delivered'\n\"\"\")\nprint(\"clean.orders rows:\", run(\"SELECT count(*) FROM clean.orders\")[0][0])\n\n# 3. TESTS: stop before publishing if the data is wrong\ndupes = run(\"SELECT count(*) - count(DISTINCT order_id) FROM clean.orders\")[0][0]\nnulls = run(\"SELECT count(*) FROM clean.orders WHERE captured_inr IS NULL\")[0][0]\nassert dupes == 0, f\"{dupes} duplicate order_id values\"\nassert nulls == 0, f\"{nulls} orders with no captured amount\"\nprint(\"tests passed: unique order_id, no missing amounts\")\n\n# 4. SERVE (gold): one agreed definition of net revenue\nrun(\"CREATE SCHEMA IF NOT EXISTS gold\")\nrun(\"\"\"\nCREATE OR REPLACE TABLE gold.daily_city_revenue AS\nSELECT order_date, city,\n       count(*)                          AS orders,\n       sum(captured_inr - refunded_inr)  AS net_revenue_inr\nFROM clean.orders\nGROUP BY order_date, city\n\"\"\")\nfor row in run(\"SELECT * FROM gold.daily_city_revenue ORDER BY city\"):\n    print(row)\n\n# then run:\n# python pipeline.py",
   "out": "raw.orders rows: 6\nclean.orders rows: 4\ntests passed: unique order_id, no missing amounts\n(datetime.date(2026, 11, 18), 'Kolkata', 1, 642)\n(datetime.date(2026, 11, 18), 'Pune', 3, 1490)",
   "fix": "'Catalog Error: Table with name orders does not exist' or 'No files found': run it from the da-lab folder, after step 2.\n'IO Error: Could not set lock on file platform.duckdb': another Python window has it open. Close it and rerun.\nPune is 1490 because order 88212 had a ₹200 refund: 410 + 780 + 300."
  },
  {
   "t": "4 · Look inside the layers",
   "body": "Check that the duplicate is still in raw (kept as it arrived) but gone from clean. Save as peek.py and run it.",
   "code": "import duckdb\ndb = duckdb.connect(\"platform.duckdb\")\nq = \"SELECT count(*) FROM {} WHERE order_id = 88213\"\nprint(\"order 88213 in raw:  \", db.execute(q.format(\"raw.orders\")).fetchall()[0][0], \"rows\")\nprint(\"order 88213 in clean:\", db.execute(q.format(\"clean.orders\")).fetchall()[0][0], \"row\")\n\n# then run:\n# python peek.py",
   "out": "order 88213 in raw:   2 rows\norder 88213 in clean: 1 row",
   "fix": "'IO Error ... lock': close any other program using platform.duckdb (for example a DuckDB UI or DBeaver)."
  },
  {
   "t": "5 · Break it silently",
   "body": "The payments provider starts sending amounts in paise but keeps the same field names. Save as break_units.py, run it, then run the pipeline again. Watch the tests.",
   "code": "import json\np = json.load(open(\"payments.json\"))\nfor r in p:\n    r[\"captured_inr\"] *= 100    # the provider now sends paise, same field name\n    r[\"refunded_inr\"] *= 100\njson.dump(p, open(\"payments.json\", \"w\"), indent=1)\nprint(\"payments.json now in paise, field names unchanged\")\n\n# then run:\n# python break_units.py\n# python pipeline.py",
   "out": "payments.json now in paise, field names unchanged\nraw.orders rows: 6\nclean.orders rows: 4\ntests passed: unique order_id, no missing amounts\n(datetime.date(2026, 11, 18), 'Kolkata', 1, 64200)\n(datetime.date(2026, 11, 18), 'Pune', 3, 149000)      ← 100 times too high, tests still pass",
   "fix": "Numbers did not change: you ran pipeline.py before break_units.py. Run them in the order shown."
  },
  {
   "t": "6 · Make the failure loud",
   "body": "Add a sanity test on the published number. Paste these lines at the end of pipeline.py, run it (it should now stop), then restore good data and run again.",
   "code": "# 5. SANITY TEST on the published number (added in step A5)\naov = run(\"SELECT sum(net_revenue_inr) / sum(orders) FROM gold.daily_city_revenue\")[0][0]\nassert 50 <= aov <= 5000, f\"average order value {aov:.0f} INR looks wrong: check units at the source\"\nprint(\"sanity test passed: average order value\", round(aov), \"INR\")\n\n# then run:\n# python pipeline.py          (fails, as it should)\n# python make_sources.py      (restore the correct source data)\n# python pipeline.py          (passes)",
   "out": "AssertionError: average order value 53300 INR looks wrong: check units at the source\n...\nwrote orders.csv (7 lines) and payments.json (4 payments)\n...\nsanity test passed: average order value 533 INR",
   "fix": "'NameError: name run is not defined': you pasted the lines into a new file. They must go at the end of pipeline.py.\nIt passed straight away: check break_units.py ran first (payments.json should show 64200 for pay_03)."
  }
 ],
 "done": "Send me in chat: your step 3 and step 6 output, and one sentence on why the tests in step 5 passed. Keep the da-lab folder: Module 2 adds incremental loading to this same pipeline."
};
