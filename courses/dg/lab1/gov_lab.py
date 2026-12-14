# Data Governance Lab 1: govern one small table end to end
# Profile and classify -> definition -> quality rules -> access policy -> erasure
import re

# The data contract: the columns the source team promised to send.
COLUMNS = ["subscriber_id", "email", "phone", "plan", "is_trial", "days_to_expiry", "mkt_consent", "country"]

RAW = [
    ("S01", "asha@example.com",  "+91 98100 00001", "premium",  False,  12, True,  "IN"),
    ("S02", "ravi@example.com",  "+91 98100 00002", "basic",    False,  -3, False, "IN"),
    ("S03", "meera@example.com", "+91 98100 00003", "basic",    True,   20, True,  "IN"),
    ("S04", "john@example.com",  "+44 7700 900004", "premium",  False, -30, True,  "GB"),
    ("S05", "lena@example",      "+91 98100 00005", "standard", False,   5, True,  "IN"),
    ("S06", "omar@example.com",  "+971 50 000 0006", "standard", False, 40, False, "AE"),
    ("S07", "kiran@example.com", "+91 98100 00007", "premium",  False,  -9, True,  "IN"),
    ("S07", "kiran@example.com", "+91 98100 00007", "premium",  False,  -9, True,  "IN"),
    ("S08", "devi@example.com",  "+91 98100 00008", "basic",    False,  25, True,  None),
    ("S09", "arun@example.com",  "+91 98100 00009", "standard", True,    2, False, "IN"),
    ("S10", "sara@example.com",  "+91 98100 00010", "premium",  False,  -1, False, "IN"),
]
rows = [dict(zip(COLUMNS, r)) for r in RAW]

def section(title):
    print("\n== " + title + " " + "=" * (50 - len(title)))

# ---- 1. Profile and classify ---------------------------------------------
section("1 CLASSIFY")
EMAIL = re.compile(r"[^@\s]+@[^@\s]+")
PHONE = re.compile(r"^\+\d[\d ]{7,}$")
def classify(col):
    vals = [str(r[col]) for r in rows if r.get(col) is not None]
    if all(EMAIL.match(v) for v in vals): return "CONFIDENTIAL-PII"
    if all(PHONE.match(v) for v in vals): return "CONFIDENTIAL-PII"
    if col == "subscriber_id": return "INTERNAL (pseudonymous id)"
    return "INTERNAL"
labels = {c: classify(c) for c in rows[0]}
for c, lab in labels.items():
    print(f"{c:15} {lab}")

# ---- 2. Quality rules (the contract) -------------------------------------
section("2 QUALITY")
missing = [c for c in ["subscriber_id", "plan", "days_to_expiry"] if c not in rows[0]]
ids = [r["subscriber_id"] for r in rows]
# (rule, passed?, detail, severity) BLOCK stops the refresh; WARN opens a steward ticket
checks = [
    ("contract: required columns present", not missing, f"missing {missing}" if missing else "", "BLOCK"),
    ("subscriber_id is unique", len(ids) == len(set(ids)), f"{len(ids) - len(set(ids))} duplicate(s), deduped", "WARN"),
    ("country is not null", all(r.get("country") for r in rows), f"{sum(1 for r in rows if not r.get('country'))} null", "WARN"),
    ("email has valid format", all(re.match(r"[^@\s]+@[^@\s]+\.[a-z]+$", r["email"]) for r in rows),
     ", ".join(r["subscriber_id"] for r in rows if not re.match(r"[^@\s]+@[^@\s]+\.[a-z]+$", r["email"])), "WARN"),
]
for name, ok, detail, sev in checks:
    print(f"{'PASS' if ok else 'FAIL':4}  {sev:5} {name:36} {'' if ok else detail}")

# ---- 3. One certified definition -----------------------------------------
section("3 DEFINITION")
DEF = "active = paid plan (not trial) AND (not expired OR expired <= 7 days ago, grace)"
if missing:
    print("HOLD: contract broken, gold table NOT refreshed. Dashboard keeps yesterday's number.")
else:
    clean = list({r["subscriber_id"]: r for r in rows}.values())   # dedupe on id
    active = [r["subscriber_id"] for r in clean if not r["is_trial"] and r["days_to_expiry"] >= -7]
    print(DEF)
    print(f"raw rows {len(rows)} -> unique subscribers {len(clean)} -> active {len(active)}  {active}")

    # ---- 4. Access policy: purpose = marketing win-back --------------------
    section("4 ACCESS (role mkt_analyst)")
    def mask(e): return e[0] + "***@" + e.split("@")[1] if "@" in e else "***"
    view = [r for r in clean if r["mkt_consent"]]
    print(f"rows visible {len(view)} of {len(clean)} (consent filter) · phone dropped · email masked")
    for r in view:
        print(f"  {r['subscriber_id']}  {mask(r['email']):22} {r['plan']:9} expiry {r['days_to_expiry']:>4}")
    winback = [r["subscriber_id"] for r in view if not r["is_trial"] and r["days_to_expiry"] < -7]
    print(f"win-back list (lapsed more than 7 days, consented): {winback}")

    # ---- 5. Erasure request ------------------------------------------------
    section("5 ERASURE S04")
    LINEAGE = ["source.subscriptions", "bronze.subscriptions_raw", "silver.subscriber",
               "gold.subscriber_month", "crm.winback_list", "bi.extract_board_kpi"]
    for place in LINEAGE:
        print(f"  erase S04 from {place}")
    print(f"{len(LINEAGE)} places found through lineage · logged in the audit trail")
