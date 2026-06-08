const http = require('http');

const COOKIE = "paperclip-default.session_token=JPUzkMYZyW3Jj8oGIDBgMiwiu9NqBV8e.uptFcfjg%2BWmqqGZVnQCHatJCEQ0sXkA2lfLm2nsLr1I%3D";
const COMPANY = "2859f79a-279b-474e-98c7-1a9d93e0f5cd";
const SKILL_PREFIX = `company/${COMPANY}/`;

// All medical SEO skills
const medSeoSkills = [
  'medical-seo-keyword-research',
  'doctor-profile-reputation',
  'medical-blog-content-seo',
  'local-seo-gbp-management',
  'healthcare-schema-technical-seo',
  'medical-competitor-analysis',
];

const fullSkillKeys = medSeoSkills.map(s => SKILL_PREFIX + s);

// Also keep existing general SEO skill
fullSkillKeys.push(SKILL_PREFIX + 'seo-marketing');

// SEO agents to configure
const agents = [
  {
    id: 'c0eaf358-21da-4be7-872e-69251fc0d5d9',
    name: 'SEO-Specialist',
    heartbeat: { enabled: true, cooldownSec: 10, intervalSec: 300, wakeOnDemand: true, maxConcurrentRuns: 3 },
  },
  {
    id: 'e4fc7dcc-3469-4c1c-8013-e84589d354e9',
    name: 'SEO-Team-Lead',
    heartbeat: { enabled: true, cooldownSec: 10, intervalSec: 300, wakeOnDemand: true, maxConcurrentRuns: 4 },
  },
  {
    id: 'ad836e04-222c-41a3-bf7f-a8224aae77b0',
    name: 'SEO-Specialist-2',
    heartbeat: { enabled: true, cooldownSec: 10, intervalSec: 300, wakeOnDemand: true, maxConcurrentRuns: 3 },
  },
];

function post(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const options = {
      hostname: 'localhost',
      port: 3100,
      path,
      method: 'POST',
      headers: {
        'Cookie': COOKIE,
        'Content-Type': 'application/json',
        'Origin': 'http://paperclip-5o5y.srv1654276.hstgr.cloud',
        'Content-Length': Buffer.byteLength(data),
      },
    };
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(body)); }
        catch { resolve({ error: body, statusCode: res.statusCode }); }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function patch(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const options = {
      hostname: 'localhost',
      port: 3100,
      path,
      method: 'PATCH',
      headers: {
        'Cookie': COOKIE,
        'Content-Type': 'application/json',
        'Origin': 'http://paperclip-5o5y.srv1654276.hstgr.cloud',
        'Content-Length': Buffer.byteLength(data),
      },
    };
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(body)); }
        catch { resolve({ error: body, statusCode: res.statusCode }); }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function main() {
  for (const agent of agents) {
    console.log(`\n=== ${agent.name} (${agent.id.slice(0, 12)}...) ===`);

    // Step 1: Sync skills
    console.log(`  Syncing ${medSeoSkills.length + 1} skills...`);
    const skillResult = await post(`/api/agents/${agent.id}/skills/sync`, {
      desiredSkills: fullSkillKeys,
    });
    if (skillResult.error) {
      console.log(`  ✗ Skill sync failed: ${skillResult.error?.slice(0, 100) ?? JSON.stringify(skillResult)}`);
    } else {
      console.log(`  ✓ Skills synced successfully`);
    }

    // Step 2: Enable heartbeat
    console.log(`  Enabling heartbeat...`);
    const hbResult = await patch(`/api/agents/${agent.id}`, {
      runtimeConfig: { heartbeat: agent.heartbeat },
    });
    if (hbResult.error) {
      console.log(`  ✗ Heartbeat failed: ${hbResult.error?.slice(0, 100) ?? JSON.stringify(hbResult)}`);
    } else {
      const hb = hbResult.runtimeConfig?.heartbeat ?? {};
      console.log(`  ✓ Heartbeat ON | Max runs: ${hb.maxConcurrentRuns ?? '?'}`);
    }
  }

  console.log('\n✅ SEO agents configured for DrShivDiggikar!');
}

main();
