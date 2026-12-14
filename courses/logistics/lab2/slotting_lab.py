"""Logistics Explorer · Lab 2 · Slotting, wave picking and labour in a small warehouse.
No installs needed. Run:  python slotting_lab.py
Walking distance is a simple model: the dock is at aisle 0, position 0; an aisle is 3 m
from the next one, a bin position is 1.2 m apart; you cross between aisles only at the front.
"""
import random, math

rnd = random.Random(7)
AISLES, POSITIONS = 6, 10                      # 60 bins
skus = [f"SKU{i:02d}" for i in range(1, 13)]   # 12 SKUs
weights = [30, 22, 15, 10, 7, 5, 3, 2, 2, 2, 1, 1]   # share of order lines (fast movers first)

def dist(a, b):
    (a1, p1), (a2, p2) = a, b
    if a1 == a2:
        return abs(p1 - p2) * 1.2
    return (p1 + p2) * 1.2 + abs(a1 - a2) * 3.0

DOCK = (0, 0)
bins = [(a, p) for a in range(1, AISLES + 1) for p in range(1, POSITIONS + 1)]

def random_slot():
    b = bins[:]; rnd2 = random.Random(3); rnd2.shuffle(b)
    return {s: b[i] for i, s in enumerate(skus)}

def abc_slot():
    b = sorted(bins, key=lambda x: dist(DOCK, x))      # nearest bins first
    return {s: b[i] for i, s in enumerate(skus)}       # fastest SKU gets the nearest bin

orders = []
for _ in range(200):
    n = rnd.choice([1, 1, 2, 2, 3, 4])
    orders.append(rnd.choices(skus, weights, k=n))

def tour(locs):
    locs = sorted(set(locs), key=lambda x: (x[0], x[1] if x[0] % 2 else -x[1]))
    d, cur = 0.0, DOCK
    for l in locs:
        d += dist(cur, l); cur = l
    return d + dist(cur, DOCK)

def single(slot):
    return sum(tour([slot[s] for s in o]) for o in orders)

def wave(slot, size):
    total = 0.0
    for i in range(0, len(orders), size):
        total += tour([slot[s] for o in orders[i:i + size] for s in o])
    return total

lines = sum(len(o) for o in orders)
print("-- 1 Orders and lines")
print(f"orders {len(orders)} · lines {lines} · avg {lines/len(orders):.2f} lines per order")

rs, ab = random_slot(), abc_slot()
print("\n-- 2 Slotting: walking distance, picking one order at a time")
d_r, d_a = single(rs), single(ab)
print(f"random slotting  {d_r:8.0f} m")
print(f"ABC slotting     {d_a:8.0f} m   ({(1-d_a/d_r)*100:.0f}% less walking)")

print("\n-- 3 Wave size with ABC slotting (orders per wave)")
for k in (1, 5, 10, 25, 50):
    d = wave(ab, k)
    print(f"wave of {k:2d} orders  {d:8.0f} m   {d/lines:5.1f} m per line")

print("\n-- 4 Labour planning")
units, rate_h, shift_h, util = 9600, 70, 8, 0.85
per = rate_h * shift_h * util
need = math.ceil(units / per)
print(f"9,600 units a day at 70 units/h, 8 h shift, 85% productive -> {per:.0f} units per picker -> {need} pickers")
print(f"with a 20% sale-day peak: {math.ceil(units*1.2/per)} pickers")

print("\n-- 5 Pick rate from distance")
walk_speed, pick_s = 1.1, 12      # m/s walking, seconds per pick
for k in (1, 10, 25):
    d = wave(ab, k)
    secs = d / walk_speed + lines * pick_s
    print(f"wave {k:2d}: {lines/(secs/3600):5.0f} lines per picker-hour")
