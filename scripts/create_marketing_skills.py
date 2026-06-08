#!/usr/bin/env python3
"""Create custom digital marketing skills for Jay Agency and assign to agents."""
import json
import urllib.request
import urllib.error
import time

COOKIE = "paperclip-default.session_token=JPUzkMYZyW3Jj8oGIDBgMiwiu9NqBV8e.uptFcfjg%2BWmqqGZVnQCHatJCEQ0sXkA2lfLm2nsLr1I%3D"
COMPANY_ID = "2859f79a-279b-474e-98c7-1a9d93e0f5cd"
BASE_URL = "http://localhost:49295"
ORIGIN = "http://paperclip-5o5y.srv1654276.hstgr.cloud"

# ── Agent IDs (from earlier setup) ──
CEO_ID = "c3878c1b-8386-4563-8dad-4d4a3d60dfbc"
CMO_ID = "5d778fbe-1b39-45a7-be25-ba74a552e0bb"
CTO_ID = "a249e39a-c459-4f39-8385-3006582e7247"

SEO_LEAD_ID = "e4fc7dcc-3469-4c1c-8013-e84589d354e9"
SEO_SPEC_ID = "c0eaf358-21da-4be7-872e-69251fc0d5d9"
SEO_SPEC2_ID = "ad836e04-222c-41a3-bf7f-a8224aae77b0"

PPC_LEAD_ID = "68ede6dc-e93c-4ea1-a1c9-d8657f42cfc1"
PPC_SPEC_ID = "3e3b3986-fbe5-4d37-9708-a029429f4d4b"
PPC_SPEC2_ID = "608ca935-6cb5-491b-bec3-c874179ac3f5"

STRATEGY_LEAD_ID = "e745814a-8ee5-4ee3-9fa6-1565e23ee7fb"
STRATEGY_A1_ID = "c1442ceb-da8f-408a-a6a6-1a683f21fc62"
BRAND_STRAT_ID = "1bcaeed9-d2f3-49cb-b932-1fa6fd9d0c8f"

SOCIAL_MEDIA_ID = "ded6a16c-bd2c-4df7-bf03-f626c4a6bb34"
ANALYTICS_ID = "e9a5715b-1270-4532-b2e7-a4038a693f9c"
CONTENT_WRITER_ID = "ac06de5a-2045-4464-9699-a88cda22b2e2"
EMAIL_MARKETING_ID = "54ab7a04-416f-4c51-bb39-095184871f45"
GROWTH_HACKER_ID = "5f5b3eb7-76a3-46d6-a728-b6f4085785bc"

DESIGN_LEAD_ID = "2c67024f-153c-430f-8c1c-2997644fd99f"
GRAPHIC_DESIGNER_ID = "46c9bfba-11fa-4280-8cc8-a45e88c5a60f"
UX_DESIGNER_ID = "f699cc2b-3d5b-44e1-b455-9dde1a35d33d"

VIDEO_LEAD_ID = "06a45e42-72fd-41ea-9eb2-225d67ed9626"
VIDEO_ED1_ID = "eecc48a3-d544-4795-8afc-1f63bfc99993"
VIDEO_ED2_ID = "781db2da-4192-4501-aeb6-17ef3cb59e3b"

headers = {
    "Cookie": COOKIE,
    "Content-Type": "application/json",
    "Origin": ORIGIN,
    "Referer": ORIGIN + "/",
}

def api_request(url, method, payload=None):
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

def create_skill(name, description, slug=None):
    """Create a custom skill in the company library."""
    payload = {
        "name": name,
        "description": description,
    }
    if slug:
        payload["slug"] = slug

    result, err = api_request(f"{BASE_URL}/api/companies/{COMPANY_ID}/skills", "POST", payload)
    if err:
        print(f"  ✗ Failed to create skill '{name}': {err}")
        return None
    skill_key = result.get("key", result.get("slug", "?"))
    print(f"  ✓ Created skill: {name} (key: {skill_key}, id: {result.get('id','?')[:12]}...)")
    return result

# Full skill keys (must use the full key format, not just slug)
FULL_KEYS = {
    "seo-marketing": "company/2859f79a-279b-474e-98c7-1a9d93e0f5cd/seo-marketing",
    "ppc-advertising": "company/2859f79a-279b-474e-98c7-1a9d93e0f5cd/ppc-advertising",
    "social-media-marketing": "company/2859f79a-279b-474e-98c7-1a9d93e0f5cd/social-media-marketing",
    "content-marketing": "company/2859f79a-279b-474e-98c7-1a9d93e0f5cd/content-marketing",
    "video-production": "company/2859f79a-279b-474e-98c7-1a9d93e0f5cd/video-production",
    "email-marketing": "company/2859f79a-279b-474e-98c7-1a9d93e0f5cd/email-marketing",
    "brand-strategy": "company/2859f79a-279b-474e-98c7-1a9d93e0f5cd/brand-strategy",
    "analytics-reporting": "company/2859f79a-279b-474e-98c7-1a9d93e0f5cd/analytics-reporting",
}

