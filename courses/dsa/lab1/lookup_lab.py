import random, time
from bisect import bisect_left

random.seed(7)
N, M = 200_000, 50_000                      # orders, blocked ids
blocklist = random.sample(range(1, 2_000_000), M)
orders = [random.randint(1, 2_000_000) for _ in range(N)]

def flag_list(orders, blocklist):           # A: O(n*m)
    return [c for c in orders if c in blocklist]

def flag_bisect(orders, blocklist):         # B: O(m log m + n log m)
    arr = sorted(blocklist)
    out = []
    for c in orders:
        i = bisect_left(arr, c)
        if i < len(arr) and arr[i] == c:
            out.append(c)
    return out

def flag_set(orders, blocklist):            # C: O(n + m)
    s = set(blocklist)
    return [c for c in orders if c in s]

def timed(fn, *args):
    t = time.perf_counter()
    result = fn(*args)
    return result, (time.perf_counter() - t) * 1000

sample = orders[:1000]
a, ta = timed(flag_list, sample, blocklist)
b, tb = timed(flag_bisect, orders, blocklist)
c, tc = timed(flag_set, orders, blocklist)
print(f"A nested scan on 1,000 orders: {ta:7.1f} ms  -> estimate for {N:,}: {ta * N / 1000 / 1000:5.1f} s")
print(f"B sort + bisect, {N:,} orders: {tb:7.1f} ms")
print(f"C hash set,      {N:,} orders: {tc:7.1f} ms")
print(f"Matches: B {len(b):,} · C {len(c):,} · same answer: {b == c}")
print(f"Oracle check on the 1,000-order sample: {a == flag_set(sample, blocklist)}")
