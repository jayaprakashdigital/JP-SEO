import json
import google.auth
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

# Request a DNS TXT verification token
resp = requests.post(
    "https://www.googleapis.com/siteVerification/v1/token",
    headers=headers,
    json={
        "site": {
            "type": "INET_DOMAIN",
            "identifier": DOMAIN,
        },
        "verificationMethod": "DNS_TXT",
    },
)

data = resp.json()

if resp.status_code != 200:
    print(f"ERROR {resp.status_code}: {json.dumps(data, indent=2)}")
else:
    token = data.get("token", "")
    print(f"\nDNS TXT record value:\n  google-site-verification={token}\n")
    print(f"Add this TXT record to your DNS for: {DOMAIN}")
    print(f"  Host/Name: @  (or leave blank)")
    print(f"  Type: TXT")
    print(f"  Value: google-site-verification={token}")
    # Save token for the verify step
    with open("/root/gsv_token.txt", "w") as f:
        f.write(token)
    print("\nToken saved to /root/gsv_token.txt for the verify step.")
