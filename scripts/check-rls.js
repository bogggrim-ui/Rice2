const { Client } = require('pg');
require('dotenv').config();

async function checkRLS() {
  const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!connectionString) {
    console.error('Error: DATABASE_URL or DIRECT_URL not found in .env');
    process.exit(1);
  }

  const client = new Client({
    connectionString: connectionString,
  });

  try {
    await client.connect();
    console.log('Checking RLS status on all tables...');

    const res = await client.query(`
      SELECT tablename, rowsecurity 
      FROM pg_tables 
      WHERE schemaname = 'public'
    `);

    console.log('\nRLS Status:');
    console.table(res.rows);

    const disabled = res.rows.filter(r => !r.rowsecurity);
    if (disabled.length > 0) {
      console.log('\n⚠️ Tables with RLS DISABLED:');
      disabled.forEach(d => console.log(`- ${d.tablename}`));
    } else {
      console.log('\n✅ All tables have RLS enabled.');
    }

  } catch (err) {
    console.error('Error executing SQL:', err);
  } finally {
    await client.end();
  }
}

checkRLS();
