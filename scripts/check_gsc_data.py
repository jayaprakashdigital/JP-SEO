import json
import google.auth.transport.requests
from google.oauth2 import service_account
import requests
import urllib.parse

KEY_FILE = "/root/serpbear-gsc-key.json"
DOMAIN = "drshivdiggikar.com"
SITE_URL = f"sc-domain:{DOMAIN}"

creds = service_account.Credentials.from_service_account_file(
    KEY_FILE, scopes=["https://www.googleapis.com/auth/webmasters.readonly"]
)
auth_req = google.auth.transport.requests.Request()
creds.refresh(auth_req)
headers = {"Authorization": f"Bearer {creds.token}", "Content-Type": "application/json"}
encoded = urllib.parse.quote(SITE_URL, safe="")

# Try last 90 days
r = requests.post(
    f"https://www.googleapis.com/webmasters/v3/sites/{encoded}/searchAnalytics/query",
    headers=headers,
    json={"startDate": "2026-03-01", "endDate": "2026-06-05", "dimensions": ["date"], "rowLimit": 5},
)
print(f"90-day range: {r.status_code}")
data = r.json()
rows = data.get("rows", [])
print(f"Rows: {len(rows)}")
for row in rows[:5]:
    print(f"  date={row['keys'][0]} clicks={row['clicks']} impressions={row['impressions']}")

if not rows:
    print("No data for 90 days. Checking if GSC has this domain at all...")
    # Try search by keyword
    r2 = requests.post(
        f"https://www.googleapis.com/webmasters/v3/sites/{encoded}/searchAnalytics/query",
        headers=headers,
        json={"startDate": "2025-12-01", "endDate": "2026-06-05", "dimensions": ["date"], "rowLimit": 5},
    )
    print(f"6-month range: {r2.status_code}")
    data2 = r2.json()
    rows2 = data2.get("rows", [])
    print(f"Rows: {len(rows2)}")
    for row in rows2[:5]:
        print(f"  date={row['keys'][0]} clicks={row['clicks']} impressions={row['impressions']}")

# Also verify the property info
r3 = requests.get(
    f"https://www.googleapis.com/webmasters/v3/sites/{encoded}",
    headers=headers,
)
print(f"\nProperty info: {r3.status_code}")
print(json.dumps(r3.json(), indent=2))
