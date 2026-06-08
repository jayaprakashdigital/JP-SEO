const { Client } = require('/usr/local/lib/node_modules/paperclipai/node_modules/pg');

const KEYWORDS = {
  'neonatologist in bangalore': 'primary',
  'neonatologist whitefield bangalore': 'primary',
  'best neonatologist bangalore': 'primary',
  'nicu specialist bangalore': 'primary',
  'dr shiv diggikar': 'primary',
  'pediatrician whitefield bangalore': 'secondary',
  'premature baby specialist bangalore': 'secondary',
  'newborn specialist whitefield': 'secondary',
  'neonatologist medicover bangalore': 'secondary',
  'neonatal intensive care bangalore': 'secondary',
  'neonatal jaundice treatment bangalore': 'secondary',
  'pediatrician hoodi bangalore': 'secondary',
  'best nicu hospital whitefield': 'longtail',
  'frcpch doctor bangalore': 'longtail',
  'neonatologist near me bangalore': 'longtail',
};

const rankings = [
  { keyword: 'neonatologist in bangalore', position: 1 },
  { keyword: 'neonatologist whitefield bangalore', position: 1 },
  { keyword: 'best neonatologist bangalore', position: 10 },
  { keyword: 'nicu specialist bangalore', position: 1 },
  { keyword: 'dr shiv diggikar', position: 1 },
  { keyword: 'pediatrician whitefield bangalore', position: 0 },
  { keyword: 'premature baby specialist bangalore', position: 9 },
  { keyword: 'newborn specialist whitefield', position: 10 },
  { keyword: 'neonatologist medicover bangalore', position: 1 },
  { keyword: 'neonatal intensive care bangalore', position: 7 },
  { keyword: 'neonatal jaundice treatment bangalore', position: 0 },
  { keyword: 'pediatrician hoodi bangalore', position: 9 },
  { keyword: 'best nicu hospital whitefield', position: 3 },
  { keyword: 'frcpch doctor bangalore', position: 2 },
  { keyword: 'neonatologist near me bangalore', position: 4 }
];

const today = '2026-06-04';
const STATE_KEY = 'rankings_v1';
const companyId = '2859f79a-279b-474e-98c7-1a9d93e0f5cd';
const pluginId = 'f20f0c7c-9e0b-449e-8a80-ec12c3a3d7a0';

async function run() {
  const client = new Client({
    host: 'localhost',
    port: 54329,
    user: 'paperclip',
    password: 'paperclip',
    database: 'paperclip'
  });

  await client.connect();

  const entries = rankings.map(r => ({
    date: today,
    keyword: r.keyword,
    group: KEYWORDS[r.keyword] || 'secondary',
    position: r.position,
    recordedAt: new Date().toISOString()
  }));

  const store = {
    entries: entries,
    lastUpdated: today
  };

  await client.query('DELETE FROM plugin_state WHERE plugin_id = $1 AND state_key = $2 AND scope_id = $3', [pluginId, STATE_KEY, companyId]);
  await client.query('INSERT INTO plugin_state (plugin_id, scope_kind, scope_id, state_key, value_json) VALUES ($1, $2, $3, $4, $5)', 
    [pluginId, 'company', companyId, STATE_KEY, JSON.stringify(store)]);

  console.log('Successfully injected ranking data for', today);
  await client.end();
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
