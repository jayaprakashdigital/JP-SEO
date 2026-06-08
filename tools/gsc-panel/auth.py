import json, os, requests
from google.oauth2.credentials import Credentials
from google.oauth2 import service_account
from google.auth.transport.requests import Request

TOKEN_FILE   = os.environ.get("TOKEN_FILE",   "/creds/webmasters_token.json")
SA_KEY_FILE  = os.environ.get("SA_KEY_FILE",  "/creds/serpbear-gsc-key.json")
SA_CLIENT_ID = "764086051850-6qr4p6gpi6hn506pt8ejuq83di341hur.apps.googleusercontent.com"
SA_CLIENT_SECRET = "d-FL95Q19q7MQmFpd7hHD0Ty"
SITE_URL     = os.environ.get("GSC_SITE_URL", "https://drshivdiggikar.com/")
PROJECT      = os.environ.get("GCP_PROJECT",  "serpbear-fresh-data")
CRUX_API_KEY = os.environ.get("CRUX_API_KEY", "")

_creds: Credentials = None

def get_user_creds() -> Credentials:
    global _creds
    # Re-use cached creds only if they haven't expired (google-auth tracks expiry after first refresh)
    if _creds and _creds.valid:
        return _creds
    with open(TOKEN_FILE) as f:
        tok = json.load(f)
    # Don't trust the stored access_token — it has no expiry field so google-auth
    # would wrongly consider it valid forever. Pass token=None to force a refresh.
    _creds = Credentials(
        token=None,
        refresh_token=tok.get("refresh_token"),
        token_uri="https://oauth2.googleapis.com/token",
        client_id=SA_CLIENT_ID,
        client_secret=SA_CLIENT_SECRET,
        scopes=["https://www.googleapis.com/auth/webmasters"],
    )
    _creds.refresh(Request())
    return _creds

def gsc_headers() -> dict:
    creds = get_user_creds()
    if not creds.valid:
        creds.refresh(Request())
    return {
        "Authorization": f"Bearer {creds.token}",
        "x-goog-user-project": PROJECT,
        "Content-Type": "application/json",
    }
