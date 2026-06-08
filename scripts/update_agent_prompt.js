const { Client } = require('/usr/local/lib/node_modules/paperclipai/node_modules/pg');
const fs = require('fs');

const client = new Client({
  host: 'localhost',
  port: 54329,
  user: 'paperclip',
  password: 'paperclip',
  database: 'paperclip'
});

async function run() {
  await client.connect();
  const prompt = fs.readFileSync('/tmp/SEO_AGENT_SYSTEM_PROMPT.md', 'utf8');
  
  // Get current config
  const res = await client.query('SELECT adapter_config FROM agents WHERE id = $1', ['fe536096-f133-42be-9cfc-2f8b362986c3']);
  const config = res.rows[0].adapter_config;
  
  // Update systemPrompt
  config.systemPrompt = prompt;
  
  await client.query('UPDATE agents SET adapter_config = $1 WHERE id = $2', [JSON.stringify(config), 'fe536096-f133-42be-9cfc-2f8b362986c3']);
  
  console.log('Successfully updated agent system prompt in DB');
  await client.end();
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
