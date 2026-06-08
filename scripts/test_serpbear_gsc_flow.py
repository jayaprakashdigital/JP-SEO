"""Mimics the exact flow SerpBear uses in fetchSearchConsoleData"""
import json
import google.auth.transport.requests
from google.oauth2 import service_account
from googleapiclient.discovery import build
import datetime

KEY_FILE = "/root/serpbear-gsc-key.json"
DOMAIN = "drshivdiggikar.com"
SITE_URL = f"sc-domain:{DOMAIN}"

creds = service_account.Credentials.from_service_account_file(
    KEY_FILE,
    scopes=["https://www.googleapis.com/auth/webmasters.readonly"],
)

service = build("searchconsole", "v1", credentials=creds)

end_date = datetime.date.today()
start_30 = end_date - datetime.timedelta(days=30)
start_7 = end_date - datetime.timedelta(days=7)
start_3 = end_date - datetime.timedelta(days=3)

for label, start in [("3 days", start_3), ("7 days", start_7), ("30 days", start_30)]:
    try:
        resp = service.searchanalytics().query(
            siteUrl=SITE_URL,
            body={
                "startDate": str(start),
                "endDate": str(end_date),
                "dimensions": ["query"],
                "rowLimit": 10,
            },
        ).execute()
        rows = resp.get("rows", [])
        print(f"[{label}] OK — {len(rows)} rows returned")
        for r in rows[:3]:
            print(f"  query={r['keys'][0]!r} clicks={r['clicks']} impressions={r['impressions']} position={r['position']:.1f}")
    except Exception as e:
        print(f"[{label}] ERROR: {e}")

print("\nDone. If all show OK, SerpBear will display real data once triggered.")
