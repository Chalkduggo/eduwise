# Session 0 lab: why 20 parallel downloads get 429s, and what limiting concurrency fixes.
# Simplified model (E.G. numbers): the mailbox accepts 4 requests in flight; extras get
# 429 Too Many Requests with Retry-After: 30. Each successful round takes 1 second.
LIMIT, FILES, RETRY_AFTER = 4, 20, 30

def run(parallel):
    pending, seconds, rejected, rnd = FILES, 0, 0, 0
    while pending:
        rnd += 1
        sent = min(pending, parallel)
        ok = min(sent, LIMIT)
        rejected += sent - ok
        pending -= ok
        seconds += 1
        if sent > ok:                 # throttled: wait as Retry-After says
            seconds += RETRY_AFTER
    return rnd, rejected, seconds

for label, par in [("20 at once (retry everything)", 20), ("4 at a time (stay under limit)", 4)]:
    r, rej, s = run(par)
    print(f"{label:32} rounds={r}  429s={rej:2}  total={s} s")
