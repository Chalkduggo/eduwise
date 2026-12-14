# Session 0 lab: read a recorded Graph response the way the notebook does.
# No tenant, no token, no admin needed: page1/page2 are shaped like
# GET /v1.0/users/reports@contoso.com/mailFolders/inbox/messages?$select=...&$top=3
import json

PAGES = {
    "page1": {
        "@odata.context": "https://graph.microsoft.com/v1.0/$metadata#users('reports%40contoso.com')/mailFolders('inbox')/messages(subject,from,receivedDateTime,hasAttachments)",
        "value": [
            {"id": "AAMk-001", "subject": "Daily_Sales 2026-11-18", "receivedDateTime": "2026-11-18T05:42:10Z", "hasAttachments": True,
             "from": {"emailAddress": {"address": "sales@vendor.example"}}},
            {"id": "AAMk-002", "subject": "Lunch on Friday?", "receivedDateTime": "2026-11-18T09:15:00Z", "hasAttachments": False,
             "from": {"emailAddress": {"address": "colleague@contoso.com"}}},
            {"id": "AAMk-003", "subject": "Daily_Sales 2026-11-19", "receivedDateTime": "2026-11-19T05:40:55Z", "hasAttachments": True,
             "from": {"emailAddress": {"address": "sales@vendor.example"}}},
        ],
        "@odata.nextLink": "page2",
    },
    "page2": {
        "value": [
            {"id": "AAMk-004", "subject": "RE: invoice", "receivedDateTime": "2026-11-19T11:02:00Z", "hasAttachments": True,
             "from": {"emailAddress": {"address": "billing@other.example"}}},
            {"id": "AAMk-005", "subject": "Daily_Sales 2026-11-20", "receivedDateTime": "2026-11-20T05:41:30Z", "hasAttachments": True,
             "from": {"emailAddress": {"address": "sales@vendor.example"}}},
        ]
    },
}

watermark = "2026-11-18T23:59:59Z"   # last receivedDateTime already loaded
url, calls, kept = "page1", 0, []
while url:                           # follow @odata.nextLink until it is missing
    page = PAGES[url]; calls += 1
    for m in page["value"]:
        sender = m["from"]["emailAddress"]["address"]
        if sender == "sales@vendor.example" and m["hasAttachments"] and m["receivedDateTime"] > watermark:
            kept.append(m)
    url = page.get("@odata.nextLink")

print(f"Pages read: {calls}")
for m in kept:
    print(f"LOAD  {m['receivedDateTime']}  {m['subject']}  ({m['id']})")
new_wm = max(m["receivedDateTime"] for m in kept) if kept else watermark
print(f"New watermark: {new_wm}")
