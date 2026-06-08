#!/usr/bin/env python3
"""
One-shot GSC OAuth + service account grant.
Writes auth URL to /tmp/gsc_auth_url.txt then serves on port 8099.
"""
import http.server, urllib.parse, secrets, json, requests, threading, sys

CLIENT_ID = "YOUR_GOOGLE_CLIENT_ID"
CLIENT_SECRET = "YOUR_GOOGLE_CLIENT_SECRET"
REDIRECT_URI = "http://localhost:8099/callback"
SA_EMAIL = "serpbear1@seo-agent-498417.iam.gserviceaccount.com"

STATE = secrets.token_urlsafe(16)
result = {}

class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        params = dict(urllib.parse.parse_qsl(parsed.query))
        if parsed.path != "/callback":
            self.send_response(404); self.end_headers(); return

        code = params.get("code")
        if not code:
            result["error"] = "No code in callback"
            self._respond("Error: no code received"); return

        tok = requests.post("https://oauth2.googleapis.com/token", data={
            "code": code, "client_id": CLIENT_ID, "client_secret": CLIENT_SECRET,
            "redirect_uri": REDIRECT_URI, "grant_type": "authorization_code"
        }).json()

        if "error" in tok:
            result["error"] = tok
            self._respond(f"Token error: {tok}"); return

        access_token = tok["access_token"]
        headers = {"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"}

        sites = requests.get("https://www.googleapis.com/webmasters/v3/sites", headers=headers).json()
        site_entries = sites.get("siteEntry", [])
        print("\nSites found:", flush=True)
        for s in site_entries:
            print(" ", s.get("siteUrl"), "-", s.get("permissionLevel"), flush=True)

        targets = [s["siteUrl"] for s in site_entries if "drshivdiggikar" in s.get("siteUrl","")]
        if not targets:
            targets = ["sc-domain:drshivdiggikar.com",
                       "https://drshivdiggikar.com/",
                       "http://drshivdiggikar.com/"]

        added = False
        for site_url in targets:
            encoded = urllib.parse.quote(site_url, safe="")
            r = requests.post(
                f"https://www.googleapis.com/webmasters/v3/sites/{encoded}/owners",
                headers=headers, json={"email": SA_EMAIL, "permissionLevel": "siteOwner"}
            )
            print(f"\nOwners POST for {site_url}: {r.status_code} {r.text[:300]}", flush=True)
            if r.status_code in (200, 201, 204):
                added = True; break

            r2 = requests.post(
                f"https://www.googleapis.com/webmasters/v3/sites/{encoded}/permissions",
                headers=headers, json={"email": SA_EMAIL, "permissionLevel": "siteFullUser"}
            )
            print(f"Permissions POST for {site_url}: {r2.status_code} {r2.text[:300]}", flush=True)
            if r2.status_code in (200, 201, 204):
                added = True; break

        if added:
            result["success"] = True
            msg = f"SUCCESS! {SA_EMAIL} added to GSC."
            print("\nSUCCESS!", flush=True)
        else:
            result["success"] = False
            msg = "Could not add via API — check terminal for details."
            print("\nFAILED — see above for API responses.", flush=True)

        self._respond(msg)
        threading.Thread(target=server.shutdown, daemon=True).start()

    def _respond(self, msg):
        body = f"<html><body><h2>{msg}</h2><p>You can close this tab.</p></body></html>".encode()
        self.send_response(200); self.send_header("Content-Type","text/html")
        self.send_header("Content-Length", len(body)); self.end_headers()
        self.wfile.write(body)

server = http.server.HTTPServer(("", 8099), Handler)

auth_url = (
    f"https://accounts.google.com/o/oauth2/auth"
    f"?client_id={CLIENT_ID}"
    f"&redirect_uri={urllib.parse.quote(REDIRECT_URI)}"
    f"&response_type=code"
    f"&scope={urllib.parse.quote('https://www.googleapis.com/auth/webmasters https://www.googleapis.com/auth/webmasters.readonly')}"
    f"&access_type=offline&prompt=consent&state={STATE}"
)

with open("/tmp/gsc_auth_url.txt", "w") as f:
    f.write(auth_url + "\n")

print("=" * 60, flush=True)
print("OPEN THIS URL IN YOUR BROWSER:", flush=True)
print(auth_url, flush=True)
print("=" * 60, flush=True)
print("Waiting for callback on localhost:8099 ...", flush=True)

server.serve_forever()

if result.get("success"):
    print("\nDone! Service account added to GSC successfully.")
    sys.exit(0)
else:
    print("\nFailed:", result.get("error", "unknown"))
    sys.exit(1)
