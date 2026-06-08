"""Compare different query params to find which matches GSC UI exactly."""
import json, requests, urllib.parse, datetime
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request

with open("/root/webmasters_token.json") as f:
    tok = json.load(f)

creds = Credentials(
    token=tok.get("access_token"),
    refresh_token=tok.get("refresh_token"),
    token_uri="https://oauth2.googleapis.com/token",
    client_id="764086051850-6qr4p6gpi6hn506pt8ejuq83di341hur.apps.googleusercontent.com",
    client_secret="d-FL95Q19q7MQmFpd7hHD0Ty",
)
if not creds.valid:
    creds.refresh(Request())

SITE = "https://drshivdiggikar.com/"
ENC  = urllib.parse.quote(SITE, safe="")
BASE = f"https://www.googleapis.com/webmasters/v3/sites/{ENC}/searchAnalytics/query"
HDR  = {"Authorization": f"Bearer {creds.token}", "x-goog-user-project": "serpbear-fresh-data",
        "Content-Type": "application/json"}

today = datetime.date.today()

def q(days, state=None, label=""):
    body = {"startDate": str(today - datetime.timedelta(days=days)),
            "endDate": str(today), "dimensions": ["date"]}
    if state:
        body["dataState"] = state
    r = requests.post(BASE, headers=HDR, json=body)
    rows = r.json().get("rows", [])
    clicks = sum(int(x["clicks"]) for x in rows)
    imps   = sum(int(x["impressions"]) for x in rows)
    print(f"{label:35s}  clicks={clicks:4d}  impressions={imps:5d}  rows={len(rows)}")

print(f"Today: {today}")
print(f"Target (GSC Insights): clicks=18, impressions=731\n")

q(7,   None,  "7 days  (no dataState)")
q(7,   "all", "7 days  (all)")
q(7,   "final", "7 days  (final)")
q(28,  None,  "28 days (no dataState)")
q(28,  "all", "28 days (all)")
q(28,  "final", "28 days (final)")
q(30,  "all", "30 days (all)")
q(30,  None,  "30 days (no dataState)")

# Also test date range May 7 to Jun 5 (the chart in the screenshot)
body = {"startDate": "2026-05-07", "endDate": "2026-06-05", "dimensions": ["date"]}
r = requests.post(BASE, headers=HDR, json=body)
rows = r.json().get("rows", [])
print(f"\n{'May 7 - Jun 5 (no dataState)':35s}  clicks={sum(int(x['clicks']) for x in rows):4d}  impressions={sum(int(x['impressions']) for x in rows):5d}")

body["dataState"] = "all"
r = requests.post(BASE, headers=HDR, json=body)
rows = r.json().get("rows", [])
print(f"{'May 7 - Jun 5 (all)':35s}  clicks={sum(int(x['clicks']) for x in rows):4d}  impressions={sum(int(x['impressions']) for x in rows):5d}")
