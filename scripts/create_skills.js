const http = require('http');

const COOKIE = "paperclip-default.session_token=JPUzkMYZyW3Jj8oGIDBgMiwiu9NqBV8e.uptFcfjg%2BWmqqGZVnQCHatJCEQ0sXkA2lfLm2nsLr1I%3D";
const BASE = "http://localhost:3100";
const COMPANY = "2859f79a-279b-474e-98c7-1a9d93e0f5cd";

const skills = [
  {
    name: "Doctor Profile & Reputation Management",
    description: "Manage and optimize Dr. Shiv Diggikar's online presence across doctor listing platforms (Practo, Lybrate, 1mg, etc.), monitor and respond to patient reviews, build positive reputation signals, manage ratings, handle negative feedback professionally, and ensure consistent NAP (Name, Address, Phone) across all directories.",
    slug: "doctor-profile-reputation",
  },
  {
    name: "Medical Blog & Content SEO",
    description: "SEO-optimized medical content creation for Dr. Shiv Diggikar's blog. Includes topic research based on patient search intent, SEO-friendly medical article writing with proper H1-H6 structure, meta descriptions, internal linking, medical citation best practices, readability optimization for layperson understanding, and content gap analysis.",
    slug: "medical-blog-content-seo",
  },
  {
    name: "Healthcare Schema & Technical SEO",
    description: "Technical SEO for Dr. Shiv Diggikar's digital presence: implement medical schema markup (Physician, MedicalWebPage, HealthTopic, FAQ, Article), structured data optimization for rich snippets, site speed optimization, mobile-first indexing compliance, core web vitals monitoring, XML sitemap management, and crawl budget optimization.",
    slug: "healthcare-schema-technical-seo",
  },
  {
    name: "Medical Competitor & Market Analysis",
    description: "Competitive analysis for Dr. Shiv Diggikar's niche: monitor competitor doctors and hospital SEO strategies, analyze their keyword targeting, backlink profiles, content strategies, social presence, and patient acquisition funnels. Produce actionable gap analysis and strategic recommendations for market positioning and authority building.",
    slug: "medical-competitor-analysis",
  },
];

async function post(path, body) {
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
        try {
          resolve(JSON.parse(body));
        } catch {
          resolve({ error: body });
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function main() {
  for (const skill of skills) {
    console.log(`Creating: ${skill.name}...`);
    try {
      const result = await post(`/api/companies/${COMPANY}/skills`, {
        name: skill.name,
        description: skill.description,
        slug: skill.slug,
      });
      if (result.key) {
        console.log(`  ✓ Created: ${result.key}`);
      } else if (result.error) {
        console.log(`  ✗ Error: ${result.error}`);
      } else {
        console.log(`  ✓ Done: ${JSON.stringify(result).slice(0, 100)}`);
      }
    } catch (e) {
      console.log(`  ✗ Error: ${e.message}`);
    }
  }
  console.log('\nDone creating skills.');
}

main();
