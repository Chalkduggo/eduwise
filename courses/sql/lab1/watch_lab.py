"""SQL Explorer · Lab 1 · How a query really runs.
Builds a tiny OTT watch database in memory (SQLite, ships with Python),
then runs the Module 1 query one clause at a time so you can see every
intermediate table. Run:  python watch_lab.py
"""
import sqlite3

con = sqlite3.connect(":memory:")
cur = con.cursor()
cur.executescript("""
CREATE TABLE titles (title_id INTEGER PRIMARY KEY, title TEXT, genre TEXT, language TEXT);
INSERT INTO titles VALUES
 (1,'Byomkesh Returns','Thriller','Bengali'),
 (2,'Kolkata Nights','Thriller','Bengali'),
 (3,'Durga Pujo Diaries','Drama','Bengali'),
 (4,'Shonar Kella Redux','Family','Bengali'),
 (5,'Mumbai Heist','Thriller','Hindi'),
 (6,'Hasir Golpo','Comedy','Bengali');

CREATE TABLE views (view_id INTEGER PRIMARY KEY, user_id INTEGER, title_id INTEGER,
                    view_date TEXT, minutes INTEGER, device TEXT);
INSERT INTO views VALUES
 (101,11,1,'2026-11-09',52,'TV'),
 (102,12,1,'2026-11-10',48,'Mobile'),
 (103,11,2,'2026-11-11',95,'TV'),
 (104,13,3,'2026-11-11',40,'Mobile'),
 (105,14,3,'2026-11-12',35,'Web'),
 (106,15,4,'2026-11-13',110,'TV'),
 (107,12,5,'2026-11-13',60,'Mobile'),
 (108,16,6,'2026-11-14',22,'Mobile'),
 (109,13,3,'2026-11-14',45,'TV'),
 (110,17,2,'2026-11-15',30,'Mobile'),
 (111,11,1,'2026-11-16',50,'TV'),
 (112,18,7,'2026-11-12',41,'Web');
""")

def show(title, sql):
    print("\n-- " + title)
    print(sql.strip())
    rows = cur.execute(sql).fetchall()
    cols = [d[0] for d in cur.description]
    print(" | ".join(cols))
    for r in rows:
        print(" | ".join(str(x) for x in r))
    print(f"({len(rows)} rows)")

show("1 FROM views", "SELECT COUNT(*) AS rows_in_views FROM views")
show("2 FROM views JOIN titles (inner join drops view 112: title 7 is not in titles)",
     "SELECT v.view_id, v.user_id, t.genre, t.language, v.view_date, v.minutes FROM views v JOIN titles t ON v.title_id = t.title_id")
show("3 + WHERE week 46 and Bengali",
     """SELECT v.view_id, v.user_id, t.genre, v.minutes FROM views v JOIN titles t ON v.title_id = t.title_id
        WHERE v.view_date BETWEEN '2026-11-09' AND '2026-11-15' AND t.language = 'Bengali'""")
show("4 + GROUP BY genre (one row per genre)",
     """SELECT t.genre, COUNT(*) AS views_n, COUNT(DISTINCT v.user_id) AS viewers, SUM(v.minutes) AS minutes
        FROM views v JOIN titles t ON v.title_id = t.title_id
        WHERE v.view_date BETWEEN '2026-11-09' AND '2026-11-15' AND t.language = 'Bengali'
        GROUP BY t.genre""")
FULL = """
SELECT t.genre,
       COUNT(DISTINCT v.user_id)          AS viewers,
       ROUND(SUM(v.minutes) / 60.0, 1)    AS watch_hours,
       RANK() OVER (ORDER BY SUM(v.minutes) DESC) AS rnk
FROM views v
JOIN titles t ON v.title_id = t.title_id
WHERE v.view_date BETWEEN '2026-11-09' AND '2026-11-15'
  AND t.language = 'Bengali'
GROUP BY t.genre
HAVING COUNT(DISTINCT v.user_id) >= 2
ORDER BY watch_hours DESC
LIMIT 3"""
show("5 The full Module 1 query", FULL)

print("\n==== Now break it (the What-breaks replays) ====")
try:
    show("A WHERE uses a SELECT alias", """SELECT t.genre, v.minutes / 60.0 AS hrs FROM views v JOIN titles t ON v.title_id = t.title_id WHERE hrs > 1""")
except Exception as e:
    print("Failed:", e)
print("Note: SQLite (and Snowflake) accept an alias in WHERE. PostgreSQL, MySQL, SQL Server")
print("and the Fabric Warehouse (T-SQL) reject it, because WHERE runs before SELECT. Do not rely on it.")
cur.executescript("CREATE TABLE ratings (title_id INTEGER, stars INTEGER); INSERT INTO ratings VALUES (1,4),(1,5),(2,3),(3,4),(3,5),(3,2);")
show("B Fan-out: join a second many-table before summing",
     """SELECT t.genre, SUM(v.minutes) AS minutes FROM views v JOIN titles t ON v.title_id = t.title_id
        JOIN ratings r ON r.title_id = t.title_id
        WHERE v.view_date BETWEEN '2026-11-09' AND '2026-11-15' AND t.language = 'Bengali' GROUP BY t.genre""")
show("C LEFT JOIN quietly turned INNER by a WHERE on the right table",
     """SELECT COUNT(*) AS rows_kept FROM views v LEFT JOIN titles t ON v.title_id = t.title_id WHERE t.language = 'Bengali'""")
show("C fixed: filter inside ON keeps every view",
     """SELECT COUNT(*) AS rows_kept FROM views v LEFT JOIN titles t ON v.title_id = t.title_id AND t.language = 'Bengali'""")
cur.executescript("CREATE TABLE blocked (user_id INTEGER); INSERT INTO blocked VALUES (16),(NULL);")
show("D NOT IN with a NULL in the list returns nothing",
     "SELECT COUNT(DISTINCT user_id) AS users FROM views WHERE user_id NOT IN (SELECT user_id FROM blocked)")
show("D fixed with NOT EXISTS",
     "SELECT COUNT(DISTINCT user_id) AS users FROM views v WHERE NOT EXISTS (SELECT 1 FROM blocked b WHERE b.user_id = v.user_id)")
