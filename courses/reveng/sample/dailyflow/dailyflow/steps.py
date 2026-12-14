from .registry import step


@step(10)
def drop_cancelled(row, settings):
    if row["status"] == "cancelled":
        return None
    return row


@step(20)
def to_inr(row, settings):
    amount = float(row["amount"])
    if row["currency"] == "USD":
        amount = amount * settings.fx_usd_inr
    return {**row, "amount_inr": round(amount, 2)}


@step(30)
def drop_small(row, settings):
    if row["amount_inr"] < settings.min_amount:
        return None
    return row
