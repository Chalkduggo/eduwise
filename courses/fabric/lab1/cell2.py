# Cell 2 · silver: clean, de-duplicate and MERGE on bill_id (safe to rerun)
from pyspark.sql import functions as F
from delta.tables import DeltaTable
spark.sql("""CREATE TABLE IF NOT EXISTS silver_sales (
  bill_id STRING, store_id INT, till_id INT, bill_ts_utc TIMESTAMP,
  bill_date DATE, items INT, total_inr DECIMAL(12,2)) USING DELTA""")
raw = spark.read.parquet(f"Files/bronze/sales/dt={run_date}")
clean = (raw.filter(F.col("till_id") != 99)                       # 99 = training till
    .dropDuplicates(["bill_id"])
    .withColumn("bill_ts_utc", F.to_timestamp("bill_ts_utc"))
    .withColumn("bill_date", F.to_date(F.from_utc_timestamp("bill_ts_utc", "Asia/Kolkata")))
    .select("bill_id", F.col("store_id").cast("int").alias("store_id"), F.col("till_id").cast("int").alias("till_id"),
            "bill_ts_utc", "bill_date", F.col("items").cast("int").alias("items"),
            F.col("total_inr").cast("decimal(12,2)").alias("total_inr")))
(DeltaTable.forName(spark, "silver_sales").alias("t")
    .merge(clean.alias("s"), "t.bill_id = s.bill_id")
    .whenMatchedUpdateAll().whenNotMatchedInsertAll().execute())
print("silver rows:", spark.table("silver_sales").count())
