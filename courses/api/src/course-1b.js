/* Session 1 upgrade: hands-on lab with expected outputs, scored quiz, compare tables, one more interview question, progress note.
   VIDEOS: her two reference videos, mapped to sessions with timestamps. Enrichment only: the course teaches, the video is a second voice. */
SESS[1].interview.push({q:'Your scheduled notebook got HTTP 200 but the load failed with a JSON parse error. What happened, and how do you stop it happening again?',a:'A 200 only means the server answered. The body was not JSON, usually a login page, a proxy or firewall page, or an HTML error page sent with 200. I check Content-Type before parsing, fail loudly with the first 200 characters of the body in the log, and never treat 200 alone as success.',f:'How would you catch this before the dashboard shows wrong numbers?',fa:'Validate the shape too: expected keys present, row count within a normal range, and stop the load instead of writing an empty or partial table.',trap:1});

SESS[1].compare=[
{h:'Status code to action',note:'This is the decision your code makes on every reply. Learn the actions, not just the numbers.',cols:['Code','Means','Who acts','Your code should'],rows:[
['200 / 201 / 204','Worked (read, created, nothing to send back)','Nobody','Check Content-Type, then parse and load'],
['400','Your request is malformed','You','Stop, log the error body, fix the request'],
['401','Not signed in, or token expired','You','Refresh the token once, then stop if it fails again'],
['403','Signed in but not allowed','You and an admin','Stop; ask for the permission, never retry'],
['404','Nothing at that address','You','Stop; check the URL, id or API version'],
['429','Too many calls','Nobody, just wait','Wait Retry-After seconds, then retry'],
['500 / 502 / 503 / 504','Their side failed','Them','Retry with backoff, then alert after a few tries']]},
{h:'curl vs Postman vs Python',note:'Same HTTP request, three tools. Use each for what it is good at.',cols:['','curl','Postman or Bruno','Python requests'],rows:[
['Best for','A quick check from a terminal','Exploring an API and saving examples','Anything scheduled or repeated'],
['See headers','-i (or -v for TLS too)','Headers tab','r.headers'],
['Auth','-H "Authorization: Bearer …"','Auth tab, stored in an environment','headers= dict or an auth helper'],
['Weak spot','Hard to reuse','Not a pipeline','Hangs forever without timeout=']]}];

SESS[1].lab={
t:'Lab 1 · Make real calls, then triage seven replies like a scheduled job',
goal:'Call a real API three ways, then run a small offline script that reads recorded replies status first, headers second, body last, and decides load, fix, retry or stop.',
time:'35 to 45 minutes',
need:'A terminal with curl, Python 3 with requests and pandas, and the script api-explorer/lab1/triage.py from the project files. Postman or Bruno is optional.',
steps:[
{t:'A1. First call with curl',body:'Call the public GitHub API with headers shown. Your star count and remaining calls will differ; the shape is what matters.',code:'curl -i https://api.github.com/repos/python/cpython',out:'HTTP/2 200\ncontent-type: application/json; charset=utf-8\nx-ratelimit-limit: 60\nx-ratelimit-remaining: 59\n...\n{\n  "full_name": "python/cpython",\n  ...',fix:'No answer at all: you are offline or behind a proxy. 403 with "rate limit exceeded": you used your 60 anonymous calls this hour, so wait or try A3 later.'},
{t:'A2. Make it fail on purpose',body:'Ask for a repository that does not exist, and read the status before the body.',code:'curl -i https://api.github.com/repos/python/does-not-exist',out:'HTTP/2 404\n...\n{"message":"Not Found", ...}',fix:'If you got 301 or 200, check the spelling; GitHub redirects renamed repositories.'},
{t:'A3. The same call in Python, done safely',body:'Timeout plus raise_for_status turns a demo into something you can schedule.',code:'import requests, pandas as pd\nr = requests.get("https://api.github.com/repos/python/cpython/issues",\n                 params={"state": "open", "per_page": 5}, timeout=(5, 30))\nr.raise_for_status()\nprint(r.status_code, r.headers["content-type"])\ndf = pd.json_normalize(r.json())[["number", "title", "user.login"]]\nprint(df.shape)',out:'200 application/json; charset=utf-8\n(5, 3)',fix:'KeyError on a column: print(r.json()[0].keys()) and pick the right names. requests.exceptions.ConnectTimeout: the network blocks GitHub; skip to B1, it runs offline.'},
{t:'B1. Run the triage script',body:'The script holds seven recorded replies from an Orders API. Read the code first: decide() is the rule table from the Charts + tables tab.',code:'cd api-explorer/lab1\npython3 triage.py',out:'200  LOAD   /v1/orders?status=open&page=1    ok\n400  FIX    /v1/orders?status=opn            change the request, retrying will not help\n429  RETRY  /v1/orders?status=open&page=2    wait 30 s (Retry-After)\n404  FIX    /v1/orders/999                   change the request, retrying will not help\n503  RETRY  /v1/orders?status=open&page=2    server side, back off and try again\n401  FIX    /v1/orders?status=open&page=1    token missing or expired, refresh it\n200  STOP   /v1/orders?status=open&page=3    200 but not JSON (often a login or proxy page)\nRows loaded: [(41, 120.5, \'C7\'), (42, 80.0, \'C9\')]',fix:'SyntaxError: you are on Python 2; use python3.'},
{t:'B2. Add 403 to the rules',body:'Add a line to decide() so 403 returns STOP with the reason "allowed to sign in but not to read this; ask for the permission". Add a reply with status 403 to REPLIES and run again.',code:'if s == 403:\n    return "STOP ", "allowed to sign in but not to read this; ask for the permission"',out:'403  STOP   /v1/orders?status=open&page=1    allowed to sign in but not to read this; ask for the permission',fix:'If 403 shows as "unexpected", your new line sits below the final return. Put it above the 400/404 line.'},
{t:'B3. Explain one line to your manager',body:'Pick the "200 but not JSON" line and explain, in two sentences without jargon, why a job that only checks the status code would load wrong data.',code:'',out:'Your own words. Good answers mention that 200 means "the server answered", not "the data is right".',fix:''}],
done:['You saw a 200 and a 404 from a real API and read the status first','Your Python call has a timeout and raise_for_status','The triage script prints 8 lines and you added 403 as a ninth rule','You can explain why 200 alone is not proof of good data']};

