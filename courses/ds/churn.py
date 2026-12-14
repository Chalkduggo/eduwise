# Same 12 customers, three teams, three definitions of "churned"
# (days since last order, days since last app login, cancelled this month?)
customers = {
    "C01": (3, 1, False),  "C02": (45, 2, False), "C03": (12, 70, False),
    "C04": (90, 95, True), "C05": (35, 40, False), "C06": (5, 3, False),
    "C07": (61, 64, False), "C08": (20, 8, True), "C09": (33, 31, False),
    "C10": (8, 6, False),  "C11": (100, 2, False), "C12": (2, 1, False),
}
rules = {
    "Marketing: no order in 30 days":  lambda o, l, c: o > 30,
    "Finance:   cancelled this month": lambda o, l, c: c,
    "Product:   no login in 60 days":  lambda o, l, c: l > 60,
}
for name, rule in rules.items():
    churned = [cid for cid, v in customers.items() if rule(*v)]
    print(f"{name:34} {len(churned):2} of 12 = {100*len(churned)/12:4.1f}%  {churned}")

# The agreed company definition, written down once with an owner
AGREED = "cancelled this month, or no order in 60 days"
agreed = [cid for cid, (o, l, c) in customers.items() if c or o > 60]
print(f"\nAgreed ({AGREED}): {len(agreed)} of 12 = {100*len(agreed)/12:.1f}%  {agreed}")
