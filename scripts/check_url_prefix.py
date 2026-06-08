"""Check if GSC data exists under URL-prefix properties"""
import json
import google.auth.transport.requests
from google.oauth2 import service_account
import requests
import urllib.parse

KEY_FILE = "/root/serpbear-gsc-key.json"
creds = service_account.Credentials.from_service_account_file(
    KEY_FILE, scopes=["https://www.googleapis.com/auth/webmasters.readonly"]
)
auth_req = google.auth.transport.requests.Request()
creds.refresh(auth_req)
headers = {"Authorization": f"Bearer {creds.token}", "Content-Type": "application/json"}

# First, list all sites the service account can see
r = requests.get("https://www.googleapis.com/webmasters/v3/sites", headers=headers)
print("All accessible properties:")
print(json.dumps(r.json(), indent=2))

# Try adding URL-prefix properties and querying them
for url in ["https://drshivdiggikar.com/", "http://drshivdiggikar.com/"]:
    encoded = urllib.parse.quote(url, safe="")
    # Try adding it first
    r_add = requests.put(
        f"https://www.googleapis.com/webmasters/v3/sites/{encoded}",
        headers={**headers, "Content-Type": "application/json"},
    )
    print(f"\nAdd {url}: {r_add.status_code}")

    r2 = requests.post(
        f"https://www.googleapis.com/webmasters/v3/sites/{encoded}/searchAnalytics/query",
        headers=headers,
        json={"startDate": "2026-03-01", "endDate": "2026-06-05", "dimensions": ["date"], "rowLimit": 5},
    )
    print(f"Query {url}: {r2.status_code}")
    data = r2.json()
    rows = data.get("rows", [])
    if rows:
        print(f"  DATA FOUND: {len(rows)} rows")
        for row in rows[:3]:
            print(f"  date={row['keys'][0]} clicks={row['clicks']} impressions={row['impressions']}")
    elif "error" in data:
        print(f"  Error: {data['error']['message'][:80]}")
    else:
        print(f"  0 rows (empty response)")
