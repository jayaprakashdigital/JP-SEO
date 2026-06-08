import json
import google.auth.transport.requests
from google.oauth2 import service_account
import requests

KEY_FILE = "/root/serpbear-gsc-key.json"
DOMAIN = "drshivdiggikar.com"
SCOPES = ["https://www.googleapis.com/auth/siteverification"]

creds = service_account.Credentials.from_service_account_file(KEY_FILE, scopes=SCOPES)
auth_req = google.auth.transport.requests.Request()
creds.refresh(auth_req)

headers = {
    "Authorization": f"Bearer {creds.token}",
    "Content-Type": "application/json",
}

# Call insert to verify and register ownership
resp = requests.post(
    "https://www.googleapis.com/siteVerification/v1/webResource?verificationMethod=DNS_TXT",
    headers=headers,
    json={
        "site": {
            "type": "INET_DOMAIN",
            "identifier": DOMAIN,
        },
    },
)

data = resp.json()
print(f"Status: {resp.status_code}")
print(json.dumps(data, indent=2))
