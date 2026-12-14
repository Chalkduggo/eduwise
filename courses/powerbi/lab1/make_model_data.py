"""Power BI Explorer · Lab 1 · Make the Content Pulse sample data.
Writes four CSV files (a small star schema) into ./content_pulse_data/ and
prints the numbers your Power BI report should show, so you can check your
model. Standard library only. Run:  python make_model_data.py
"""
import csv, os, random, datetime as dt

random.seed(46)
OUT = "content_pulse_data"
os.makedirs(OUT, exist_ok=True)

genres = ["Thriller", "Drama", "Comedy", "Family", "Romance", "Documentary"]
languages = ["Bengali", "Hindi", "Tamil", "English"]
devices = [(1, "TV"), (2, "Mobile"), (3, "Web"), (4, "Tablet")]

titles = []
for tid in range(1, 241):
    titles.append((tid, f"Title {tid:03d}", random.choice(genres), random.choice(languages), random.choice([24, 30, 47, 52, 110, 125])))

start = dt.date(2026, 10, 1)
dates = []
for i in range(92):  # 1 Oct to 31 Dec 2026
    d = start + dt.timedelta(days=i)
    iso = d.isocalendar()
    dates.append((int(d.strftime("%Y%m%d")), d.isoformat(), f"{iso[0]}-W{iso[1]:02d}", d.strftime("%b %Y")))

views = []
vid = 1
for d in dates[:61]:  # data loaded up to 30 Nov
    for _ in range(random.randint(900, 1300)):
        t = random.choice(titles)
        dev = random.choices(devices, weights=[45, 35, 12, 8])[0]
        mins = max(1, min(int(random.expovariate(1 / (t[4] * 0.55))), t[4] * 3))
        views.append((vid, random.randint(1, 9000), t[0], d[0], dev[0], mins))
        vid += 1

def write(name, header, rows):
    with open(os.path.join(OUT, name), "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh); w.writerow(header); w.writerows(rows)

write("Title.csv", ["TitleId", "Title", "Genre", "Language", "Runtime"], titles)
write("Date.csv", ["DateKey", "Date", "Week", "Month"], dates)
write("Device.csv", ["DeviceKey", "Device"], devices)
write("Views.csv", ["ViewId", "UserId", "TitleId", "DateKey", "DeviceKey", "Minutes"], views)

tmap = {t[0]: t for t in titles}
wk = {d[0]: d[2] for d in dates}
def hours(filter_fn):
    return round(sum(v[5] for v in views if filter_fn(v)) / 60, 1)

b46_thr = hours(lambda v: wk[v[3]] == "2026-W46" and tmap[v[2]][3] == "Bengali" and tmap[v[2]][2] == "Thriller")
b46_all = hours(lambda v: wk[v[3]] == "2026-W46" and tmap[v[2]][3] == "Bengali")
w46_all = hours(lambda v: wk[v[3]] == "2026-W46")
b_thr_all = hours(lambda v: tmap[v[2]][3] == "Bengali" and tmap[v[2]][2] == "Thriller")
print(f"Wrote {len(views):,} views, {len(titles)} titles, {len(dates)} dates to ./{OUT}/")
print("\nYour report should show (Week 2026-W46, Language Bengali):")
print(f"  Watch Hours, Thriller selected      : {b46_thr:,}")
print(f"  Watch Hours, all Bengali genres     : {b46_all:,}")
print(f"  Genre Share for Thriller            : {b46_thr / b46_all:.1%}")
print("\nBroken-model numbers to recognise:")
print(f"  Title relationship missing (week 46, everything) : {w46_all:,}  and Genre Share 100.0%")
print(f"  Hours as a Title calculated column (all dates)   : {b_thr_all:,}  whatever week you pick")
