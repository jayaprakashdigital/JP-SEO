import hashlib, base64, os, json, urllib.parse, requests

# PKCE flow - public client, no secret needed
CLIENT_ID = "764086051850-6qr4p6gpi6hn506pt8ejuq83di341hur.apps.googleusercontent.com"
REDIRECT_URI = "https://sdk.cloud.google.com/applicationdefaultauthcode.html"
SCOPE = "https://www.googleapis.com/auth/webmasters"

# Generate fresh verifier + challenge
code_verifier = base64.urlsafe_b64encode(os.urandom(40)).decode().rstrip("=")
challenge = base64.urlsafe_b64encode(
    hashlib.sha256(code_verifier.encode()).digest()
).decode().rstrip("=")

# Save verifier for exchange step
with open("/root/pkce_state.json", "w") as f:
    json.dump({"code_verifier": code_verifier, "client_id": CLIENT_ID, "redirect_uri": REDIRECT_URI}, f)

params = {
    "response_type": "code",
    "client_id": CLIENT_ID,
    "redirect_uri": REDIRECT_URI,
    "scope": SCOPE,
    "access_type": "offline",
    "prompt": "consent",
    "code_challenge": challenge,
    "code_challenge_method": "S256",
    "token_usage": "remote",
}
url = "https://accounts.google.com/o/oauth2/auth?" + urllib.parse.urlencode(params)
print(url)
