import json
import google.auth.transport.requests
from google.oauth2 import service_account
import requests

KEY_FILE = "/root/serpbear-gsc-key.json"
DOMAIN = "drshivdiggikar.com"
SITE_URL = f"sc-domain:{DOMAIN}"

# --- Step 1: Verify the service account IS an owner via Site Verification ---
sv_creds = service_account.Credentials.from_service_account_file(
    KEY_FILE, scopes=["https://www.googleapis.com/auth/siteverification"]
)
auth_req = google.auth.transport.requests.Request()
sv_creds.refresh(auth_req)
sv_headers = {"Authorization": f"Bearer {sv_creds.token}"}

r = requests.get("https://www.googleapis.com/siteVerification/v1/webResource", headers=sv_headers)
print(f"[SiteVerification] List owned resources: {r.status_code}")
print(json.dumps(r.json(), indent=2))

# --- Step 2: Try to add the sc-domain property using webmasters scope ---
import urllib.parse
wm_creds = service_account.Credentials.from_service_account_file(
    KEY_FILE, scopes=["https://www.googleapis.com/auth/webmasters"]
)
wm_creds.refresh(auth_req)
wm_headers = {"Authorization": f"Bearer {wm_creds.token}", "Content-Type": "application/json"}

encoded = urllib.parse.quote(SITE_URL, safe="")
print(f"\n[Search Console] Trying to add property {SITE_URL}...")
r2 = requests.put(
    f"https://www.googleapis.com/webmasters/v3/sites/{encoded}",
    headers=wm_headers,
)
print(f"Status: {r2.status_code}")
print(json.dumps(r2.json() if r2.text else {}, indent=2))

# --- Step 3: List sites after add attempt ---
r3 = requests.get("https://www.googleapis.com/webmasters/v3/sites", headers=wm_headers)
print(f"\n[Search Console] List sites after add: {r3.status_code}")
print(json.dumps(r3.json(), indent=2))
