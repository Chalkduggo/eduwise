import csv, io, random, re
from collections import Counter, defaultdict

# Lab 1 for the FDE Explorer: a tiny, fake copy of the Northwind Freight pilot.
# Everything is generated here; no network, no files outside this folder.
random.seed(7)
CARRIERS = ["Rapid Haul Ltd", "BlueLine Logistics", "Coastal Freight Co", "Northstar Transport"]
LATE_RATE = {"Rapid Haul Ltd": 0.06, "BlueLine Logistics": 0.18, "Coastal Freight Co": 0.09, "Northstar Transport": 0.12}
# How each carrier is spelled in the planners' capacity spreadsheet (the messy source)
SHEET_SPELLING = {"Rapid Haul Ltd": "RAPID HAUL", "BlueLine Logistics": "Blue-Line Logistics Ltd.",
                  "Coastal Freight Co": "Coastal Freight", "Northstar Transport": "northstar transport"}

# 1. The TMS export: 400 shipments over 4 weeks at 2 depots
tms = io.StringIO()
w = csv.writer(tms); w.writerow(["shipment_id", "depot", "carrier", "late", "penalty"])
for i in range(400):
    c = random.choice(CARRIERS); late = random.random() < LATE_RATE[c]
    w.writerow([f"S{i+1:04d}", random.choice(["Leeds", "Bristol"]), c, int(late), 450 if late else 0])
rows = list(csv.DictReader(io.StringIO(tms.getvalue())))

# 2. The planners' spreadsheet: tomorrow's spare trucks per carrier
sheet = [{"carrier": SHEET_SPELLING[c], "spare_trucks": n} for c, n in zip(CARRIERS, [3, 9, 0, 4])]

def part_a():
    late = sum(int(r["late"]) for r in rows); cost = sum(int(r["penalty"]) for r in rows)
    print(f"A · baseline: {len(rows)} shipments, {late} late = {100*late/len(rows):.1f}%, penalties {cost:,} in 4 weeks")
    by = defaultdict(lambda: [0, 0])
    for r in rows: by[r["carrier"]][0] += 1; by[r["carrier"]][1] += int(r["late"])
    for c, (n, l) in sorted(by.items(), key=lambda kv: -kv[1][1] / kv[1][0]):
        print(f"    {c:<22} {n:>3} loads  {100*l/n:5.1f}% late")

def key(name):  # entity resolution: one normal form per carrier
    k = re.sub(r"[^a-z ]", " ", name.lower())
    k = re.sub(r"\b(ltd|co|inc|limited|logistics|transport|freight|haul)\b", " ", k)
    return re.sub(r"\s+", "", k)

def part_b():
    tms_names = {r["carrier"] for r in rows}
    naive = [s for s in sheet if s["carrier"] in tms_names]
    print(f"B · naive join on name: {len(naive)} of {len(sheet)} sheet rows match the TMS")
    lookup = {key(c): c for c in tms_names}
    for s in sheet:
        print(f"    {s['carrier']:<26} -> key {key(s['carrier']):<10} -> {lookup.get(key(s['carrier']), 'NO MATCH')}")
    matched = sum(1 for s in sheet if key(s["carrier"]) in lookup)
    print(f"  after normalising: {matched} of {len(sheet)} match")

def part_c():
    lookup = {key(c): c for c in CARRIERS}
    spare = {lookup[key(s["carrier"])]: s["spare_trucks"] for s in sheet}
    print("C · tomorrow's 5 loads, carrier suggestion (lowest late rate with a spare truck):")
    by = defaultdict(lambda: [0, 0])
    for r in rows: by[r["carrier"]][0] += 1; by[r["carrier"]][1] += int(r["late"])
    rank = sorted(CARRIERS, key=lambda c: by[c][1] / by[c][0])
    for i in range(5):
        pick = next((c for c in rank if spare[c] > 0), None)
        spare[pick] -= 1
        print(f"    L{i+1}: {pick}  (spare left {spare[pick]})")

part_a(); part_b(); part_c()
