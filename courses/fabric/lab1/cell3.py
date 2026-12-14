# Cell 3 · gold: a star schema for Power BI, one day replaced at a time
stores = spark.createDataFrame([(118, "Park Street", "Kolkata", "East"), (131, "Koregaon Park", "Pune", "West")],
                               "store_id INT, store_name STRING, city STRING, region STRING")
stores.write.format("delta").mode("overwrite").saveAsTable("dim_store")
fact = spark.table("silver_sales").where(f"bill_date = '{run_date}'") \
    .select("bill_id", "bill_date", "store_id", "items", "total_inr")
(fact.write.format("delta").mode("overwrite")
    .option("replaceWhere", f"bill_date = '{run_date}'")
    .saveAsTable("fact_sales"))
dupes = spark.sql("SELECT count(*) - count(DISTINCT bill_id) FROM fact_sales").first()[0]
assert dupes == 0, f"{dupes} duplicate bills in fact_sales"
spark.sql("""SELECT s.store_name, count(*) AS bills, sum(f.total_inr) AS sales_inr
             FROM fact_sales f JOIN dim_store s ON s.store_id = f.store_id
             GROUP BY s.store_name ORDER BY s.store_name""").show()
