/* ===== Module 1: compare tab, lab, quiz (part G). Lab outputs are real runs of lab1/privacy_lab.py ===== */
(function () {
  var M = window.COURSE.modules.m1;
  function n(v) { return Math.round(v).toLocaleString("en-IN"); }

  M.compare = {
    bars: [
      { title: "What simple rules found in 2,000 synthetic tickets",
        sub: "Real output of Lab 1. Tickets containing at least one match. A phone rule that ignores spaces misses 215 numbers.",
        linear: { max: 1000, ticks: ["0", "250", "500", "750", "1,000"], fmt: n },
        series: [["Tickets", "var(--c-req)"]],
        groups: [
          { label: "Phone, plain 10-digit rule", values: [566], notes: ["misses '98765 43210' style numbers"] },
          { label: "Phone, rule allowing one space or dash", values: [781], notes: ["39% of all tickets"] },
          { label: "UPI id", values: [512] },
          { label: "Health words", values: [155], notes: ["RESTRICTED: special category"] }
        ],
        note: "Classifier recall is never 100%. Measure it on a labelled sample, improve rules, and keep downstream controls (guardrail) for what is still missed." },
      { title: "People who are unique on pincode, age and gender (k = 1)",
        sub: "Real output of Lab 1, 2,000 synthetic customers. No names or emails are needed to single these people out.",
        linear: { max: 400, ticks: ["0", "100", "200", "300", "400"], fmt: n },
        series: [["Unique people", "var(--c-fail)"]],
        groups: [
          { label: "Exact pincode + exact age + gender", values: [317], notes: ["16% of people, k = 1"] },
          { label: "3-digit pincode + 10-year band + gender", values: [2], notes: ["still k = 1"] },
          { label: "…and suppress groups under 5", values: [0], notes: ["8 rows held back, k = 5"] }
        ],
        note: "Generalising does most of the work; suppression finishes it. Raising the threshold to 10 holds back 51 rows: more privacy, less data." },
      { title: "Re-identified from a 5,000-number phone list",
        sub: "Real output of Lab 1. 600 of our customers are in the attacker's list.",
        linear: { max: 600, ticks: ["0", "150", "300", "450", "600"], fmt: n },
        series: [["People matched", "var(--c-write)"]],
        groups: [
          { label: "Plain SHA-256 of phone", values: [600], notes: ["every one of them: hash the list and compare"] },
          { label: "Keyed HMAC token (key in KMS)", values: [0], notes: ["attacker cannot compute tokens without the key"] }
        ],
        note: "A hash is not anonymisation. Phone numbers and emails come from small, guessable spaces." }
    ],
    grid: {
      title: "Which technique gives you what",
      sub: "Read each row as a good property. Yes = gives it · Partly = depends on how it is done · No = does not.",
      lab: { Y: "Yes", S: "Partly", P: "No" },
      layers: ["Removes identity from everyday copies", "Joins and repeat counts still work", "Resists matching with outside lists", "Works on free text", "Keeps row-level detail", "Can take data outside privacy law"],
      cols: ["Drop the field", "Mask / redact", "Keyed token", "Plain hash", "Generalise + suppress", "Aggregate (min group)"],
      cells: [
        ["Y", "Y", "Y", "S", "S", "Y"],
        ["P", "P", "Y", "Y", "P", "P"],
        ["Y", "Y", "Y", "P", "S", "Y"],
        ["Y", "Y", "S", "P", "P", "P"],
        ["P", "S", "Y", "Y", "S", "P"],
        ["Y", "P", "P", "P", "S", "S"]
      ],
      note: "No single technique wins. Drop what you do not need, token what you must join on, mask text, generalise quasi-identifiers, and publish aggregates with a minimum group size. Only dropping or well-done aggregation reliably takes data outside personal-data rules."
    },
    tables: [
      { title: "Classification levels used in this course",
        head: ["Level", "Means", "Examples", "Default control"],
        rows: [
          ["Public", "Fine to publish", "Store hours, published prices", "None"],
          ["Internal", "Company data, not about a person", "Stock levels, aggregate KPIs", "Staff access"],
          ["Confidential", "Personal data", "Email, phone, pincode, age, order history", "Token, generalise, role-based access"],
          ["Restricted", "Sensitive personal data", "Health, UPI or bank ids, Aadhaar, children's data", "Mask or drop, named roles only, extra logging"]
        ] },
      { title: "Five leak points on an AI path",
        head: ["Point", "What leaks", "Control", "Step"],
        rows: [
          ["Index", "Raw text and embeddings copied from source", "Embed masked text only, tag every chunk", "5 · 6"],
          ["Prompt", "Chunks the user should not see", "Retrieve as the user, pre-filter", "7 · 8"],
          ["Vendor", "Whatever is in the prompt", "DPA, no training, retention, region, minimal context", "10"],
          ["Answer", "Quotes, small groups, injected output", "Output guardrail, citation scope, min group size", "11 · 12"],
          ["Logs", "Full prompts and answers in debug logs", "Log ids, purpose, hashes", "13"]
        ] },
      { title: "AI readiness check, privacy part (Module 5 adds quality)",
        head: ["Check", "Question", "Evidence"],
        rows: [
          ["Purpose", "Is this AI use compatible with why we collected it?", "Data request with owner and basis"],
          ["Inventory", "Do we know every field, including free text?", "Classification tags, recall measured"],
          ["Minimise", "Do we take only what the use needs?", "Column list with refusals"],
          ["Protect", "Are ids tokenised, text masked, groups ≥ k?", "Leftover-PII scan, k report"],
          ["Access", "Does the AI respect source permissions?", "Pre-filter, canary test"],
          ["Third party", "What may the vendor do with prompts?", "DPA, retention, region"],
          ["Trace + erase", "Can we show use and delete one person everywhere?", "Audit log, tested erasure run"]
        ] },
      { title: "Pseudonymised or anonymised?",
        head: ["", "Pseudonymised", "Anonymised"],
        rows: [
          ["Example", "email → tok_bbff447e66f6", "'Pune refund tickets: 4,870' (no small groups)"],
          ["Can be linked back?", "Yes, by whoever has the key or mapping", "Not by reasonable means, even with other data"],
          ["Still personal data?", "Yes", "No"],
          ["Main use", "Analytics and joins with lower risk", "Publishing, sharing, open data"],
          ["Common mistake", "Calling it anonymous", "Assuming it after removing names only"]
        ] }
    ]
  };

  M.lab = {
    title: "Lab 1 · Classify, tokenise and mask 2,000 tickets",
    time: "about 25 minutes · free · Python 3.8 or newer, no extra packages · all data is synthetic",
    intro: "You run a small version of steps 3 to 5 of the scene on 2,000 made-up tickets: find personal data with rules, swap emails for keyed tokens, mask the text, measure k-anonymity, and prove that a plain hash can be reversed. Then you break the classifier and watch the leak check lie to you. My outputs below are from a real run with Python 3.13; with the fixed seed yours should match exactly.",
    steps: [
      { t: "A1 · Make a folder and check Python", body: "Any Python 3.8 or newer works.",
        code: "mkdir privacy-lab\ncd privacy-lab\npython --version        # Mac/Linux:  python3 --version",
        out: "Python 3.x  (3.8 or newer)",
        fix: "'python' opens the Microsoft Store or is not recognised: use  py --version  and run scripts with  py .\n'mkdir: already exists': just run  cd privacy-lab ." },
      { t: "A2 · Save the lab script", body: "Save this as privacy_lab.py in the folder. It generates the tickets from a fixed seed, so everyone gets the same data. Read the six numbered sections: they map to classify, improve, tokenise, mask, k-anonymity and the hash test.",
        code: "\"\"\"Lab 1 \u00b7 Classify, tokenise and mask support tickets before an AI sees them.\nAll data is synthetic, generated from a fixed seed. Needs Python 3.8+, no packages.\"\"\"\nimport hashlib, hmac, random, re\nfrom collections import Counter\n\nrandom.seed(11)\nFIRST = [\"Priya\", \"Rahul\", \"Ananya\", \"Vikram\", \"Sneha\", \"Arjun\", \"Meera\", \"Kabir\", \"Isha\", \"Rohan\"]\nLAST = [\"Sharma\", \"Iyer\", \"Das\", \"Patel\", \"Reddy\", \"Nair\", \"Ghosh\", \"Khan\", \"Singh\", \"Rao\"]\nPINS = [\"411001\", \"411014\", \"411038\", \"411045\", \"560034\", \"560076\", \"700019\", \"700091\", \"110017\", \"110092\"]\nBANKS = [\"okaxis\", \"oksbi\", \"ybl\", \"paytm\"]\n\ndef phone():\n    return str(random.choice(\"6789\")) + \"\".join(random.choice(\"0123456789\") for _ in range(9))\n\ndef ticket(i):\n    name = random.choice(FIRST) + \" \" + random.choice(LAST)\n    ph = phone()\n    body = \"Refund not received for order ORD-%d.\" % (500000 + i)\n    r = random.random()\n    if r < 0.30: body += \" Call me on %s.\" % ph\n    elif r < 0.40: body += \" Call me on %s %s.\" % (ph[:5], ph[5:])          # spaced: harder to detect\n    if random.random() < 0.25: body += \" Paid via UPI %s@%s.\" % (name.split()[0].lower(), random.choice(BANKS))\n    if random.random() < 0.08: body += \" I was in hospital, please hurry.\"  # health: sensitive\n    return {\"id\": \"T-%05d\" % i, \"name\": name, \"email\": name.replace(\" \", \".\").lower() + \"%d@mail.example\" % i,\n            \"phone\": ph, \"pincode\": random.choice(PINS), \"age\": random.randint(19, 72),\n            \"gender\": random.choice(\"FM\"), \"body\": body}\n\ntickets = [ticket(i) for i in range(2000)]\n\n# 1) Classify: find personal data in free text with simple rules\nRULES = {\n    \"PHONE\": re.compile(r\"\\b[6-9]\\d{9}\\b\"),\n    \"UPI\": re.compile(r\"\\b[\\w.]+@(okaxis|oksbi|ybl|paytm)\\b\"),\n    \"HEALTH\": re.compile(r\"\\b(hospital|surgery|diagnos\\w*|pregnan\\w*)\\b\", re.I),\n}\nfound = Counter()\nfor t in tickets:\n    for k, rx in RULES.items():\n        if rx.search(t[\"body\"]): found[k] += 1\nspaced = sum(1 for t in tickets if re.search(r\"\\b[6-9]\\d{4} \\d{5}\\b\", t[\"body\"]))\nprint(\"1 CLASSIFY  phone %d \u00b7 UPI %d \u00b7 health %d tickets  (rules missed %d spaced phones)\"\n      % (found[\"PHONE\"], found[\"UPI\"], found[\"HEALTH\"], spaced))\n\n# 2) Better rule: allow one optional space or dash inside the number\nRULES[\"PHONE\"] = re.compile(r\"\\b[6-9]\\d{4}[ -]?\\d{5}\\b\")\nprint(\"2 IMPROVED  phone rule now finds %d tickets\" % sum(1 for t in tickets if RULES[\"PHONE\"].search(t[\"body\"])))\n\n# 3) Tokenise direct identifiers with a keyed hash (the key lives in a vault, never in code)\nKEY = b\"demo-key-from-vault\"            # E.G. only. Real keys come from a KMS or secret store.\ndef tok(v): return \"tok_\" + hmac.new(KEY, v.encode(), hashlib.sha256).hexdigest()[:12]\nprint(\"3 TOKENISE  %s -> %s  (same input, same token: joins still work: %s)\"\n      % (tickets[0][\"email\"], tok(tickets[0][\"email\"]), tok(tickets[0][\"email\"]) == tok(tickets[0][\"email\"])))\n\n# 4) Mask free text and generalise quasi-identifiers\ndef mask(text):\n    for k, rx in RULES.items(): text = rx.sub(\"[\" + k + \"]\", text)\n    return text\nsafe = [{\"cust\": tok(t[\"email\"]), \"pin3\": t[\"pincode\"][:3] + \"xxx\", \"age_band\": \"%d-%d\" % (t[\"age\"] // 10 * 10, t[\"age\"] // 10 * 10 + 9),\n         \"gender\": t[\"gender\"], \"body\": mask(t[\"body\"])} for t in tickets]\nprint(\"4 MASK      \" + safe[next(i for i, t in enumerate(tickets) if \"Call me\" in t[\"body\"] and \"UPI\" in t[\"body\"])][\"body\"])\nleaks = sum(1 for s in safe for rx in RULES.values() if rx.search(s[\"body\"]))\nprint(\"            leftover matches after masking: %d\" % leaks)\n\n# 5) k-anonymity: how many people share each combination of quasi-identifiers?\ndef k_report(rows, cols):\n    c = Counter(tuple(r[x] for x in cols) for r in rows)\n    return min(c.values()), sum(1 for r in rows if c[tuple(r[x] for x in cols)] == 1)\nk_raw, uniq_raw = k_report(tickets, [\"pincode\", \"age\", \"gender\"])\nk_gen, uniq_gen = k_report(safe, [\"pin3\", \"age_band\", \"gender\"])\nprint(\"5 K-ANON    raw (pincode, age, gender): min k = %d, %d of 2000 people unique\" % (k_raw, uniq_raw))\nprint(\"            generalised (pin3, age band, gender): min k = %d, %d unique\" % (k_gen, uniq_gen))\ngroups = Counter((r[\"pin3\"], r[\"age_band\"], r[\"gender\"]) for r in safe)\nshared = [r for r in safe if groups[(r[\"pin3\"], r[\"age_band\"], r[\"gender\"])] >= 5]\nprint(\"            suppress groups under 5 people: %d rows held back, min k now %d\"\n      % (len(safe) - len(shared), k_report(shared, [\"pin3\", \"age_band\", \"gender\"])[0]))\n\n# 6) Why a plain hash is NOT anonymisation: anyone with a list of phone numbers can match it\nplain = {hashlib.sha256(t[\"phone\"].encode()).hexdigest() for t in tickets}\nleaked_list = [t[\"phone\"] for t in random.sample(tickets, 600)] + [phone() for _ in range(4400)]\nhits = sum(1 for p in leaked_list if hashlib.sha256(p.encode()).hexdigest() in plain)\nprint(\"6 HASH TEST unsalted SHA-256 of phones: %d of 600 people re-identified from a 5,000-number list\" % hits)\nkeyed = {tok(t[\"phone\"]) for t in tickets}\nprint(\"            keyed token (attacker has no key): %d re-identified\"\n      % sum(1 for p in leaked_list if hashlib.sha256(p.encode()).hexdigest()[:12] in {k[4:] for k in keyed}))\n",
        out: "(no output, it is just saved)",
        fix: "Notepad saved it as privacy_lab.py.txt: in Save As choose 'All files'.\nKeep the indentation exactly when you paste." },
      { t: "A3 · Run it and read each line", body: "Match each numbered line to a step in the scene: 1-2 is step 3, 3 is step 4, 4-5 is step 5, 6 is the reason step 4 uses a key.",
        code: "python privacy_lab.py     # Mac/Linux:  python3 privacy_lab.py",
        out: "1 CLASSIFY  phone 566 \u00b7 UPI 512 \u00b7 health 155 tickets  (rules missed 215 spaced phones)\n2 IMPROVED  phone rule now finds 781 tickets\n3 TOKENISE  kabir.singh0@mail.example -> tok_bbff447e66f6  (same input, same token: joins still work: True)\n4 MASK      Refund not received for order ORD-500008. Call me on [PHONE]. Paid via UPI [UPI].\n            leftover matches after masking: 0\n5 K-ANON    raw (pincode, age, gender): min k = 1, 317 of 2000 people unique\n            generalised (pin3, age band, gender): min k = 1, 2 unique\n            suppress groups under 5 people: 8 rows held back, min k now 5\n6 HASH TEST unsalted SHA-256 of phones: 600 of 600 people re-identified from a 5,000-number list\n            keyed token (attacker has no key): 0 re-identified",
        fix: "Different numbers: you changed random.seed(11) or the sizes. Put them back.\nSyntaxError: check you copied the whole file, including the last line." },
      { t: "A4 · Predict, then raise the group threshold", body: "Before running: if the minimum group size goes from 5 to 10, will more or fewer rows be held back? Write a guess. Then change >= 5 to >= 10 on the 'shared =' line (and the text 'under 5' to 'under 10') and run again.",
        code: "shared = [r for r in safe if groups[(r[\"pin3\"], r[\"age_band\"], r[\"gender\"])] >= 10]",
        out: "            suppress groups under 10 people: 51 rows held back, min k now 10",
        fix: "Still 8 rows: you changed only the printed text, not the >= 5 in the condition.\nThink: 51 rows is 2.6% of the data. Is that loss acceptable for this purpose? That is the utility-privacy trade-off in one number." },
      { t: "B1 · Break the classifier", body: "Put a # in front of the improved phone rule (the line that starts RULES[\"PHONE\"] = re.compile under section 2), so masking uses the weak rule. Add an independent check as the last line of the file. Run again and compare.",
        code: "#RULES[\"PHONE\"] = re.compile(r\"\\b[6-9]\\d{4}[ -]?\\d{5}\\b\")\n\n# last line of the file:\nprint(\"independent check: %d masked tickets still contain a spaced phone\" % sum(1 for s in safe if re.search(r\"\\d{5} \\d{5}\", s[\"body\"])))",
        out: "2 IMPROVED  phone rule now finds 566 tickets\n...\n            leftover matches after masking: 0\n...\nindependent check: 215 masked tickets still contain a spaced phone",
        fix: "The independent check prints 0: you did not comment out the right line.\nThink: why did 'leftover matches after masking' still say 0? (It uses the same weak rule. A check built from the same detector cannot see that detector's blind spots.)" },
      { t: "B2 · Put it back and explain", body: "Remove the # so the improved rule is active again, run once more, and confirm the independent check prints 0. Then write two sentences: what the 215 means for an AI assistant that embeds this text, and which later control in the scene would still catch a quoted number.",
        code: "python privacy_lab.py",
        out: "independent check: 0 masked tickets still contain a spaced phone",
        fix: "If you see 215 again, the # is still there." }
    ],
    done: "Send me your A3 lines, your A4 guess versus the real 51, and your two B2 sentences in chat. If your B1 explanation names 'same detector, same blind spot', you have the key idea of measuring classifier recall independently."
  };

  M.quiz = { pass: 4, items: [
    { q: "A dataset has customer tokens (keyed HMAC of email), 3-digit pincode, age band and masked text. Under GDPR it is…",
      options: ["Anonymous: outside the law", "Pseudonymised: still personal data", "Encrypted: only the vendor's problem"], answer: 1,
      explain: "Whoever holds the key can re-link the tokens, so it is pseudonymised and still personal data. It is much safer, which is why it is the normal working form." },
    { q: "Which control should stop an analyst from seeing tickets from another region in an AI assistant?",
      options: ["A system prompt saying 'only use the analyst's region'", "A metadata filter in the retrieval query, run as the user", "The output guardrail's PII scan"], answer: 1,
      explain: "Access control belongs in retrieval. The PII scan looks for identifiers, not for who may see which case, as the 'no permission filter' replay showed." },
    { q: "Why is a plain SHA-256 hash of phone numbers weak protection?",
      options: ["SHA-256 is broken", "Phone numbers are guessable, so anyone can hash a list and match", "Hashes are too long to store"], answer: 1,
      explain: "SHA-256 itself is fine; the input space is small and lists exist. In Lab 1 all 600 people in the attacker's list were matched. A keyed hash stops it." },
    { q: "Your leak check after masking reports 0 leftover phone numbers. What should you still do?",
      options: ["Nothing, 0 means safe", "Measure with an independent check or a labelled sample, because the same detector cannot see its own blind spots", "Turn off the output guardrail to save latency"], answer: 1,
      explain: "Lab B1: the weak rule masked and then 'checked' with itself, reporting 0 while 215 phones remained. Measure recall independently, and keep later layers." },
    { q: "Which design makes erasure from a vector index a simple lookup?",
      options: ["Storing embeddings only, no text", "Tagging every chunk with the person's token and source id", "Re-embedding the whole index nightly"], answer: 1,
      explain: "With customer_token and source ids on each chunk, 'delete where customer_token = …' finds every copy. Without them you are searching embeddings for a person." }
  ] };
})();
