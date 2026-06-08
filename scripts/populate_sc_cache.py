"""
Query GSC using the user's OAuth token (has real data in https://drshivdiggikar.com/)
and write SerpBear's cache file directly so the UI shows real data immediately.
"""
import json, requests, urllib.parse, datetime
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request

# Load user OAuth token
with open("webmasters_token.json") as f:
    tok = json.load(f)

creds = Credentials(
    token=tok.get("access_token"),
    refresh_token=tok.get("refresh_token"),
    token_uri="https://oauth2.googleapis.com/token",
    client_id="YOUR_GOOGLE_CLIENT_ID",
    client_secret="YOUR_GOOGLE_CLIENT_SECRET",
    scopes=["https://www.googleapis.com/auth/webmasters.readonly"],
)

# Refresh token to get fresh access token
auth_req = Request()
if not creds.valid:
    creds.refresh(auth_req)

SITE_URL  = "https://drshivdiggikar.com/"
PROJECT   = "serpbear-fresh-data"
DOMAIN    = "drshivdiggikar.com"
CACHE_FILE = f"/var/lib/docker/volumes/serpbear-e7gi_serpbear_data/_data/SC_{DOMAIN}.json"
ENC_SITE  = urllib.parse.quote(SITE_URL, safe="")

BASE = f"https://www.googleapis.com/webmasters/v3/sites/{ENC_SITE}/searchAnalytics/query"

def hdr():
    if not creds.valid:
        creds.refresh(auth_req)
    return {
        "Authorization": f"Bearer {creds.token}",
        "x-goog-user-project": PROJECT,
        "Content-Type": "application/json",
    }

today = datetime.date.today()

def query(days, dimensions, extra=None):
    start = today - datetime.timedelta(days=days)
    body = {
        "startDate": str(start),
        "endDate": str(today),
        "dimensions": dimensions,
        
        "rowLimit": 1000,
    }
    if extra:
        body.update(extra)
    r = requests.post(BASE, headers=hdr(), json=body)
    if r.status_code != 200:
        print(f"  Error {r.status_code}: {r.text[:200]}")
        return []
    return r.json().get("rows", [])

def parse_rows(rows, domain):
    """Convert raw GSC rows to SerpBear format."""
    result = []
    for row in rows:
        keys = row.get("keys", [])
        entry = {
            "keys": keys,
            "clicks": row.get("clicks", 0),
            "impressions": row.get("impressions", 0),
            "ctr": (row.get("ctr", 0)) * 100,
            "position": row.get("position", 0),
        }
        # SerpBear expects: keyword, device, country, page
        if len(keys) >= 4:
            entry["keyword"] = keys[0]
            entry["device"]  = keys[1]
            entry["country"] = keys[2]
            entry["page"]    = keys[3]
        result.append(entry)
    return result

print("Querying GSC for drshivdiggikar.com...")

dims = ["query", "device", "country", "page"]

three_days_raw  = query(3, dims)
seven_days_raw  = query(7, dims)
thirty_days_raw = query(30, dims)
stats_raw       = query(30, ["date"])

three_days  = parse_rows(three_days_raw, DOMAIN)
seven_days  = parse_rows(seven_days_raw, DOMAIN)
thirty_days = parse_rows(thirty_days_raw, DOMAIN)

# Stats: date-level clicks/impressions
stats = []
for row in stats_raw:
    stats.append({
        "date": row["keys"][0],
        "clicks": row.get("clicks", 0),
        "impressions": row.get("impressions", 0),
        "ctr": row.get("ctr", 0) * 100,
        "position": row.get("position", 0),
    })

print(f"  3 days:  {len(three_days)} rows")
print(f"  7 days:  {len(seven_days)} rows")
print(f"  30 days: {len(thirty_days)} rows")
print(f"  stats:   {len(stats)} date points")

cache = {
    "threeDays":  three_days,
    "sevenDays":  seven_days,
    "thirtyDays": thirty_days,
    "lastFetched": datetime.datetime.utcnow().isoformat() + "Z",
    "lastFetchError": "",
    "stats": stats,
}

with open(CACHE_FILE, "w") as f:
    json.dump(cache, f)

print(f"\nCache written to {CACHE_FILE}")

# Quick summary
total_clicks = sum(s["clicks"] for s in stats)
total_impressions = sum(s["impressions"] for s in stats)
print(f"30-day totals: {total_clicks} clicks, {total_impressions} impressions")
if stats:
    print(f"Date range: {stats[0]['date']} → {stats[-1]['date']}")
