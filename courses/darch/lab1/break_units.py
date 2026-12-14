import json
p = json.load(open("payments.json"))
for r in p:
    r["captured_inr"] *= 100    # the provider now sends paise, same field name
    r["refunded_inr"] *= 100
json.dump(p, open("payments.json", "w"), indent=1)
print("payments.json now in paise, field names unchanged")
