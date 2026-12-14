# daily_sales.py - total yesterday's sales with GST
rate = 0.18
prices = [120.0, 80.5, 99.5]
total = sum(prices)
with_tax = round(total * (1 + rate), 2)
report = list(prices)          # a copy for the export
report.append(with_tax)
print(f"Total with GST: {with_tax}")
print(f"Items sold: {len(prices)}")
