const { Client } = require('/usr/local/lib/node_modules/paperclipai/node_modules/pg');
const crypto = require('crypto');

const client = new Client({
  host: 'localhost',
  port: 54329,
  user: 'paperclip',
  password: 'paperclip',
  database: 'paperclip'
});

const manifest = {
  id: "jay.serpbear",
  displayName: "SerpBear Integration",
  description: "Manage SerpBear domains and keywords directly from Paperclip.",
  version: "1.0.0",
  apiVersion: 1,
  author: "JAY",
  categories: ["automation", "seo"],
  capabilities: ["agent.tools.register", "plugin.state.read", "plugin.state.write"],
  entrypoints: { worker: "./dist/worker.js" },
  tools: [
    {
      name: "serpbear_list_domains",
      displayName: "List SerpBear Domains",
      description: "List all domains tracked in SerpBear.",
      parametersSchema: { type: "object", properties: {} }
    },
    {
      name: "serpbear_add_keywords",
      displayName: "Add SerpBear Keywords",
      description: "Add keywords to a domain in SerpBear.",
      parametersSchema: {
        type: "object",
        required: ["domain", "keywords"],
        properties: {
          domain: { type: "string", description: "The domain to add keywords to (e.g., drshivdiggikar.com)" },
          keywords: { type: "array", items: { type: "string" }, description: "List of keywords to track" },
          device: { type: "string", enum: ["desktop", "mobile"], default: "desktop" },
          country: { type: "string", default: "in" }
        }
      }
    },
    {
      name: "serpbear_get_rankings",
      displayName: "Get SerpBear Rankings",
      description: "Get current keyword rankings for a domain from SerpBear.",
      parametersSchema: {
        type: "object",
        required: ["domain"],
        properties: {
          domain: { type: "string", description: "The domain to get rankings for" }
        }
      }
    },
    {
      name: "serpbear_trigger_scrape",
      displayName: "Trigger SerpBear Scrape",
      description: "Trigger a manual scrape for all keywords of a domain in SerpBear.",
      parametersSchema: {
        type: "object",
        required: ["domain"],
        properties: {
          domain: { type: "string", description: "The domain to scrape" }
        }
      }
    }
  ]
};

async function run() {
  await client.connect();
  
  const pluginId = crypto.randomUUID();
  const pluginKey = "jay.serpbear";
  const packageName = "@jay/serpbear-plugin";
  const packagePath = "/paperclip/serpbear-plugin";
  const version = "1.0.0";
  
  await client.query('DELETE FROM plugins WHERE plugin_key = $1', [pluginKey]);
  
  await client.query(`
    INSERT INTO plugins (id, plugin_key, package_name, package_path, version, api_version, categories, manifest_json, status, install_order, installed_at, updated_at)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
  `, [
    pluginId,
    pluginKey,
    packageName,
    packagePath,
    version,
    1,
    JSON.stringify(manifest.categories),
    JSON.stringify(manifest),
    'ready',
    100
  ]);
  
  console.log('Successfully registered SerpBear plugin in DB');
  await client.end();
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
