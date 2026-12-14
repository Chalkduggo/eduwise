# 5. SANITY TEST on the published number (added in step A5)
aov = run("SELECT sum(net_revenue_inr) / sum(orders) FROM gold.daily_city_revenue")[0][0]
assert 50 <= aov <= 5000, f"average order value {aov:.0f} INR looks wrong: check units at the source"
print("sanity test passed: average order value", round(aov), "INR")
