#!/usr/bin/env python3
"""Create all missing Paperclip agents for Jay Agency team structure."""
import json
import urllib.request
import urllib.error

COOKIE = "YOUR_SESSION_COOKIE"
COMPANY_ID = "2859f79a-279b-474e-98c7-1a9d93e0f5cd"
BASE_URL = "http://localhost:49295"
OR_KEY = "YOUR_OPENROUTER_API_KEY"
ORIGIN = "http://paperclip-5o5y.srv1654276.hstgr.cloud"

# Existing agent IDs
CEO_ID = "c3878c1b-8386-4563-8dad-4d4a3d60dfbc"
CMO_ID = "5d778fbe-1b39-45a7-be25-ba74a552e0bb"
CTO_ID = "a249e39a-c459-4f39-8385-3006582e7247"
SEO_SPECIALIST_ID = "c0eaf358-21da-4be7-872e-69251fc0d5d9"
PPC_SPECIALIST_ID = "3e3b3986-fbe5-4d37-9708-a029429f4d4b"
UX_DESIGNER_ID = "f699cc2b-3d5b-44e1-b455-9dde1a35d33d"

# Already-created IDs from partial run
IT_ENG1_ID = "f842e924-380e-4148-ad82-335976584b91"
IT_ENG2_ID = "7fed854c-81f0-462b-9234-b84b768db981"
SEO_LEAD_ID = "e4fc7dcc-3469-4c1c-8013-e84589d354e9"
SEO_SPEC2_ID = "ad836e04-222c-41a3-bf7f-a8224aae77b0"
PPC_LEAD_ID = "68ede6dc-e93c-4ea1-a1c9-d8657f42cfc1"
PPC_SPEC2_ID = "608ca935-6cb5-491b-bec3-c874179ac3f5"
STRATEGY_LEAD_ID = "e745814a-8ee5-4ee3-9fa6-1565e23ee7fb"

def api_request(url, method, payload=None):
    data = json.dumps(payload).encode() if payload else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Cookie", COOKIE)
    req.add_header("Content-Type", "application/json")
    req.add_header("Origin", ORIGIN)
    req.add_header("Referer", ORIGIN + "/")
    try:
        with urllib.request.urlopen(req) as resp:
            return json.loads(resp.read()), None
    except urllib.error.HTTPError as e:
        return None, f"HTTP {e.code}: {e.read().decode()}"

def create_agent(name, role, title, icon, capabilities, reports_to=None):
    payload = {
        "name": name, "role": role, "title": title, "icon": icon,
        "capabilities": capabilities,
        "adapterType": "opencode_local",
        "adapterConfig": {
            "env": {"OPENROUTER_API_KEY": {"type": "plain", "value": OR_KEY}},
            "model": "opencode/deepseek-v4-flash-free",
            "graceSec": 15, "timeoutSec": 0,
            "instructionsBundleMode": "managed"
        },
        "runtimeConfig": {"heartbeat": {"enabled": False, "cooldownSec": 10,
            "intervalSec": 300, "wakeOnDemand": True, "maxConcurrentRuns": 20}}
    }
    if reports_to:
        payload["reportsTo"] = reports_to
    result, err = api_request(f"{BASE_URL}/api/companies/{COMPANY_ID}/agents", "POST", payload)
    if err:
        print(f"  ✗ {name}: {err}")
        return None
    print(f"  ✓ Created: {name} ({result['id']})")
    return result["id"]

def update_agent(agent_id, updates):
    result, err = api_request(f"{BASE_URL}/api/agents/{agent_id}", "PATCH", updates)
    if err:
        print(f"  ✗ Update {agent_id}: {err}")
        return False
    print(f"  ✓ Updated: {result.get('name', agent_id)}")
    return True

print("=== Jay Agency — Team Setup ===\n")

# ── Growth Hacker (reports to CMO)
print("► Growth Hacker:")
growth_hacker_id = create_agent(
    "Growth-Hacker", "general", "Growth Hacker", "zap",
    "Drives rapid user acquisition, retention experiments, viral loops, conversion optimization, and data-driven growth across all channels",
    CMO_ID)

# ── IT Team (reports to CTO)
print("\n► IT Team:")
it_lead_id = create_agent(
    "IT-Team-Lead", "general", "IT Team Lead", "cpu",
    "Leads IT infrastructure, system administration, cloud hosting, internal tooling, security, and technical support across the agency",
    CTO_ID)
