"""
One-time GSC OAuth2 setup.
- Opens a browser auth URL
- Catches the callback on a local HTTP server
- Adds the service account to GSC as an owner
- Saves the refresh token for ongoing use
"""
import http.server
import threading
import urllib.parse
import json
import sys
import webbrowser

from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build

CLIENT_CONFIG = {
    "web": {
        "client_id": "YOUR_GOOGLE_CLIENT_ID",
        "client_secret": "YOUR_GOOGLE_CLIENT_SECRET",
        "auth_uri": "https://accounts.google.com/o/oauth2/auth",
        "token_uri": "https://oauth2.googleapis.com/token",
        "redirect_uris": ["http://localhost:8099/callback"]
    }
}

SERVICE_ACCOUNT_EMAIL = "serpbear1@seo-agent-498417.iam.gserviceaccount.com"
GSC_SITE = "sc-domain:drshivdiggikar.com"
REDIRECT_URI = "http://localhost:8099/callback"
SCOPES = [
    "https://www.googleapis.com/auth/webmasters",
    "https://www.googleapis.com/auth/webmasters.readonly"
]

auth_code = None
callback_received = threading.Event()


class CallbackHandler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        global auth_code
        parsed = urllib.parse.urlparse(self.path)
        params = urllib.parse.parse_qs(parsed.query)
        if "code" in params:
            auth_code = params["code"][0]
            self.send_response(200)
            self.send_header("Content-Type", "text/html")
            self.end_headers()
            self.wfile.write(b"<h2>Authorized! You can close this tab.</h2>")
            callback_received.set()
        else:
            self.send_response(400)
            self.end_headers()
            self.wfile.write(b"Missing code parameter")

    def log_message(self, format, *args):
        pass


def main():
    flow = Flow.from_client_config(
        CLIENT_CONFIG,
        scopes=SCOPES,
        redirect_uri=REDIRECT_URI
    )

    auth_url, _ = flow.authorization_url(
        access_type="offline",
        prompt="consent",
        include_granted_scopes="true"
    )

    server = http.server.HTTPServer(("0.0.0.0", 8099), CallbackHandler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()

    print("\n" + "="*60)
    print("OPEN THIS URL IN YOUR BROWSER:")
    print("="*60)
    print(auth_url)
    print("="*60)
    print("\nWaiting for authorization...")

    callback_received.wait(timeout=300)

    if not auth_code:
        print("ERROR: Timed out waiting for authorization.")
        sys.exit(1)

    server.shutdown()

    flow.fetch_token(code=auth_code)
    creds = flow.credentials

    # Save refresh token
    token_data = {
        "access_token": creds.token,
        "refresh_token": creds.refresh_token,
        "client_id": CLIENT_CONFIG["web"]["client_id"],
        "client_secret": CLIENT_CONFIG["web"]["client_secret"],
        "token_uri": CLIENT_CONFIG["web"]["token_uri"]
    }
    with open("/root/gsc_tokens.json", "w") as f:
        json.dump(token_data, f, indent=2)

    print("\nAuthorized successfully. Adding service account to GSC...")

    # Add service account as owner to the GSC property
    service = build("searchconsole", "v1", credentials=creds)

    try:
        # Try sc-domain first
        service.searchanalytics().query(
            siteUrl=GSC_SITE,
            body={"startDate": "2026-06-01", "endDate": "2026-06-05", "dimensions": ["query"], "rowLimit": 1}
        ).execute()
        print(f"Connected to GSC property: {GSC_SITE}")
    except Exception as e:
        print(f"Note: {e}")
        # Try URL prefix format
        GSC_SITE_URL = "https://drshivdiggikar.com/"
        print(f"Trying URL-prefix property: {GSC_SITE_URL}")

    # Add service account as verified owner using webmasters API
    wm_service = build("webmasters", "v3", credentials=creds)

    try:
        result = wm_service.siteEntry().addUser(
            siteUrl=GSC_SITE,
            userEmail=SERVICE_ACCOUNT_EMAIL,
            permissionLevel="siteOwner"
        ).execute()
        print(f"\nService account added as owner: {SERVICE_ACCOUNT_EMAIL}")
    except Exception as e1:
        try:
            # Try URL prefix format
            result = wm_service.siteEntry().addUser(
                siteUrl="https://drshivdiggikar.com/",
                userEmail=SERVICE_ACCOUNT_EMAIL,
                permissionLevel="siteOwner"
            ).execute()
            print(f"\nService account added as owner: {SERVICE_ACCOUNT_EMAIL}")
        except Exception as e2:
            print(f"\nCould not add via API ({e2})")
            print("Saving OAuth tokens — will use your account directly for GSC data.")

    print("\nDone. Tokens saved to /root/gsc_tokens.json")
    print("SerpBear GSC will now work via your Google account.")


if __name__ == "__main__":
    main()
