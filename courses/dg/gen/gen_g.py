import json, subprocess, sys, os
S = sys.argv[1]; lab = sys.argv[2]
src = open(os.path.join(lab, "gov_lab.py")).read()
out = subprocess.run([sys.executable, "-I", os.path.join(lab, "gov_lab.py")], capture_output=True, text=True).stdout.strip()
broken_src = src.replace('"phone", "plan",', '"phone", "plan_id",')
bp = os.path.join(S, "broken.py"); open(bp, "w").write(broken_src)
bout = subprocess.run([sys.executable, "-I", bp], capture_output=True, text=True).stdout
bout = bout[bout.index("== 2 QUALITY"):].strip()
def sect(t, a, b):
    i = t.index(a); j = t.index(b) if b else len(t); return t[i:j].strip()
steps = [
 {"t": "A1 · Make a folder and check Python", "body": "Any Python 3.8 or newer works. No extra packages are needed.",
  "code": "mkdir gov-lab\ncd gov-lab\npython --version        # Mac/Linux:  python3 --version",
  "out": "Python 3.13.x   (any 3.8+ is fine)",
  "fix": "'python' opens the Microsoft Store or is not recognized: use  py --version  and run scripts with  py  instead.\n'mkdir: already exists': just run  cd gov-lab ."},
 {"t": "A2 · Save the lab script", "body": "Save this as gov_lab.py in gov-lab (notepad gov_lab.py on Windows, nano gov_lab.py on Mac). It holds 11 rows of a subscriber table with the same problems the steward found in step 5: a duplicate, a null country, a bad email, and two personal-data columns. Read the five sections before running it: they are steps 5 to 13 of the scene in miniature.",
  "code": src, "out": "(no output, it is just saved)",
  "fix": "Notepad saved it as gov_lab.py.txt: in Save As choose 'All files', or run  Rename-Item gov_lab.py.txt gov_lab.py .\nKeep the indentation exactly (4 spaces) when you paste."},
 {"t": "A3 · Run it: classify and check quality", "body": "Look at the first two sections. The scanner found the two personal-data columns from their values, not their names. Three WARN rules fail but the refresh continues, because none would mislead the board.",
  "code": "python gov_lab.py        # Mac/Linux:  python3 gov_lab.py",
  "out": sect(out, "== 1 CLASSIFY", "== 3 DEFINITION"),
  "fix": "'SyntaxError' near f\"...\": your Python is too old. Install a current Python 3.\nNote: mkt_consent came out INTERNAL. Is that right? Whether someone consented is information about a person. A good steward would override the scanner and tag it Confidential: scanners suggest, people decide."},
 {"t": "A4 · Read the definition and the access view", "body": "Same run, sections 3 and 4. 11 raw rows become 10 unique subscribers, and the v1.0 definition counts 6 as active: S02 and S10 are inside the 7-day grace, trials S03 and S09 are out. The marketing role sees only consented rows, with masked emails and no phone column.",
  "code": "# no new command: scroll up to sections 3 and 4 of the same output",
  "out": sect(out, "== 3 DEFINITION", "== 5 ERASURE"),
  "fix": "Your active list differs: check the rule is  days_to_expiry >= -7  (grace) and  not r['is_trial'] .\nThink: S05 has a bad email (WARN) but is still in the marketing view. Should the CRM export block on it? It would bounce, so a sensible policy filters invalid emails out of exports only."},
 {"t": "A5 · Read the erasure trace", "body": "Section 5 uses a hard-coded lineage list to find every place subscriber S04's data lives. In a real platform the catalog computes this list from lineage and PII tags.",
  "code": "# still the same output, section 5",
  "out": sect(out, "== 5 ERASURE", None),
  "fix": "If this list were typed by hand at work, it would miss the next copy someone makes. That is why lineage is captured automatically from SQL and pipeline logs (Module 5)."},
 {"t": "A6 · Break it: the source team renames a column", "body": "Recreate step 12. In gov_lab.py change \"plan\" to \"plan_id\" in the COLUMNS line at the top (only there), save, and run again. The BLOCK contract rule fires and the definition is never computed on bad data.",
  "code": "# edit line 6 of gov_lab.py:\nCOLUMNS = [\"subscriber_id\", \"email\", \"phone\", \"plan_id\", \"is_trial\", \"days_to_expiry\", \"mkt_consent\", \"country\"]\n\npython gov_lab.py",
  "out": bout,
  "fix": "You got a KeyError instead: you also changed a \"plan\" further down. Only change the COLUMNS line.\nNow change it back to \"plan\" and rerun to see everything recover. Try deleting the  if missing:  guard to see what 'rules on paper' looks like: the script crashes or prints nonsense."},
 {"t": "B1 · Start your governance card (Mini-project 1)", "body": "Pick one dataset you use at work, or a realistic streaming dataset. Copy the template into card.txt and fill it in. If you cannot name the owner, write who it should be and why: that is a finding.",
  "code": "DATASET        ____________________   domain: ____________\nOWNER          ________ (business leader)   STEWARD ________   CUSTODIAN ________\nKEY TERM       ________ v1.0\n  rule         ________________________________\n  includes     ________     excludes ________\nCLASSIFY       column · level (Public/Internal/Confidential/Restricted) · PII?\n               ________ · ________ · ___\nQUALITY        1 ________ BLOCK/WARN   2 ________ BLOCK/WARN   3 ________ BLOCK/WARN\nCONTRACT       producer: ________   notice: __ days\nACCESS         role ________ · purpose ________ · rows ________ · mask ________ · expiry __ d\nRETENTION      keep raw ____ · aggregates ____ · erase via lineage to ________\nMEASURE        1 ________   2 ________",
  "out": "A filled card, about 15 lines. Compare each section with the decode of steps 3, 4, 6, 7, 10 and 13 in the scene.",
  "fix": "Stuck on classification: ask 'does this column, alone or with others, point to one person? Does it relate to money?'\nStuck on BLOCK vs WARN: ask 'if this check fails and data still flows, would someone make a wrong decision?' Yes = BLOCK."},
 {"t": "B2 · Check it against the acceptance criteria", "body": "Tick each line. Every unticked line is a gap to fix before you send it.",
  "code": "[ ] owner is a business leader; steward and custodian named\n[ ] key term has an exact rule, an include and an exclude, and a version\n[ ] every column has a level; personal columns marked PII\n[ ] at least one BLOCK and one WARN rule, each with a reason\n[ ] access rule names a purpose, a row filter or mask, and an expiry\n[ ] retention and erasure path stated\n[ ] two outcome metrics, not activity counts",
  "out": "7 of 7 ticked → paste card.txt in chat as Mini-project 1.",
  "fix": "Fewer than 5 ticked: re-read the caption and Why line of the matching step in the scene, then fix that section."}
]
labjs = {"title": "Lab 1 · Govern one small table end to end", "time": "about 25 minutes · free · Python 3.8+ (no extra packages) and a text editor",
 "intro": "Part A runs a tiny version of the whole scene on 11 rows: classify columns from their values, run quality rules with BLOCK and WARN, compute the certified definition, build a consent-filtered and masked marketing view, trace an erasure, then break the data contract and watch the BLOCK rule hold. Part B is your governance card, which is also Mini-project 1. Commands are for Windows PowerShell with Mac and Linux alternatives in comments. All outputs shown were produced by actually running the script.",
 "steps": steps}
quiz = open(os.path.join(S, "quiz.js")).read()
js = open(os.path.join(S, "compare.js")).read() + "\n  M.lab = " + json.dumps(labjs, ensure_ascii=False, indent=1) + ";\n\n" + quiz
open(sys.argv[3], "w").write(js)
