import sys, time, queue, threading
from concurrent.futures import ThreadPoolExecutor

RENDER = 2.0      # seconds to render one PDF (stands in for 40 s)
TIMEOUT = 1.5     # gateway timeout (stands in for 30 s)
EXPORTS, DASH = 8, 20
CRASH = "crash" in sys.argv

def p50(xs): return sorted(xs)[len(xs) // 2]

def sync_run():
    pool, t0 = ThreadPoolExecutor(4), time.perf_counter()   # 4 API threads
    def export(): time.sleep(RENDER); return time.perf_counter() - t0
    def dash(): time.sleep(0.05); return time.perf_counter() - t0
    ex = [pool.submit(export) for _ in range(EXPORTS)]
    db = [pool.submit(dash) for _ in range(DASH)]
    ex_t = [f.result() for f in ex]; db_t = [f.result() for f in db]
    pool.shutdown()
    late = sum(t > TIMEOUT for t in ex_t)
    print(f"SYNC   exports timed out: {late} of {EXPORTS} · dashboard p50 {p50(db_t):.2f} s")

def async_run():
    jobs, done, tries = queue.Queue(), set(), {}
    pool, t0 = ThreadPoolExecutor(4), time.perf_counter()
    def export(i): jobs.put(i); return time.perf_counter() - t0   # 202 Accepted
    def dash(): time.sleep(0.05); return time.perf_counter() - t0
    def worker():
        while True:
            i = jobs.get()
            if i is None: break
            tries[i] = tries.get(i, 0) + 1
            if i in done:
                print(f"  export {i} redelivered, PDF already stored -> skipped (idempotent)")
                continue
            time.sleep(RENDER); done.add(i)            # render + upload PDF
            if CRASH and i == 3 and tries[i] == 1:
                print("  worker crashed after upload, before ack -> message goes back to the queue")
                jobs.put(i)
    ws = [threading.Thread(target=worker) for _ in range(2)]   # 2 render workers
    for w in ws: w.start()
    ex = [pool.submit(export, i) for i in range(EXPORTS)]
    db = [pool.submit(dash) for _ in range(DASH)]
    ex_t = [f.result() for f in ex]; db_t = [f.result() for f in db]
    while len(done) < EXPORTS: time.sleep(0.05)
    for w in ws: jobs.put(None)
    for w in ws: w.join()
    pool.shutdown()
    print(f"ASYNC  202 returned in max {max(ex_t)*1000:.0f} ms · dashboard p50 {p50(db_t):.2f} s"
          f" · all {len(done)} PDFs ready after {time.perf_counter() - t0:.1f} s"
          f" · tries for export 3: {tries[3]}")

sync_run()
async_run()
