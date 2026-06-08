import json, requests, urllib.parse

with open("/root/webmasters_token.json") as f:
    tok = json.load(f)

access_token = tok["access_token"]
SA_EMAIL = "serpbear-bot@serpbear-fresh-data.iam.gserviceaccount.com"
SITE_URL = "https://drshivdiggikar.com/"
PROJECT = "serpbear-fresh-data"

hdr = {
    "Authorization": f"Bearer {access_token}",
    "x-goog-user-project": PROJECT,
    "Content-Type": "application/json",
}

enc_site = urllib.parse.quote(SITE_URL, safe="")
enc_email = urllib.parse.quote(SA_EMAIL, safe="")

# The correct endpoint: PUT /sites/{siteUrl}/users/{userEmail}
url = f"https://www.googleapis.com/webmasters/v3/sites/{enc_site}/users/{enc_email}"
print(f"PUT {url}")

r = requests.put(url, headers=hdr, json={"permissionLevel": "siteFullUser"})
print(f"Status: {r.status_code}")
print(f"Response: {r.text[:400]}")

if r.status_code in (200, 204):
    print(f"\nSUCCESS — {SA_EMAIL} added as siteFullUser to {SITE_URL}")
