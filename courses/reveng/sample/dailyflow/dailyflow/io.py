import csv
import sqlite3
from pathlib import Path


def read_orders(path):
    """Yield one order at a time as a dict of strings."""
    with open(path, newline="", encoding="utf-8") as fh:
        for row in csv.DictReader(fh):
            yield row


def write_summary(db_path, run_date, summary):
    Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(db_path)
    with con:  # one transaction: delete the day, then insert it again
        con.execute("CREATE TABLE IF NOT EXISTS city_daily ("
                    "run_date TEXT, city TEXT, orders INTEGER, amount_inr REAL, "
                    "PRIMARY KEY (run_date, city))")
        con.execute("DELETE FROM city_daily WHERE run_date = ?", (run_date,))
        con.executemany("INSERT INTO city_daily VALUES (?, ?, ?, ?)",
                        [(run_date, c, t["orders"], t["amount_inr"]) for c, t in summary.items()])
    con.close()
