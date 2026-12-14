"""Lab 1 (offline): read recorded API replies the way a scheduled job should.
Status first, then headers, then body. Decide: load, fix, retry or stop."""
import json

REPLIES = [
    {"url": "/v1/orders?status=open&page=1", "status": 200,
     "headers": {"Content-Type": "application/json", "X-RateLimit-Remaining": "58"},
     "body": '{"items":[{"orderId":41,"total":120.5,"customer":{"id":"C7"}},{"orderId":42,"total":80.0,"customer":{"id":"C9"}}]}'},
    {"url": "/v1/orders?status=opn", "status": 400,
     "headers": {"Content-Type": "application/json"},
     "body": '{"error":{"code":"InvalidFilter","message":"status must be open|closed"}}'},
    {"url": "/v1/orders?status=open&page=2", "status": 429,
     "headers": {"Retry-After": "30"}, "body": ""},
    {"url": "/v1/orders/999", "status": 404, "headers": {}, "body": ""},
    {"url": "/v1/orders?status=open&page=2", "status": 503, "headers": {}, "body": ""},
    {"url": "/v1/orders?status=open&page=1", "status": 401,
     "headers": {"WWW-Authenticate": "Bearer error=\"invalid_token\""}, "body": ""},
    {"url": "/v1/orders?status=open&page=3", "status": 200,
     "headers": {"Content-Type": "text/html"}, "body": "<html>Login page</html>"},
]

def decide(r):
    s, h = r["status"], r["headers"]
    if s == 200 and not h.get("Content-Type", "").startswith("application/json"):
        return "STOP ", "200 but not JSON (often a login or proxy page)"
    if 200 <= s < 300:
        return "LOAD ", "ok"
    if s == 429:
        return "RETRY", "wait " + h.get("Retry-After", "?") + " s (Retry-After)"
    if s >= 500:
        return "RETRY", "server side, back off and try again"
    if s == 401:
        return "FIX  ", "token missing or expired, refresh it"
    if s in (400, 404):
        return "FIX  ", "change the request, retrying will not help"
    return "STOP ", "unexpected"

rows = []
for r in REPLIES:
    action, why = decide(r)
    print(f'{r["status"]}  {action}  {r["url"]:<32} {why}')
    if action.strip() == "LOAD":
        for it in json.loads(r["body"])["items"]:
            rows.append((it["orderId"], it["total"], it["customer"]["id"]))

print("Rows loaded:", rows)
