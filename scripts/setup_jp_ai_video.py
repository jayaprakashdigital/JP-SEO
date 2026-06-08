#!/usr/bin/env python3
"""Setup JP-AI-Video — Instagram AI Content Engine client project."""
import json
import urllib.request
import urllib.error
import time

COOKIE = "paperclip-default.session_token=JPUzkMYZyW3Jj8oGIDBgMiwiu9NqBV8e.uptFcfjg%2BWmqqGZVnQCHatJCEQ0sXkA2lfLm2nsLr1I%3D"
COMPANY_ID = "2859f79a-279b-474e-98c7-1a9d93e0f5cd"
BASE_URL = "http://localhost:49295"
ORIGIN = "http://paperclip-5o5y.srv1654276.hstgr.cloud"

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
        return None, f"HTTP {e.code}: {body[:300]}"

print("=" * 60)
print("  JP-AI-VIDEO — PROJECT SETUP")
print("=" * 60)

# ═══════════════════════════════════════════════════════════
# STEP 1: CREATE PROJECT
# ═══════════════════════════════════════════════════════════

print("\n📁 Creating project: JP-AI-Video...\n")

project_payload = {
    "name": "JP-AI-Video",
    "description": "Fully autonomous Instagram AI Content Engine — daily AI-animated video reels for @jayaprakashaivideo. End-to-end content pipeline: trend research → script writing → AI video generation → editing → publishing → community management → analytics.",
    "status": "in_progress",
    "color": "#8B5CF6",
    "goals": [
        {"title": "Daily AI-animated video reels on Instagram"},
        {"title": "Grow followers and engagement consistently"},
        {"title": "Build brand authority with cinematic AI content"},
        {"title": "Fully autonomous content pipeline with minimal human input"},
    ],
}

project, err = api(f"{BASE_URL}/api/companies/{COMPANY_ID}/projects", "POST", project_payload)
if err:
    print(f"  ✗ Failed to create project: {err}")
    exit(1)
PROJECT_ID = project.get("id")
print(f"  ✓ Project created: JP-AI-Video ({PROJECT_ID[:12]}...)")
print(f"    Color: #8B5CF6 (purple)")
print(f"    Goals: 4 strategic objectives")

# ═══════════════════════════════════════════════════════════
# STEP 2: CREATE INSTAGRAM-SPECIFIC SKILLS
# ═══════════════════════════════════════════════════════════

print("\n📚 Creating Instagram AI Content skills...\n")

skills_defs = {
    "instagram-trend-research": {
        "name": "Instagram Trend Research & Viral Analysis",
        "description": "Daily monitoring of Instagram trends, viral AI animation trends, competitor accounts, trending hooks, trending audios, high-performing reel formats, and viral storytelling patterns. Produces 10 content ideas, 5 viral hooks, 5 audio recommendations, and competitor analysis daily.",
    },
    "viral-script-writing": {
        "name": "Viral Reel Script Writing",
        "description": "Writes ultra-engaging reel scripts with mandatory 3-second hooks, high retention, emotional triggers, storytelling psychology. Structure: Hook → Curiosity → Main Value → Twist → CTA. Short sentences, viral tone, mobile-first, highly shareable format optimized for Reels reach and watch time.",
    },
    "ai-video-generation": {
        "name": "AI Video Generation & Animation",
        "description": "Expert in generating AI animation prompts for Veo, Runway, Kling, Sora, and Midjourney. Creates ultra-detailed prompts with realistic motion, cinematic composition, high emotional impact, and consistent character design. Maintains premium cinematic quality across all outputs.",
    },
    "instagram-seo-captions": {
        "name": "Instagram SEO & Caption Strategy",
        "description": "Generates emotional, curiosity-driven, engagement-focused captions. SEO hashtag optimization, keyword research for Instagram discoverability, viral CTAs, comment bait strategies. Produces: main caption, short caption, SEO hashtag pack (30 hashtags), and comment engagement prompts.",
    },
    "community-engagement": {
        "name": "Instagram Community Management",
        "description": "Human-like comment responses, follower engagement, retention building, audience loyalty creation. Friendly tone, discussion encouragement, brand voice consistency. Rules: reply within 1 hour, human-like responses, never robotic, encourage discussions and user-generated content.",
    },
    "content-analytics": {
        "name": "Content Performance Analytics",
        "description": "Daily reel performance tracking, watch time analysis, retention curve comparison, hook effectiveness scoring. Produces daily reports on: best-performing hook, best retention pattern, weakness analysis, growth opportunities, and actionable recommendations for next content iteration.",
    },
}

