const { Client } = require('pg');
require('dotenv').config();

async function fixRLS() {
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
    console.log('Connected to database to fix RLS...');

    const tables = [
      'Account',
      'Session',
      'VerificationToken',
      'User',
      'PayoutRequest',
      'Product',
      'Category',
      'Warehouse',
      'Batch',
      'Order',
      'OrderItem',
      'Payment',
      'Commission',
      'LedgerEntry',
      'AuditLog',
      'Notification',
      'GlobalSetting',
      'TicketMessage',
      'SupportTicket',
      'Certification',
      'WholesaleTier',
      'QuotationRequest',
      '_ProductCertifications'
    ];

    for (const table of tables) {
      console.log(`Enabling RLS on "${table}"...`);
      await client.query(`ALTER TABLE "${table}" ENABLE ROW LEVEL SECURITY;`);
    }

    console.log('\n✅ All tables secured with RLS.');
    console.log('Note: Since you are using Prisma (which connects as the owner), your app will continue to work perfectly.');
    console.log('Enabling RLS prevents unauthorized access via the Supabase Public API.');

  } catch (err) {
    console.error('Error executing SQL:', err);
  } finally {
    await client.end();
  }
}

fixRLS();
