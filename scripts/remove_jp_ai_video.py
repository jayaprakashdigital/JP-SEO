#!/usr/bin/env python3
"""Remove JP-AI-Video project and all related issues from Paperclip."""
import json
import urllib.request
import urllib.error

COOKIE = "paperclip-default.session_token=JPUzkMYZyW3Jj8oGIDBgMiwiu9NqBV8e.uptFcfjg%2BWmqqGZVnQCHatJCEQ0sXkA2lfLm2nsLr1I%3D"
COMPANY_ID = "2859f79a-279b-474e-98c7-1a9d93e0f5cd"
BASE_URL = "http://localhost:49295"
ORIGIN = "http://paperclip-5o5y.srv1654276.hstgr.cloud"
PROJECT_ID = "b7745516-398b-49ac-aeb6-37839b9c9766"

headers = {
    "Cookie": COOKIE,
    "Content-Type": "application/json",
    "Origin": ORIGIN,
    "Referer": ORIGIN + "/",
}

def api(url, method, payload=None):
    data = json.dumps(payload).encode() if payload else None
    req = urllib.request.Request(url, data=data, method=method)
    for k, v in headers.items():
        req.add_header(k, v)
    try:
        with urllib.request.urlopen(req) as resp:
            body = resp.read().decode()
            return json.loads(body) if body else {}, None
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        return None, f"HTTP {e.code}: {body[:500]}"

print("=" * 60)
print("  REMOVING JP-AI-VIDEO PROJECT")
print("=" * 60)

# Step 1: Get all issues for this project
print("\n📋 Fetching issues for JP-AI-Video project...")
issues, err = api(f"{BASE_URL}/api/companies/{COMPANY_ID}/issues?projectId={PROJECT_ID}", "GET")
if err:
    print(f"  ✗ Failed to fetch issues: {err}")
    exit(1)

print(f"  Found {len(issues)} issues")

# Step 2: Cancel all issues (set status to cancelled + hiddenAt + null projectId)
print("\n🔄 Cancelling and unlinking all issues...")
for issue in issues:
    issue_id = issue["id"]
    identifier = issue.get("identifier", "unknown")
    print(f"  → Cancelling {identifier} ({issue_id[:12]}...)", end=" ")
    # Set projectId to null to break the FK constraint, plus cancel + hide
    result, err = api(f"{BASE_URL}/api/issues/{issue_id}", "PATCH", {
        "projectId": None,
        "status": "cancelled",
        "cancelledAt": "2026-05-26T10:00:00.000Z",
        "hiddenAt": "2026-05-26T10:00:00.000Z",
    })
    if err:
        print(f"✗ {err}")
    else:
        print("✓")

# Step 3: Delete the project
print("\n🗑️ Deleting JP-AI-Video project...")
result, err = api(f"{BASE_URL}/api/projects/{PROJECT_ID}", "DELETE")
if err:
    print(f"  ✗ {err}")
    exit(1)

print(f"  ✓ Project deleted successfully!")

# Step 4: Verify
print("\n🔍 Verifying project removal...")
projects, err = api(f"{BASE_URL}/api/companies/{COMPANY_ID}/projects", "GET")
if err:
    print(f"  ✗ Failed to list projects: {err}")
else:
    remaining = [p for p in projects if p["id"] == PROJECT_ID]
    if remaining:
        print(f"  ⚠ Project still exists?")
    else:
        print(f"  ✓ Project successfully removed! Only {len(projects)} project(s) remain.")

print("\n" + "=" * 60)
print("  DONE")
print("=" * 60)
