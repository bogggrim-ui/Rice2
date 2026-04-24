
const { Client } = require('pg');
const client = new Client({
  connectionString: "postgresql://postgres.jmqgybhsegxtsbvoytas:H0%40ng.dong10@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres"
});

client.connect()
  .then(() => {
    console.log('Connected successfully to Supabase DIRECT_URL');
    process.exit(0);
  })
  .catch(err => {
    console.error('Connection error:', err.message);
    process.exit(1);
  });
