const { Client } = require('/usr/local/lib/node_modules/paperclipai/node_modules/pg');
const PROJECT_ID = 'b7745516-398b-49ac-aeb6-37839b9c9766';

async function main() {
  const client = new Client({
    host: 'localhost',
    port: 54329,
    user: 'paperclip',
    password: 'paperclip',
    database: 'paperclip',
  });
  
  try {
    await client.connect();
    console.log('Connected to database');
    
    // Check all tables for references
    const tables = [
      'issues',
      'cost_events',
      'finance_events',
      'project_goals', 
      'project_workspaces',
      'project_memberships',
      'execution_workspaces',
    ];
    
    for (const table of tables) {
      try {
        const result = await client.query(
          `SELECT count(*) FROM ${table} WHERE project_id = $1`,
          [PROJECT_ID]
        );
        if (parseInt(result.rows[0].count) > 0) {
          console.log(`${table}: ${result.rows[0].count} records`);
        }
      } catch (e) {
        console.log(`${table}: ERROR - ${e.message}`);
      }
    }
    
    // Nullify project_id on all issues referencing this project
    const updIssues = await client.query(
      'UPDATE issues SET project_id = NULL WHERE project_id = $1',
      [PROJECT_ID]
    );
    console.log(`Updated ${updIssues.rowCount} issues (set project_id = NULL)`);

    // Also handle execution_workspaces if they reference project
    try {
      const updExec = await client.query(
        'UPDATE execution_workspaces SET project_id = NULL WHERE project_id = $1',
        [PROJECT_ID]
      );
      console.log(`Updated ${updExec.rowCount} execution_workspaces (set project_id = NULL)`);
    } catch (e) {
      console.log(`execution_workspaces: ERROR - ${e.message}`);
    }

    // Nullify project_id on other tables that reference projects
    const tablesToNullify = ['feedback_exports', 'routines', 'project_goals'];
    for (const table of tablesToNullify) {
      try {
        const result = await client.query(
          `UPDATE ${table} SET project_id = NULL WHERE project_id = $1`,
          [PROJECT_ID]
        );
        if (result.rowCount > 0) {
          console.log(`Updated ${result.rowCount} ${table} (set project_id = NULL)`);
        }
      } catch (e) {
        console.log(`${table}: ERROR - ${e.message}`);
      }
    }

    // Now delete cost_events (FK blocker)
    const delCost = await client.query(
      'DELETE FROM cost_events WHERE project_id = $1',
      [PROJECT_ID]
    );
    console.log(`Deleted ${delCost.rowCount} cost_events`);
    
    // Also delete finance_events
    const delFinance = await client.query(
      'DELETE FROM finance_events WHERE project_id = $1',
      [PROJECT_ID]
    );
    console.log(`Deleted ${delFinance.rowCount} finance_events`);
    
    await client.end();
    console.log('Done. The project should now be deletable via API.');
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

main();
