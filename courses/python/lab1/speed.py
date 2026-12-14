# speed.py - what one million floats cost in time and memory
import time, tracemalloc

N = 1_000_000
tracemalloc.start()                           # measure memory once...
prices = [i * 0.5 for i in range(N)]
mem = tracemalloc.get_traced_memory()[0]
tracemalloc.stop()
del prices
t0 = time.perf_counter()                      # ...then time it without the tracer
prices = [i * 0.5 for i in range(N)]          # one float object per row
t1 = time.perf_counter()
total = 0.0
for p in prices:                              # bytecode loop, one step at a time
    total += p
t2 = time.perf_counter()
fast = sum(prices)                            # the same loop, run in C
t3 = time.perf_counter()
copy = list(prices)                           # shallow copy: 8 B per row
t4 = time.perf_counter()

ms = lambda a, b: (b - a) * 1000
print(f"Build list of {N:,} floats: {ms(t0, t1):6.1f} ms   {mem / N:4.1f} B per row")
print(f"Python for loop total    : {ms(t1, t2):6.1f} ms")
print(f"Built-in sum()           : {ms(t2, t3):6.1f} ms")
print(f"list(prices) copy        : {ms(t3, t4):6.1f} ms")
print(f"Same answer: {total == fast}")
