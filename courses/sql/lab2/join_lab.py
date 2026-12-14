"""SQL Explorer · Lab 2 · Joins without surprises.
Builds four small ReelStream tables in memory (SQLite, ships with Python) and
runs every join type on them so you can see rows appear, vanish and multiply.
Run:  python join_lab.py
"""
import sqlite3

con = sqlite3.connect(":memory:")
cur = con.cursor()
cur.executescript("""
CREATE TABLE users (user_id INTEGER PRIMARY KEY, name TEXT, city TEXT, signup_date TEXT, referred_by INTEGER);
INSERT INTO users VALUES
 (11,'Anika','Kolkata','2026-10-03',NULL),
 (12,'Bimal','Howrah','2026-10-11',11),
 (13,'Chaitali','Kolkata','2026-10-19',11),
 (14,'Debu','Siliguri','2026-10-22',NULL),
 (15,'Esha','Kolkata','2026-10-28',NULL),
 (16,'Faruk','Durgapur','2026-11-02',12),
 (17,'Gita','Kolkata','2026-11-05',NULL);

CREATE TABLE subscriptions (sub_id INTEGER PRIMARY KEY, user_id INTEGER, plan TEXT, status TEXT);
INSERT INTO subscriptions VALUES
 (1,11,'Premium','active'),
 (2,12,'Mobile','active'),
 (3,13,'Mobile','active'),
 (4,13,'Sports add-on','active'),
 (5,15,'Mobile','active'),
 (6,99,'Premium','active'),
 (7,NULL,'Premium','unclaimed');

CREATE TABLE titles (title_id INTEGER PRIMARY KEY, title TEXT, genre TEXT, language TEXT);
INSERT INTO titles VALUES
 (1,'Byomkesh Returns','Thriller','Bengali'),
 (2,'Kolkata Nights','Thriller','Bengali'),
 (3,'Durga Pujo Diaries','Drama','Bengali'),
 (4,'Dilli Dreams','Drama','Hindi');

CREATE TABLE views (view_id INTEGER PRIMARY KEY, user_id INTEGER, title_id INTEGER, view_date TEXT, minutes INTEGER);
INSERT INTO views VALUES
 (101,11,1,'2026-11-09',52),
 (102,11,2,'2026-11-10',48),
 (103,12,1,'2026-11-11',95),
 (104,13,3,'2026-11-12',40),
 (105,14,3,'2026-11-12',35),
 (106,16,4,'2026-11-13',110),
 (107,16,1,'2026-11-14',30);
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

show("1 GRAIN: is each table one row per key?",
     """SELECT 'users' AS tbl, COUNT(*) AS rows_n, COUNT(DISTINCT user_id) AS keys_n FROM users
        UNION ALL SELECT 'subscriptions', COUNT(*), COUNT(DISTINCT user_id) FROM subscriptions
        UNION ALL SELECT 'views', COUNT(*), COUNT(DISTINCT user_id) FROM views""")
show("2 INNER JOIN users x subscriptions",
     "SELECT u.user_id, u.name, s.plan FROM users u JOIN subscriptions s ON s.user_id = u.user_id ORDER BY 1, 3")
show("3 LEFT JOIN: keep every user",
     "SELECT u.user_id, u.name, s.plan FROM users u LEFT JOIN subscriptions s ON s.user_id = u.user_id ORDER BY 1, 3")
show("4 LEFT JOIN + WHERE on the right table (it quietly becomes an inner join)",
     """SELECT u.user_id, u.name, s.plan FROM users u LEFT JOIN subscriptions s ON s.user_id = u.user_id
        WHERE s.status = 'active' ORDER BY 1, 3""")
show("5 Same condition moved into ON (keeps users with no subscription)",
     """SELECT u.user_id, u.name, s.plan FROM users u LEFT JOIN subscriptions s
        ON s.user_id = u.user_id AND s.status = 'active' ORDER BY 1, 3""")
show("6 FULL OUTER JOIN via UNION (SQLite has no FULL JOIN keyword in older versions)",
     """SELECT u.user_id AS uid, u.name, s.sub_id, s.plan FROM users u LEFT JOIN subscriptions s ON s.user_id = u.user_id
        UNION ALL
        SELECT NULL, NULL, s.sub_id, s.plan FROM subscriptions s LEFT JOIN users u ON s.user_id = u.user_id WHERE u.user_id IS NULL
        ORDER BY 1, 3""")
show("7 SEMI join: users who have an active subscription (EXISTS, one row per user)",
     """SELECT u.user_id, u.name FROM users u
        WHERE EXISTS (SELECT 1 FROM subscriptions s WHERE s.user_id = u.user_id AND s.status = 'active') ORDER BY 1""")
show("8 Same question with a join: user 13 appears twice",
     """SELECT u.user_id, u.name FROM users u JOIN subscriptions s ON s.user_id = u.user_id AND s.status = 'active' ORDER BY 1""")
show("9 ANTI join: users with no subscription (NOT EXISTS)",
     """SELECT u.user_id, u.name FROM users u
        WHERE NOT EXISTS (SELECT 1 FROM subscriptions s WHERE s.user_id = u.user_id) ORDER BY 1""")
show("10 NOT IN with a NULL in the list: returns nothing",
     """SELECT u.user_id, u.name FROM users u
        WHERE u.user_id NOT IN (SELECT user_id FROM subscriptions) ORDER BY 1""")
show("11 Fan-out: Bengali minutes after joining subscriptions then views (WRONG)",
     """SELECT SUM(v.minutes) AS bengali_minutes FROM users u
        LEFT JOIN subscriptions s ON s.user_id = u.user_id
        LEFT JOIN views v ON v.user_id = u.user_id
        JOIN titles t ON t.title_id = v.title_id AND t.language = 'Bengali'""")
show("12 Reconcile: the same sum straight from views",
     """SELECT SUM(v.minutes) AS bengali_minutes FROM views v JOIN titles t ON t.title_id = v.title_id AND t.language = 'Bengali'""")
show("13 Fix: aggregate views to one row per user first, then join",
     """WITH w AS (SELECT v.user_id, SUM(v.minutes) AS minutes FROM views v
                 JOIN titles t ON t.title_id = v.title_id AND t.language = 'Bengali' GROUP BY v.user_id)
        SELECT u.user_id, u.name, COALESCE(w.minutes, 0) AS bengali_min
        FROM users u LEFT JOIN w ON w.user_id = u.user_id ORDER BY 1""")
show("14 Self-join: who referred whom",
     """SELECT u.name AS new_user, r.name AS referred_by FROM users u JOIN users r ON u.referred_by = r.user_id ORDER BY 1""")