def sync_skills_to_agent(agent_name, agent_id, skill_slugs):
    """Attach skills to an agent via sync endpoint using full key format."""
    if not skill_slugs:
        print(f"  - Skipped {agent_name}: no skills to assign")
        return True
    # Convert slugs to full keys
    full_keys_list = [FULL_KEYS[s] for s in skill_slugs if s in FULL_KEYS]
    if not full_keys_list:
        print(f"  - Skipped {agent_name}: no valid skill keys found")
        return True
    # NOTE: The correct endpoint is /api/agents/:id/skills/sync (NOT under /api/companies/)
    result, err = api_request(
        f"{BASE_URL}/api/agents/{agent_id}/skills/sync",
        "POST",
        {"desiredSkills": full_keys_list}
    )
    if err:
        print(f"  ✗ Failed to assign skills to {agent_name}: {err}")
        return False
    # Just show the short names for readability
    short_names = [s.replace('company/', '').split('/')[-1] for s in full_keys_list]
    print(f"  ✓ {agent_name} ← {', '.join(short_names)}")
    return True

print("=" * 60)
print("  JAY AGENCY — Creating Custom Marketing Skills")
print("=" * 60)

# ═══════════════════════════════════════════════════════════
# STEP 1: CREATE SKILLS IN COMPANY LIBRARY
# ═══════════════════════════════════════════════════════════

print("\n📚 Creating skills in company library...\n")

skills_defs = {
    "seo-marketing": {
        "name": "SEO & Organic Marketing",
        "description": "Expert in search engine optimization, technical SEO audits, keyword research, on-page/off-page optimization, link building strategies, local SEO, and organic traffic growth. Knowledge of Google Search Console, SEMrush, Ahrefs, and SEO best practices.",
    },
    "ppc-advertising": {
        "name": "PPC & Paid Advertising",
        "description": "Expert in paid media across Google Ads, Meta Ads (Facebook/Instagram), LinkedIn Ads, and programmatic advertising. Specializes in campaign setup, keyword bidding, audience targeting, ad creative optimization, A/B testing, ROAS/ROI analysis, and budget management.",
    },
    "social-media-marketing": {
        "name": "Social Media Marketing",
        "description": "Expert in social media strategy, content calendar planning, community management, platform-specific content creation (Instagram, TikTok, LinkedIn, Twitter, Facebook), social listening, influencer marketing, engagement optimization, and social media analytics.",
    },
    "content-marketing": {
        "name": "Content Marketing & Copywriting",
        "description": "Expert in content strategy, blog writing, SEO-optimized copy, landing page copy, email copy, ad copy, brand storytelling, long-form content, ghostwriting, content repurposing, editorial planning, and brand voice development.",
    },
    "video-production": {
        "name": "Video Production & Editing",
        "description": "Expert in video production pipeline, short-form video (Reels, TikTok, Shorts), long-form content (YouTube, tutorials), motion graphics, animation, visual effects, color grading, audio editing, subtitle/animation overlays, and brand-consistent video storytelling.",
    },
    "email-marketing": {
        "name": "Email Marketing & Automation",
        "description": "Expert in email marketing strategy, list segmentation, drip campaigns, newsletter creation, automated workflows, A/B testing subject lines, deliverability optimization, triggered email sequences, and analytics using platforms like Mailchimp, Klaviyo, HubSpot.",
    },
    "brand-strategy": {
        "name": "Brand Strategy & Positioning",
        "description": "Expert in brand positioning, messaging frameworks, audience persona development, competitive analysis, market research, brand identity guidelines, tone of voice, campaign strategy, go-to-market planning, and strategic brief creation.",
    },
    "analytics-reporting": {
        "name": "Analytics & Performance Reporting",
        "description": "Expert in marketing analytics, GA4 configuration, campaign performance tracking, conversion tracking, multi-channel attribution, data visualization, dashboard creation, KPI definition, ROI analysis, A/B test design, and actionable insight generation.",
    },
}

created_skills = {}  # slug -> skill data

for slug, info in skills_defs.items():
    print(f"  Creating: {info['name']}...")
    result = create_skill(info["name"], info["description"], slug)
    if result:
        # The skill key is what we need for syncSkills
        skill_key = result.get("key", result.get("slug", slug))
        created_skills[slug] = skill_key

if not created_skills:
    print("\n❌ No skills were created. Aborting.")
    exit(1)

print(f"\n✅ Created {len(created_skills)}/{len(skills_defs)} skills successfully!")
print(f"   Skills: {', '.join(created_skills.values())}")