SESS[1].quiz={pass:4,items:[
{q:'Your job gets 429 with Retry-After: 30. What should it do?',o:['Retry immediately, three times','Wait 30 seconds, then retry','Stop and page the on-call engineer','Switch to a different endpoint'],a:1,x:'429 means slow down. Retry-After tells you how long. Retrying at once makes it worse.'},
{q:'Which status means "signed in, but not allowed"?',o:['401','403','404','500'],a:1,x:'401 is not authenticated (missing or expired token). 403 is authenticated but not authorised. Retrying never fixes a 403.'},
{q:'In an HTTP reply, what should you read first?',o:['The body','The headers','The status code','The URL'],a:2,x:'Status first (did it work?), then headers (format, limits), then the body (the data).'},
{q:'A scheduled call has no timeout. What is the real risk?',o:['It will be slower','It can hang forever and block the next runs','The server will reject it','It uses more memory'],a:1,x:'requests waits forever by default. A hung run holds the slot and nobody gets an error to act on.'},
{q:'Why is GET /v1/orders?status=open better than POST /v1/getOpenOrders for reading?',o:['POST is not allowed in Python','GET is safe and cacheable and the URL describes the resource','GET is encrypted and POST is not','There is no difference'],a:1,x:'GET says "read only". Caches, retries and tools treat it as safe. Both are encrypted the same way under HTTPS.'}]};

SESS[1].progressNote='Session 1 of 14 done means you can make and read any single HTTP call. Sessions 2 to 5 make those calls survive real data (paging, auth, retries). Sessions 6 to 11 widen the styles. Session 12 is your email hands-on, which goes deeper in the separate Microsoft Graph and email course.';

var VIDEOS=[
{id:'yib9g0U6VkQ',title:'All Types of APIs in 10 Minutes: REST, SOAP, GraphQL, gRPC and WebSockets',ch:'Gate Smashers',len:'about 11 min',
 why:'A fast tour of the API styles. Good as a preview now and a recap later.',
 parts:[
  {s:1,t:0,at:'0:00',l:'Intro and REST',w:'Watch to 2:57. Map each thing he says to the restaurant counter from the Start tab.'},
  {s:6,t:177,at:'2:57',l:'GraphQL, gRPC and SOAP',w:'2:57 to 6:20 for GraphQL and gRPC, then 9:52 for SOAP. Note one case where each beats REST.'},
  {s:7,t:380,at:'6:20',l:'WebSocket and webhook',w:'6:20 to 9:52. Ask yourself who opens the connection in each one.'}]},
{id:'7iHl71nt49o',title:'How to Design APIs Like a Senior Engineer (REST, GraphQL, Auth, Security)',ch:'Hayk Simonyan',len:'about 1 h 25 min',
 why:'The designer’s side of what you call. Useful from Session 2 on, and for interviews.',
 parts:[
  {s:1,t:56,at:'0:56',l:'API design fundamentals',w:'0:56 to about 10:00 is enough today. Skip the rest of this chapter until Session 2.'},
  {s:2,t:2121,at:'35:21',l:'RESTful API design',w:'Compare his URL rules with the ones you write in Session 2.'},
  {s:3,t:3422,at:'57:02',l:'Authentication and authorization',w:'57:02 to 1:14:48. Listen for the difference between who you are and what you may do (401 vs 403).'},
  {s:6,t:1097,at:'18:17',l:'API protocols and GraphQL design',w:'18:17 to 30:10, then 51:13 to 57:02. You can skip 30:10 TCP and UDP; Network Protocols covers it.'},
  {s:14,t:4488,at:'1:14:48',l:'API security',w:'Hold this for Session 14 and match each point to an OWASP API risk.'}]}];
