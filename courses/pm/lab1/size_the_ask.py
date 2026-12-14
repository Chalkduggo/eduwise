# Lesson 1.1 lab: size the "Slack alert on ETL failure" ask from 30 days of run logs.
# Each failure: (job, failed_at_hour, fixed_after_hours, first_noticed_by)
# first_noticed_by: "alert" = the data team saw it first, "viewer" = a dashboard reader saw stale numbers first
failures = [
    ("revenue_daily", 6, 26, "viewer"), ("subs_hourly", 2, 3, "alert"),
    ("revenue_daily", 5, 31, "viewer"), ("ads_rev", 7, 19, "viewer"),
    ("subs_hourly", 14, 2, "alert"),   ("content_views_hourly", 4, 22, "viewer"),
    ("revenue_daily", 6, 40, "viewer"), ("ads_rev", 3, 4, "alert"),
    ("content_views_hourly", 5, 19, "viewer"),   ("subs_hourly", 9, 1, "alert"),
    ("revenue_daily", 6, 19, "viewer"), ("content_views_hourly", 5, 25, "viewer"),
    ("ads_rev", 8, 6, "alert"),        ("revenue_daily", 6, 16, "viewer"),
]
n = len(failures)
viewer_first = [f for f in failures if f[3] == "viewer"]
fix = sorted(f[2] for f in failures)
median = (fix[n // 2 - 1] + fix[n // 2]) / 2 if n % 2 == 0 else fix[n // 2]
print(f"Failures in 30 days:          {n}")
print(f"Seen stale by a viewer first: {len(viewer_first)} of {n} ({100*len(viewer_first)/n:.0f}%)")
print(f"Median hours to fix:          {median:g} h")
by_job = {}
for f in viewer_first:
    by_job[f[0]] = by_job.get(f[0], 0) + 1
print("Viewer-first failures by job:", dict(sorted(by_job.items(), key=lambda kv: -kv[1])))
alert_fix = [f[2] for f in failures if f[3] == "alert"]
print(f"Avg fix when the team saw it first: {sum(alert_fix)/len(alert_fix):.1f} h")
print(f"Avg fix when a viewer saw it first: {sum(f[2] for f in viewer_first)/len(viewer_first):.1f} h")
