import json
import google.auth.transport.requests
from google.oauth2 import service_account
import requests

KEY_FILE = "/root/serpbear-gsc-key.json"
DOMAIN = "drshivdiggikar.com"

# Test 1: Search Console API with webmasters scope
SCOPES = ["https://www.googleapis.com/auth/webmasters.readonly"]
creds = service_account.Credentials.from_service_account_file(KEY_FILE, scopes=SCOPES)
auth_req = google.auth.transport.requests.Request()
creds.refresh(auth_req)

headers = {"Authorization": f"Bearer {creds.token}", "Content-Type": "application/json"}

# Try listing sites this service account can access
r = requests.get("https://www.googleapis.com/webmasters/v3/sites", headers=headers)
print(f"List sites status: {r.status_code}")
print(f"Response: {json.dumps(r.json(), indent=2)}")

print("\n---\n")

# Try querying the domain property directly
site_url = f"sc-domain:{DOMAIN}"
import urllib.parse
encoded = urllib.parse.quote(site_url, safe="")
r2 = requests.post(
    f"https://www.googleapis.com/webmasters/v3/sites/{encoded}/searchAnalytics/query",
    headers=headers,
    json={"startDate": "2026-05-01", "endDate": "2026-06-01", "dimensions": ["date"]},
)
print(f"Query sc-domain status: {r2.status_code}")
print(f"Response: {json.dumps(r2.json(), indent=2)}")
