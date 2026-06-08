import urllib.parse, hashlib, base64, os, json, requests

CLIENT_ID = "32555940559.apps.googleusercontent.com"
CLIENT_SECRET = "ZmssLNjJy2998hD4CTg2ejr2"
REDIRECT_URI = "urn:ietf:wg:oauth:2.0:oob"
SCOPE = "https://www.googleapis.com/auth/webmasters"

# Build auth URL (no PKCE so we can exchange with client_secret)
params = {
    "response_type": "code",
    "client_id": CLIENT_ID,
    "redirect_uri": REDIRECT_URI,
    "scope": SCOPE,
    "access_type": "offline",
    "prompt": "consent",
}
url = "https://accounts.google.com/o/oauth2/auth?" + urllib.parse.urlencode(params)
print("Open this URL:\n")
print(url)
print()

import sys
code = input("Paste the code here: ").strip()

# Exchange code for token
r = requests.post("https://oauth2.googleapis.com/token", data={
    "code": code,
    "client_id": CLIENT_ID,
    "client_secret": CLIENT_SECRET,
    "redirect_uri": REDIRECT_URI,
    "grant_type": "authorization_code",
})
data = r.json()
if "access_token" in data:
    with open("/root/webmasters_token.json", "w") as f:
        json.dump(data, f)
    print("Saved to /root/webmasters_token.json")
    print("access_token starts with:", data["access_token"][:30])
else:
    print("ERROR:", json.dumps(data, indent=2))
