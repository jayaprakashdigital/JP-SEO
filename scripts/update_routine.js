const { Client } = require('/usr/local/lib/node_modules/paperclipai/node_modules/pg');

const client = new Client({
  host: 'localhost',
  port: 54329,
  user: 'paperclip',
  password: 'paperclip',
  database: 'paperclip'
});

const newDescription = `## Daily Keyword Ranking Check — drshivdiggikar.com

MANDATORY: This task is ONLY complete when you have (1) done real web searches, (2) called the tool **jay.seo-rankings:seo_update_rankings**, and (3) posted a report. Do NOT mark done before all three steps.

---

### STEP 1 — Search Google for ALL 15 keywords

For each keyword, search Google and find the organic position of drshivdiggikar.com.
Count ONLY organic results (1, 2, 3...). Skip ads.
- Found -> record position
- Not found in top 20 -> position = 0

Keywords:
1. neonatologist in bangalore
2. neonatologist whitefield bangalore
3. best neonatologist bangalore
4. nicu specialist bangalore
5. dr shiv diggikar
6. pediatrician whitefield bangalore
7. premature baby specialist bangalore
8. newborn specialist whitefield
9. neonatologist medicover bangalore
10. neonatal intensive care bangalore
11. neonatal jaundice treatment bangalore
12. pediatrician hoodi bangalore
13. best nicu hospital whitefield
14. frcpch doctor bangalore
15. neonatologist near me bangalore

---

### STEP 2 — Call jay.seo-rankings:seo_update_rankings (REQUIRED)

After getting positions, call the tool **jay.seo-rankings:seo_update_rankings** with:
- date: today's date (YYYY-MM-DD)
- rankings: array of { keyword, position }

This updates the dashboard. DO NOT SKIP THIS.

---

### STEP 3 — Post ranking report

Comment with the ranking table and summary.`;

async function run() {
  await client.connect();
  
  const routineId = '83bdf116-b8de-415e-b1fd-257756e351b8';
  
  await client.query('UPDATE routines SET description = $1 WHERE id = $2', [newDescription, routineId]);
  
  // Also update latest revision snapshot
  const res = await client.query('SELECT latest_revision_id FROM routines WHERE id = $1', [routineId]);
  const revisionId = res.rows[0].latest_revision_id;
  
  if (revisionId) {
    const revRes = await client.query('SELECT snapshot FROM routine_revisions WHERE id = $1', [revisionId]);
    const snapshot = revRes.rows[0].snapshot;
    snapshot.description = newDescription;
    await client.query('UPDATE routine_revisions SET description = $1, snapshot = $2 WHERE id = $3', [newDescription, JSON.stringify(snapshot), revisionId]);
  }
  
  console.log('Successfully updated routine description in DB');
  await client.end();
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
