# Cell 1 · land bronze: one day of bills, as a source system would send them
from pyspark.sql import Row
run_date = "2026-11-18"
bills = [
    Row(bill_id="B-77017", store_id=118, till_id=1, bill_ts_utc="2026-11-18T12:20:11Z", items=4, total_inr="642.00"),
    Row(bill_id="B-77018", store_id=118, till_id=2, bill_ts_utc="2026-11-18T12:31:40Z", items=2, total_inr="310.50"),
    Row(bill_id="B-77019", store_id=118, till_id=3, bill_ts_utc="2026-11-18T12:35:04Z", items=9, total_inr="1284.00"),
    Row(bill_id="B-77019", store_id=118, till_id=3, bill_ts_utc="2026-11-18T12:35:04Z", items=9, total_inr="1284.00"),
    Row(bill_id="B-77020", store_id=118, till_id=99, bill_ts_utc="2026-11-18T12:40:00Z", items=1, total_inr="10.00"),
    Row(bill_id="S-20441", store_id=131, till_id=1, bill_ts_utc="2026-11-18T19:10:00Z", items=6, total_inr="905.00"),
]
spark.createDataFrame(bills).write.mode("overwrite").parquet(f"Files/bronze/sales/dt={run_date}")
print("bronze rows:", spark.read.parquet(f"Files/bronze/sales/dt={run_date}").count())
