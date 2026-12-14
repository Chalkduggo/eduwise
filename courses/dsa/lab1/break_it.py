import random, time
from bisect import bisect_left

random.seed(7)
blocklist = random.sample(range(1, 2_000_000), 50_000)
orders = [random.randint(1, 2_000_000) for _ in range(200_000)]

# 1) Binary search WITHOUT sorting first
def flag_bisect(orders, arr):
    return [c for c in orders if (i := bisect_left(arr, c)) < len(arr) and arr[i] == c]

right = flag_bisect(orders, sorted(blocklist))
wrong = flag_bisect(orders, blocklist)          # not sorted!
print(f"Binary search, sorted input:   {len(right):,} matches")
print(f"Binary search, unsorted input: {len(wrong):,} matches  <- no error, just wrong")

# 2) A key class with a bad hash
class BadKey:
    def __init__(self, cid): self.country, self.cid = "IN", cid
    def __eq__(self, other): return (self.country, self.cid) == (other.country, other.cid)
    def __hash__(self): return hash(self.country)            # same for every key!

class GoodKey(BadKey):
    def __hash__(self): return hash((self.country, self.cid))

for cls in (GoodKey, BadKey):
    keys = [cls(c) for c in blocklist[:5_000]]
    t = time.perf_counter(); s = set(keys); ms = (time.perf_counter() - t) * 1000
    print(f"Build a set of 5,000 {cls.__name__:7}: {ms:8.1f} ms")
