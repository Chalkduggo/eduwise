import csv, json
orders = [
    ["order_id", "customer_id", "city", "placed_at", "amount_inr", "status"],
    [88211, "c101", "Pune", "2026-11-18 12:05:00", 410, "delivered"],
    [88212, "c102", "Pune", "2026-11-18 12:40:00", 980, "delivered"],
    [88213, "c103", "Kolkata", "2026-11-18 19:42:00", 642, "delivered"],
    [88213, "c103", "Kolkata", "2026-11-18 19:42:00", 642, "delivered"],
    [88214, "c104", "Kolkata", "2026-11-18 20:10:00", 1250, "cancelled"],
    [88215, "c105", "Pune", "2026-11-18 21:00:00", 300, "delivered"],
]
with open("orders.csv", "w", newline="") as f:
    csv.writer(f).writerows(orders)
payments = [
    {"payment_id": "pay_01", "order_id": 88211, "captured_inr": 410, "refunded_inr": 0},
    {"payment_id": "pay_02", "order_id": 88212, "captured_inr": 980, "refunded_inr": 200},
    {"payment_id": "pay_03", "order_id": 88213, "captured_inr": 642, "refunded_inr": 0},
    {"payment_id": "pay_05", "order_id": 88215, "captured_inr": 300, "refunded_inr": 0},
]
with open("payments.json", "w") as f:
    json.dump(payments, f, indent=1)
print("wrote orders.csv (7 lines) and payments.json (4 payments)")
