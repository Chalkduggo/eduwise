# Lab 1: watch a PySpark job run (lazy plan, action, stages, shuffle)
import time
from pyspark.sql import SparkSession, functions as F

spark = (SparkSession.builder
         .appName("lab1-daily-revenue")
         .master("local[4]")                            # 4 cores on your laptop = 4 task slots
         .config("spark.sql.shuffle.partitions", "8")   # default is 200; 8 suits a laptop
         .getOrCreate())
spark.sparkContext.setLogLevel("ERROR")

# 1. "Read" 5 million orders (generated, so no files are needed)
t = time.time()
orders = (spark.range(5_000_000)
          .withColumn("region", F.element_at(F.array(*[F.lit(r) for r in
                      ["North", "South", "East", "West", "Central", "NE", "Metro", "Online"]]),
                      (F.col("id") % 8 + 1).cast("int")))
          .withColumn("store_id", (F.col("id") % 400).cast("int"))
          .withColumn("amount", F.round(F.rand(7) * 2000 + 50, 2))
          .withColumn("status", F.when(F.rand(11) < 0.92, "paid").otherwise("refunded")))
print(f"define orders      : {time.time() - t:6.3f} s   <- nothing ran yet (lazy)")

# 2. Transformations: still nothing runs
t = time.time()
daily = (orders.filter(F.col("status") == "paid")
               .withColumn("net", F.col("amount") * 0.82)
               .groupBy("region")
               .agg(F.count("*").alias("orders"), F.round(F.sum("net"), 0).alias("net_revenue"))
               .orderBy(F.desc("net_revenue")))
print(f"define transforms  : {time.time() - t:6.3f} s   <- still nothing ran")

# 3. Action: now Spark plans, splits into stages and runs tasks
t = time.time()
rows = daily.collect()             # small result (8 rows), safe to collect
print(f"action collect()   : {time.time() - t:6.3f} s   <- the job ran now")
for r in rows:
    print(f"   {r['region']:<8} {r['orders']:>9,} orders   {r['net_revenue']:>14,.0f}")

# 4. How was the data split?
print("partitions of orders :", orders.select(F.spark_partition_id().alias("p")).distinct().count())
print("partitions after groupBy:", daily.select(F.spark_partition_id().alias("p")).distinct().count())
spark.stop()
