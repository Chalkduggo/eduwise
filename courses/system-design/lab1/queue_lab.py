import random

# Module 1 lab: why latency explodes near 100% busy. One server, random arrivals.
random.seed(1)
SERVICE_MS = 10.0                     # one request takes 10 ms of work on average

def simulate(util, n=200_000):
    arrival_gap = SERVICE_MS / util   # average time between arrivals
    t = free_at = 0.0
    total = 0.0
    for _ in range(n):
        t += random.expovariate(1 / arrival_gap)
        start = max(t, free_at)
        free_at = start + random.expovariate(1 / SERVICE_MS)
        total += free_at - t          # waiting + service
    return total / n

print("busy   simulated avg   formula base/(1-u)   x slower than idle")
for u in (0.5, 0.7, 0.8, 0.9, 0.95):
    sim = simulate(u)
    print(f"{u:4.0%}   {sim:9.1f} ms   {SERVICE_MS / (1 - u):12.1f} ms   {sim / SERVICE_MS:10.1f}x")
