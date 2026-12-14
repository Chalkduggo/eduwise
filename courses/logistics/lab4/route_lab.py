"""Logistics Explorer · Lab 4 · One route, three heuristics, and freight cost per kg.
No installs needed. Run:  python route_lab.py
Stops are on a flat km grid around the Salt Lake delivery station (0, 0).
"""
import math, itertools

depot = (0, 0)
stops = {"A": (-2, 4), "B": (-4, -1), "C": (-3, 2), "D": (8, 2), "E": (6, 7), "F": (0, -4),
         "G": (9, -5), "H": (6, 1), "I": (-6, 6), "J": (8, -1)}
pts = {"S": depot, **stops}

def d(a, b):
    return math.dist(pts[a], pts[b])

def length(route):
    r = ["S"] + route + ["S"]
    return sum(d(r[i], r[i + 1]) for i in range(len(r) - 1))

print("-- 1 The problem")
print(f"{len(stops)} stops · possible orders = {math.factorial(len(stops)):,}")
listed = list(stops)
print(f"as listed (A to J):        {length(listed):5.1f} km")

def nearest():
    left, cur, route = set(stops), "S", []
    while left:
        nxt = min(left, key=lambda s: d(cur, s)); route.append(nxt); left.remove(nxt); cur = nxt
    return route

nn = nearest()
print("\n-- 2 Nearest neighbour")
print("route:", " ".join(nn), f"· {length(nn):.1f} km")

def two_opt(route):
    best, improved = route[:], True
    while improved:
        improved = False
        for i in range(len(best) - 1):
            for j in range(i + 1, len(best)):
                cand = best[:i] + best[i:j + 1][::-1] + best[j + 1:]
                if length(cand) < length(best) - 1e-9:
                    best, improved = cand, True
    return best

opt = two_opt(nn)
print("\n-- 3 After 2-opt (reverse any stretch that shortens the route)")
print("route:", " ".join(opt), f"· {length(opt):.1f} km")

print("\n-- 4 Best possible: try all 3.6 million orders (only possible because there are 10 stops)")
best = min(itertools.permutations(stops), key=lambda p: length(list(p)))
print("brute force:", " ".join(best), f"· {length(list(best)):.1f} km")
print(f"nearest neighbour is {100*(length(nn)/length(list(best))-1):.1f}% above best · 2-opt is {100*(length(opt)/length(list(best))-1):.1f}% above best")

print("\n-- 5 Two riders: split by angle (sweep), then route each")
ang = sorted(stops, key=lambda s: math.atan2(stops[s][1], stops[s][0]))
r1, r2 = ang[:5], ang[5:]
t1, t2 = two_opt(r1), two_opt(r2)
print("rider 1:", " ".join(t1), f"{length(t1):.1f} km · rider 2:", " ".join(t2), f"{length(t2):.1f} km")
print(f"total {length(t1)+length(t2):.1f} km vs one rider {length(opt):.1f} km · longest shift {max(length(t1), length(t2)):.1f} km")

print("\n-- 6 Freight cost per kg (E.G. rates, Kolkata to Delhi)")
def courier(kg): return max(kg, 0.5) * 38
def ptl(kg): return 250 + max(kg, 50) * 9
def ftl(kg): return 42000
print("   kg    courier     PTL        FTL      cheapest")
for kg in (5, 20, 100, 500, 2000, 7000):
    c = {"courier": courier(kg) / kg, "PTL": ptl(kg) / kg, "FTL": ftl(kg) / kg}
    print(f"{kg:5d}  Rs {c['courier']:6.1f}  Rs {c['PTL']:6.1f}  Rs {c['FTL']:7.1f}   {min(c, key=c.get)}")