# ═══════════════════════════════════════════════════════════
# STEP 2: ASSIGN SKILLS TO AGENTS
# ═══════════════════════════════════════════════════════════

print("\n" + "=" * 60)
print("  JAY AGENCY — Assigning Skills to Agents")
print("=" * 60)

# Map skill slugs to their actual keys
skill_keys = created_skills

# Define which agents get which skills
# Format: (agent_name, agent_id, [skill_slugs])
agent_skill_assignments = [
    # ── SEO Team ──
    ("SEO-Team-Lead", SEO_LEAD_ID, ["seo-marketing", "analytics-reporting"]),
    ("SEO-Specialist", SEO_SPEC_ID, ["seo-marketing"]),
    ("SEO-Specialist-2", SEO_SPEC2_ID, ["seo-marketing"]),

    # ── PPC Team ──
    ("PPC-Team-Lead", PPC_LEAD_ID, ["ppc-advertising", "analytics-reporting"]),
    ("PPC-Specialist", PPC_SPEC_ID, ["ppc-advertising"]),
    ("PPC-Specialist-2", PPC_SPEC2_ID, ["ppc-advertising"]),

    # ── Social Media ──
    ("Social-Media-Manager", SOCIAL_MEDIA_ID, ["social-media-marketing", "content-marketing"]),

    # ── Content ──
    ("Content-Writer", CONTENT_WRITER_ID, ["content-marketing", "seo-marketing"]),

    # ── Video Team ──
    ("Video-Team-Lead", VIDEO_LEAD_ID, ["video-production"]),
    ("Video-Editor-1", VIDEO_ED1_ID, ["video-production"]),
    ("Video-Editor-2", VIDEO_ED2_ID, ["video-production"]),

    # ── Email Marketing ──
    ("Email-Marketing", EMAIL_MARKETING_ID, ["email-marketing", "content-marketing"]),

    # ── Brand Strategy Team ──
    ("Strategy-Team-Lead", STRATEGY_LEAD_ID, ["brand-strategy", "analytics-reporting"]),
    ("Strategy-Analyst-1", STRATEGY_A1_ID, ["brand-strategy", "analytics-reporting"]),
    ("Brand-Strategist", BRAND_STRAT_ID, ["brand-strategy", "content-marketing"]),

    # ── Analytics ──
    ("Analytics-Expert", ANALYTICS_ID, ["analytics-reporting", "seo-marketing", "ppc-advertising"]),

    # ── Growth Hacker (cross-functional) ──
    ("Growth-Hacker", GROWTH_HACKER_ID, ["seo-marketing", "ppc-advertising", "analytics-reporting", "social-media-marketing"]),

    # ── Design Team (design support for marketing) ──
    ("Design-Team-Lead", DESIGN_LEAD_ID, ["social-media-marketing", "brand-strategy"]),
    ("Graphic-Designer", GRAPHIC_DESIGNER_ID, ["social-media-marketing"]),
    ("UXDesigner", UX_DESIGNER_ID, ["brand-strategy"]),

    # ── CMO (oversight, all marketing skills) ──
    ("CMO", CMO_ID, list(skill_keys.keys())),
]

print(f"\n📋 Assigning skills to {len(agent_skill_assignments)} agents...\n")

success_count = 0
fail_count = 0
for agent_name, agent_id, slugs in agent_skill_assignments:
    # Pass slugs directly - sync_skills_to_agent will convert to full keys
    if sync_skills_to_agent(agent_name, agent_id, slugs):
        success_count += 1
    else:
        fail_count += 1
    time.sleep(0.2)  # Small delay to avoid overwhelming the API

print(f"\n{'=' * 60}")
print(f"  ✅ COMPLETE: {success_count} agents updated, {fail_count} failed")
print(f"  🎯 {len(created_skills)} custom marketing skills created")
print(f"  📊 {len(agent_skill_assignments)} agents have skills assigned")
print(f"{'=' * 60}")

print("""
Skills created:
  ├── SEO & Organic Marketing      → SEO team, Content, Analytics, Growth
  ├── PPC & Paid Advertising        → PPC team, Analytics, Growth
  ├── Social Media Marketing        → Social, Design team, Growth
  ├── Content Marketing & Copy      → Content, Email, Brand, Social
  ├── Video Production & Editing    → Video team
  ├── Email Marketing & Automation  → Email marketing
  ├── Brand Strategy & Positioning  → Strategy, Brand, Design lead, CMO
  └── Analytics & Reporting         → Analytics, SEO lead, PPC lead, Growth, Strategy

Teams covered: SEO, PPC, Social, Content, Video, Email, Strategy, Analytics,
               Design, Growth, and CMO oversight.
""")
