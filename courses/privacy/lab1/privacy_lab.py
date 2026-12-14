"""Lab 1 · Classify, tokenise and mask support tickets before an AI sees them.
All data is synthetic, generated from a fixed seed. Needs Python 3.8+, no packages."""
import hashlib, hmac, random, re
from collections import Counter

random.seed(11)
FIRST = ["Priya", "Rahul", "Ananya", "Vikram", "Sneha", "Arjun", "Meera", "Kabir", "Isha", "Rohan"]
LAST = ["Sharma", "Iyer", "Das", "Patel", "Reddy", "Nair", "Ghosh", "Khan", "Singh", "Rao"]
PINS = ["411001", "411014", "411038", "411045", "560034", "560076", "700019", "700091", "110017", "110092"]
BANKS = ["okaxis", "oksbi", "ybl", "paytm"]

def phone():
    return str(random.choice("6789")) + "".join(random.choice("0123456789") for _ in range(9))

def ticket(i):
    name = random.choice(FIRST) + " " + random.choice(LAST)
    ph = phone()
    body = "Refund not received for order ORD-%d." % (500000 + i)
    r = random.random()
    if r < 0.30: body += " Call me on %s." % ph
    elif r < 0.40: body += " Call me on %s %s." % (ph[:5], ph[5:])          # spaced: harder to detect
    if random.random() < 0.25: body += " Paid via UPI %s@%s." % (name.split()[0].lower(), random.choice(BANKS))
    if random.random() < 0.08: body += " I was in hospital, please hurry."  # health: sensitive
    return {"id": "T-%05d" % i, "name": name, "email": name.replace(" ", ".").lower() + "%d@mail.example" % i,
            "phone": ph, "pincode": random.choice(PINS), "age": random.randint(19, 72),
            "gender": random.choice("FM"), "body": body}

tickets = [ticket(i) for i in range(2000)]

# 1) Classify: find personal data in free text with simple rules
RULES = {
    "PHONE": re.compile(r"\b[6-9]\d{9}\b"),
    "UPI": re.compile(r"\b[\w.]+@(okaxis|oksbi|ybl|paytm)\b"),
    "HEALTH": re.compile(r"\b(hospital|surgery|diagnos\w*|pregnan\w*)\b", re.I),
}
found = Counter()
for t in tickets:
    for k, rx in RULES.items():
        if rx.search(t["body"]): found[k] += 1
spaced = sum(1 for t in tickets if re.search(r"\b[6-9]\d{4} \d{5}\b", t["body"]))
print("1 CLASSIFY  phone %d · UPI %d · health %d tickets  (rules missed %d spaced phones)"
      % (found["PHONE"], found["UPI"], found["HEALTH"], spaced))

# 2) Better rule: allow one optional space or dash inside the number
RULES["PHONE"] = re.compile(r"\b[6-9]\d{4}[ -]?\d{5}\b")
print("2 IMPROVED  phone rule now finds %d tickets" % sum(1 for t in tickets if RULES["PHONE"].search(t["body"])))

# 3) Tokenise direct identifiers with a keyed hash (the key lives in a vault, never in code)
KEY = b"demo-key-from-vault"            # E.G. only. Real keys come from a KMS or secret store.
def tok(v): return "tok_" + hmac.new(KEY, v.encode(), hashlib.sha256).hexdigest()[:12]
print("3 TOKENISE  %s -> %s  (same input, same token: joins still work: %s)"
      % (tickets[0]["email"], tok(tickets[0]["email"]), tok(tickets[0]["email"]) == tok(tickets[0]["email"])))

# 4) Mask free text and generalise quasi-identifiers
def mask(text):
    for k, rx in RULES.items(): text = rx.sub("[" + k + "]", text)
    return text
safe = [{"cust": tok(t["email"]), "pin3": t["pincode"][:3] + "xxx", "age_band": "%d-%d" % (t["age"] // 10 * 10, t["age"] // 10 * 10 + 9),
         "gender": t["gender"], "body": mask(t["body"])} for t in tickets]
print("4 MASK      " + safe[next(i for i, t in enumerate(tickets) if "Call me" in t["body"] and "UPI" in t["body"])]["body"])
leaks = sum(1 for s in safe for rx in RULES.values() if rx.search(s["body"]))
print("            leftover matches after masking: %d" % leaks)

# 5) k-anonymity: how many people share each combination of quasi-identifiers?
def k_report(rows, cols):
    c = Counter(tuple(r[x] for x in cols) for r in rows)
    return min(c.values()), sum(1 for r in rows if c[tuple(r[x] for x in cols)] == 1)
k_raw, uniq_raw = k_report(tickets, ["pincode", "age", "gender"])
k_gen, uniq_gen = k_report(safe, ["pin3", "age_band", "gender"])
print("5 K-ANON    raw (pincode, age, gender): min k = %d, %d of 2000 people unique" % (k_raw, uniq_raw))
print("            generalised (pin3, age band, gender): min k = %d, %d unique" % (k_gen, uniq_gen))
groups = Counter((r["pin3"], r["age_band"], r["gender"]) for r in safe)
shared = [r for r in safe if groups[(r["pin3"], r["age_band"], r["gender"])] >= 5]
print("            suppress groups under 5 people: %d rows held back, min k now %d"
      % (len(safe) - len(shared), k_report(shared, ["pin3", "age_band", "gender"])[0]))

# 6) Why a plain hash is NOT anonymisation: anyone with a list of phone numbers can match it
plain = {hashlib.sha256(t["phone"].encode()).hexdigest() for t in tickets}
leaked_list = [t["phone"] for t in random.sample(tickets, 600)] + [phone() for _ in range(4400)]
hits = sum(1 for p in leaked_list if hashlib.sha256(p.encode()).hexdigest() in plain)
print("6 HASH TEST unsalted SHA-256 of phones: %d of 600 people re-identified from a 5,000-number list" % hits)
keyed = {tok(t["phone"]) for t in tickets}
print("            keyed token (attacker has no key): %d re-identified"
      % sum(1 for p in leaked_list if hashlib.sha256(p.encode()).hexdigest()[:12] in {k[4:] for k in keyed}))
