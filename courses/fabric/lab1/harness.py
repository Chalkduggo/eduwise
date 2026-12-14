import os, shutil, sys
from pyspark.sql import SparkSession
from delta import configure_spark_with_delta_pip
base = "/tmp/claude-0/flab/run"; shutil.rmtree(base, ignore_errors=True); os.makedirs(base)
b = (SparkSession.builder.master("local[2]").config("spark.sql.warehouse.dir", base + "/Tables")
     .config("spark.sql.extensions", "io.delta.sql.DeltaSparkSessionExtension")
     .config("spark.sql.catalog.spark_catalog", "org.apache.spark.sql.delta.catalog.DeltaCatalog")
     .config("spark.ui.enabled", "false"))
spark = configure_spark_with_delta_pip(b).getOrCreate(); spark.sparkContext.setLogLevel("ERROR")
g = {"spark": spark}
for c in sys.argv[1:]:
    print("=====", c)
    src = open(c).read().replace('"Files/', '"' + base + '/Files/').replace("f\"Files/", "f\"" + base + "/Files/")
    exec(src, g)