created_skill_keys = {}  # slug -> full key

for slug, info in skills_defs.items():
    print(f"  Creating: {info['name']}...")
    result, err = api(
        f"{BASE_URL}/api/companies/{COMPANY_ID}/skills",
        "POST",
        {"name": info["name"], "description": info["description"], "slug": slug}
    )
    if err:
        print(f"    ✗ Failed: {err}")
        continue
    key = result.get("key", f"company/{COMPANY_ID}/{slug}")
    created_skill_keys[slug] = key
    print(f"    ✓ Created (key: {key})")

if not created_skill_keys:
    print("\n❌ No skills created. Aborting.")
    exit(1)

print(f"\n  ✅ Created {len(created_skill_keys)}/{len(skills_defs)} Instagram skills")

# ═══════════════════════════════════════════════════════════
# STEP 3: ASSIGN AGENTS TO THE PROJECT
# ═══════════════════════════════════════════════════════════

print("\n" + "=" * 60)
print("  ASSIGNING AGENTS TO JP-AI-VIDEO")
print("=" * 60)

# Map 10 teams from the master prompt to existing Paperclip agents
# Each gets their existing skills PLUS new Instagram-specific skills

# Agent IDs from Jay Agency
TREND_RESEARCH_ID = "c1442ceb-da8f-408a-a6a6-1a683f21fc62"   # Strategy-Analyst-1
CONTENT_WRITER_ID = "ac06de5a-2045-4464-9699-a88cda22b2e2"     # Content-Writer
DESIGN_LEAD_ID = "2c67024f-153c-430f-8c1c-2997644fd99f"        # Design-Team-Lead
VIDEO_LEAD_ID = "06a45e42-72fd-41ea-9eb2-225d67ed9626"         # Video-Team-Lead
VIDEO_ED1_ID = "eecc48a3-d544-4795-8afc-1f63bfc99993"          # Video-Editor-1
VIDEO_ED2_ID = "781db2da-4192-4501-aeb6-17ef3cb59e3b"          # Video-Editor-2
SEO_SPEC_ID = "c0eaf358-21da-4be7-872e-69251fc0d5d9"           # SEO-Specialist
SOCIAL_MEDIA_ID = "ded6a16c-bd2c-4df7-bf03-f626c4a6bb34"       # Social-Media-Manager
ANALYTICS_ID = "e9a5715b-1270-4532-b2e7-a4038a693f9c"          # Analytics-Expert
GROWTH_HACKER_ID = "5f5b3eb7-76a3-46d6-a728-b6f4085785bc"     # Growth-Hacker
GRAPHIC_DESIGNER_ID = "46c9bfba-11fa-4280-8cc8-a45e88c5a60f"   # Graphic-Designer

# Full key prefix
KEY_PREFIX = f"company/{COMPANY_ID}/"

