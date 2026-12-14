"""Logistics Explorer · Lab 3 · Forecast, error, safety stock, reorder point, EOQ and ABC.
No installs needed. Run:  python forecast_lab.py
"""
import math, random, statistics as st

demand = [62, 58, 71, 66, 80, 74, 69, 88, 95, 83, 91, 102]   # weekly units of STK-4K-01, last 12 weeks
print("-- 1 History")
print("weeks 1-12:", demand, "· average", round(st.mean(demand), 1))

def mape(actual, fc):
    pairs = [(a, f) for a, f in zip(actual, fc) if f is not None]
    return sum(abs(a - f) / a for a, f in pairs) / len(pairs) * 100

def bias(actual, fc):
    pairs = [(a, f) for a, f in zip(actual, fc) if f is not None]
    return sum(f - a for a, f in pairs) / len(pairs)

naive = [None] + demand[:-1]
ma3 = [None] * 3 + [sum(demand[i - 3:i]) / 3 for i in range(3, len(demand))]
alpha, s, ses = 0.4, demand[0], [None]
for a in demand[1:]:
    ses.append(s); s = alpha * a + (1 - alpha) * s
final_ses = s

print("\n-- 2 Forecast error (one step ahead)")
for name, fc in (("naive (last week)", naive), ("3-week moving average", ma3), ("exp. smoothing a=0.4", ses)):
    sub = fc[3:]
    print(f"{name:24s} MAPE {mape(demand[3:], sub):5.1f}%   bias {bias(demand[3:], sub):+6.1f} units/week")
print(f"next-week forecast: naive {demand[-1]} · MA3 {sum(demand[-3:])/3:.0f} · SES {final_ses:.0f}")

errs = [a - f for a, f in zip(demand[3:], ses[3:])]
sd = st.stdev(errs)
print("\n-- 3 Safety stock and reorder point (lead time 2 weeks, 95% service)")
L, z = 2, 1.65
ss = z * sd * math.sqrt(L)
rop = final_ses * L + ss
print(f"forecast error std dev {sd:.1f}/week -> safety stock {ss:.0f} units")
print(f"reorder point = {final_ses:.0f} x {L} + {ss:.0f} = {rop:.0f} units")

print("\n-- 4 EOQ")
D = 4400; S = 1800; H = 0.2 * 1900
q = math.sqrt(2 * D * S / H)
print(f"annual demand {D} · order cost Rs {S} · holding Rs {H:.0f}/unit/yr -> EOQ {q:.0f} units, {D/q:.1f} orders a year")
cost = lambda x: D / x * S + x / 2 * H
print(f"yearly cost at EOQ Rs {cost(q):,.0f} · at 100 units Rs {cost(100):,.0f} · at 1,000 units Rs {cost(1000):,.0f}")

print("\n-- 5 Does safety stock matter? 52-week simulation, 2-week lead time")
def simulate(ss_units, seed=11, weeks=52):
    r = random.Random(seed); stock = 220; pipe = []; short = 0; tot = 0; Q = 300
    base = 85
    for w in range(weeks):
        pipe = [(t - 1, u) for t, u in pipe]
        stock += sum(u for t, u in pipe if t <= 0); pipe = [(t, u) for t, u in pipe if t > 0]
        d = max(0, round(r.gauss(base, 30))); tot += d
        sold = min(stock, d); short += d - sold; stock -= sold
        position = stock + sum(u for _, u in pipe)
        if position <= base * 2 + ss_units:
            pipe.append((2, Q))
    return 1 - short / tot, short
for label, x in (("no safety stock", 0), ("safety stock 40", 40), ("safety stock 83", 63)):
    fr, sh = simulate(x)
    print(f"{label:18s} fill rate {fr*100:5.1f}% · units short {sh}")

print("\n-- 6 ABC-XYZ")
skus = [("STK-4K-01", 4200, 11), ("CAB-HDMI", 900, 30), ("REM-BT", 1500, 9), ("MNT-WALL", 600, 55), ("ADP-USBC", 700, 70),
        ("CLN-KIT", 300, 40), ("STK-LITE", 2600, 14), ("BAT-AAA", 150, 90)]   # (name, units/yr, demand variability cv%)
price = {"STK-4K-01": 3499, "CAB-HDMI": 399, "REM-BT": 899, "MNT-WALL": 499, "ADP-USBC": 599, "CLN-KIT": 249, "STK-LITE": 2499, "BAT-AAA": 99}
rev = sorted(((n, u * price[n], cv) for n, u, cv in skus), key=lambda x: -x[1]); total = sum(r for _, r, _ in rev); cum = 0
for n, r, cv in rev:
    cum += r
    abc = "A" if cum / total <= 0.8 else "B" if cum / total <= 0.95 else "C"
    xyz = "X" if cv < 20 else "Y" if cv < 50 else "Z"
    print(f"{n:10s} revenue Rs {r:>10,} · cumulative {cum/total*100:5.1f}% · {abc}{xyz}")
