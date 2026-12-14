# Lab 1 Part B (optional). Set ANTHROPIC_API_KEY in your terminal first; never put the key in this file.
import time, anthropic
client = anthropic.Anthropic()
msgs = [{"role": "user", "content": "In 3 sentences: what is net revenue retention?"}]
n = client.messages.count_tokens(model="claude-opus-5-5", messages=msgs)
print("input tokens (counted first):", n.input_tokens)
t = time.time()
r = client.messages.create(model="claude-opus-5-5", max_tokens=1024,
                           output_config={"effort": "low"}, messages=msgs)
print("".join(b.text for b in r.content if b.type == "text"))
u = r.usage
cost = u.input_tokens * 4 / 1e6 + u.output_tokens * 20 / 1e6   # Nov 2026 list price, check pricing page
print(f"in {u.input_tokens} | out {u.output_tokens} | {time.time()-t:.1f}s | ${cost:.5f} | stop: {r.stop_reason}")