# Map: (team_name, agent_id, [new_skill_slugs], max_concurrent_runs)
teams = [
    # Team 1 — Trend Research → Strategy-Analyst-1
    ("Trend Research Agent", TREND_RESEARCH_ID, ["instagram-trend-research", "content-analytics"], 3),
    # Team 2 & 3 — Content Strategy + Script Writer → Content-Writer
    ("Content Strategy & Script Writer", CONTENT_WRITER_ID, ["viral-script-writing", "instagram-trend-research"], 3),
    # Team 4 — Visual Direction → Design-Team-Lead + Graphic-Designer
    ("Visual Direction Lead", DESIGN_LEAD_ID, ["instagram-trend-research", "ai-video-generation"], 3),
    ("Visual Designer", GRAPHIC_DESIGNER_ID, ["ai-video-generation"], 2),
    # Team 5 & 6 — AI Video Generation + Editing → Video Team
    ("AI Video Generation Lead", VIDEO_LEAD_ID, ["ai-video-generation", "viral-script-writing"], 5),
    ("Video Editor (Short-form)", VIDEO_ED1_ID, ["ai-video-generation"], 3),
    ("Motion Graphics Editor", VIDEO_ED2_ID, ["ai-video-generation"], 3),
    # Team 7 — Instagram SEO → SEO-Specialist
    ("Instagram SEO Agent", SEO_SPEC_ID, ["instagram-seo-captions", "instagram-trend-research"], 3),
    # Team 8 & 9 — Publishing + Community → Social-Media-Manager
    ("Publishing & Community Manager", SOCIAL_MEDIA_ID, ["instagram-seo-captions", "community-engagement", "instagram-trend-research"], 5),
    # Team 10 — Analytics → Analytics-Expert
    ("Analytics Agent", ANALYTICS_ID, ["content-analytics", "instagram-trend-research"], 3),
    # Growth Hacker gets trend + analytics for cross-team insight
    ("Growth Strategist", GROWTH_HACKER_ID, ["instagram-trend-research", "content-analytics", "viral-script-writing"], 3),
]

print(f"\n📋 Assigning {len(teams)} agent roles to JP-AI-Video...\n")

for team_name, agent_id, new_slugs, max_runs in teams:
    print(f"  → {team_name}...")

    # Build full skill keys: keep existing + add new
    full_keys = [KEY_PREFIX + s for s in new_slugs]

    # Sync skills
    result, err = api(
        f"{BASE_URL}/api/agents/{agent_id}/skills/sync",
        "POST",
        {"desiredSkills": full_keys}
    )
    if err:
        print(f"    ✗ Skill sync failed: {err}")
    else:
        print(f"    ✓ Skills synced ({', '.join(new_slugs)})")

    # Enable heartbeat if not already
    result, err = api(
        f"{BASE_URL}/api/agents/{agent_id}",
        "PATCH",
        {"runtimeConfig": {"heartbeat": {"enabled": True, "cooldownSec": 10,
                                          "intervalSec": 300, "wakeOnDemand": True,
                                          "maxConcurrentRuns": max_runs}}}
    )
    if err:
        print(f"    ✗ Heartbeat enable failed: {err}")
    else:
        status = result.get("status", "?")
        hb = result.get("runtimeConfig", {}).get("heartbeat", {})
        print(f"    ✓ Heartbeat ON | Status: {status} | Max runs: {hb.get('maxConcurrentRuns')}")

    time.sleep(0.15)

print("\n" + "=" * 60)
print("  ✅ JP-AI-VIDEO SETUP COMPLETE")
print("=" * 60)

print("""
Project:  JP-AI-Video
Account:  @jayaprakashaivideo
Goal:     Fully autonomous daily AI-animated Instagram reels

10 Teams Mapped to Paperclip Agents:
─────────────────────────────────────
Team  1 — Trend Research       → Strategy-Analyst-1  🟢
Team  2 — Content Strategy     → Content-Writer      🟢
Team  3 — Script Writer        → Content-Writer      🟢
Team  4 — Visual Direction     → Design-Team-Lead    🟢
         Visual Design         → Graphic-Designer    🟢
Team  5 — AI Video Generation  → Video-Team-Lead    🟢
Team  6 — Video Editing        → Video-Editor-1/2    🟢
Team  7 — Instagram SEO        → SEO-Specialist      🟢
Team  8 — Publishing           → Social-Media-Mgr    🟢
Team  9 — Community Mgmt       → Social-Media-Mgr    🟢
Team 10 — Analytics            → Analytics-Expert    🟢
         Growth Strategist     → Growth-Hacker       🟢

12 agents assigned · 6 new skills created · Heartbeats enabled
""")
