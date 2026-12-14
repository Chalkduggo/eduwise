# Cell 4 · prove it: reruns are safe, appends are not, and Delta keeps history
from delta.tables import DeltaTable
DeltaTable.forName(spark, "silver_sales").history().select("version", "operation").orderBy("version").show()
rows = spark.table("silver_sales").count()
print("silver rows after two runs:", rows, "· if the retry had appended:", rows * 2)
print("time travel, version 1 rows:", spark.read.option("versionAsOf", 1).table("silver_sales").count())
