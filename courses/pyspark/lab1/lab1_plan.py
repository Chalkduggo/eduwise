# Lab 1b: read the plan, then break things on purpose
import time
from pyspark.sql import SparkSession, functions as F

spark = (SparkSession.builder.appName("lab1-plan").master("local[4]")
         .config("spark.sql.shuffle.partitions", "8").getOrCreate())
spark.sparkContext.setLogLevel("ERROR")

orders = (spark.range(5_000_000)
          .withColumn("region", (F.col("id") % 8).cast("int"))
          .withColumn("amount", F.round(F.rand(7) * 2000 + 50, 2))
          .withColumn("status", F.when(F.rand(11) < 0.92, "paid").otherwise("refunded")))
daily = (orders.filter(F.col("status") == "paid")
               .groupBy("region").agg(F.sum("amount").alias("revenue")))

# A. The plan Spark will run (read it bottom to top)
daily.explain()

# B. Every action is a new job: Spark does not remember results unless you cache
sc = spark.sparkContext
daily.count()                                   # warm-up run (the JVM gets faster after the first job)
before = len(sc.statusTracker().getJobIdsForGroup(None))
t = time.time(); daily.count(); daily.count(); daily.count(); a = (time.time() - t) / 3
after = len(sc.statusTracker().getJobIdsForGroup(None))
print(f"3 x count(): {after - before} new jobs, {a:5.2f} s each   <- no cache: all recomputed")

# C. Cache it, fill the cache with one action, then reuse
daily.cache(); daily.count()
t = time.time(); daily.count(); c = time.time() - t
print(f"count after cache {c:5.2f} s   <- read from memory")
daily.unpersist()

# D. Pull to the driver: aggregated result vs raw rows
t = time.time(); small = daily.toPandas(); d = time.time() - t
print(f"toPandas(daily)  : {len(small):>9,} rows  {d:6.2f} s")
t = time.time(); big = orders.toPandas(); e = time.time() - t
print(f"toPandas(orders) : {len(big):>9,} rows  {e:6.2f} s  {big.memory_usage(deep=True).sum()/1e6:,.0f} MB in the driver")
spark.stop()