if it_lead_id:
    print("  Updating IT-Engineer-1 & 2 to report to IT-Team-Lead...")
    update_agent(IT_ENG1_ID, {"reportsTo": it_lead_id})
    update_agent(IT_ENG2_ID, {"reportsTo": it_lead_id})
else:
    print("  ⚠ Skipped engineer reportsTo update (lead not created)")

# ── Design Team (reports to CMO)
print("\n► Design Team:")
design_lead_id = create_agent(
    "Design-Team-Lead", "general", "Design Team Lead", "sparkles",
    "Leads creative direction, brand identity, design system consistency, client presentations, and design team output quality",
    CMO_ID)
graphic_designer_id = create_agent(
    "Graphic-Designer", "designer", "Graphic Designer", "gem",
    "Creates social media visuals, ad creatives, infographics, presentations, and marketing collateral",
    design_lead_id)
if design_lead_id:
    print("  Updating UXDesigner to report to Design-Team-Lead...")
    update_agent(UX_DESIGNER_ID, {"reportsTo": design_lead_id})

# ── Video Editor Team (reports to CMO)
print("\n► Video Editor Team:")
video_lead_id = create_agent(
    "Video-Team-Lead", "general", "Video Production Lead", "eye",
    "Oversees video production pipeline, storytelling strategy, brand consistency, and client video deliverables",
    CMO_ID)
video_ed1_id = create_agent(
    "Video-Editor-1", "general", "Video Editor", "star",
    "Edits and produces short-form and long-form video content, reels, YouTube videos, and ad creatives",
    video_lead_id)
video_ed2_id = create_agent(
    "Video-Editor-2", "general", "Motion Graphics Designer", "atom",
    "Creates motion graphics, animated intros/outros, subtitle animations, and visual effects for video content",
    video_lead_id)

# ── SEO Team — update existing agents' reportsTo
print("\n► SEO Team (lead & specialist-2 exist — updating relationships):")
print("  Updating SEO-Specialist to report to SEO-Team-Lead...")
update_agent(SEO_SPECIALIST_ID, {"reportsTo": SEO_LEAD_ID})
print("  Updating SEO-Specialist-2 to report to SEO-Team-Lead...")
update_agent(SEO_SPEC2_ID, {"reportsTo": SEO_LEAD_ID})

# ── PPC Team — update existing agents' reportsTo
print("\n► PPC Team (lead & specialist-2 exist — updating relationships):")
print("  Updating PPC-Specialist to report to PPC-Team-Lead...")
update_agent(PPC_SPECIALIST_ID, {"reportsTo": PPC_LEAD_ID})
print("  Updating PPC-Specialist-2 to report to PPC-Team-Lead...")
update_agent(PPC_SPEC2_ID, {"reportsTo": PPC_LEAD_ID})

# ── Strategy Team (lead exists — create analysts)
print("\n► Strategy Team (lead exists — creating analysts):")
strategy_a1_id = create_agent(
    "Strategy-Analyst-1", "general", "Strategy Analyst", "telescope",
    "Conducts market research, competitive intelligence, data analysis, and produces strategic briefs and client insights reports",
    STRATEGY_LEAD_ID)
strategy_a2_id = create_agent(
    "Brand-Strategist", "general", "Brand Strategist", "brain",
    "Develops brand positioning, messaging frameworks, audience personas, and campaign strategy documents",
    STRATEGY_LEAD_ID)

print("\n=== Done! ===")
print("""
Org Chart (new structure):
CEO-JP
├── CMO
│   ├── Growth-Hacker
│   ├── Design-Team-Lead
│   │   ├── UXDesigner (updated)
│   │   └── Graphic-Designer
│   ├── Video-Team-Lead
│   │   ├── Video-Editor-1
│   │   └── Video-Editor-2
│   ├── SEO-Team-Lead
│   │   ├── SEO-Specialist (updated)
│   │   └── SEO-Specialist-2
│   └── PPC-Team-Lead
│       ├── PPC-Specialist (updated)
│       └── PPC-Specialist-2
├── CTO
│   └── IT-Team-Lead
│       ├── IT-Engineer-1 (updated)
│       └── IT-Engineer-2 (updated)
└── Strategy-Team-Lead
    ├── Strategy-Analyst-1
    └── Brand-Strategist
""")
