const { Pool } = require('pg');
const fs = require('fs');

const connectionString = 'postgresql://postgres:JaSFfqbwsVLrjvNHziPnscatGoZmidJM@shinkansen.proxy.rlwy.net:15942/railway';

const pool = new Pool({
  connectionString: connectionString,
  ssl: { rejectUnauthorized: false }
});

async function loadSchema() {
  try {
    const schema = fs.readFileSync('/Users/imac/artist-streaming-platform/database-schema.sql', 'utf8');
    
    console.log('Connecting to Railway PostgreSQL...');
    const client = await pool.connect();
    
    console.log('✅ Connected successfully!');
    console.log('Loading schema...');
    
    await client.query(schema);
    
    console.log('✅ Schema loaded successfully!');
    
    // Verify tables were created
    const result = await client.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    
    console.log('\n✅ Tables created:');
    result.rows.forEach(row => {
      console.log(`   - ${row.table_name}`);
    });
    
    client.release();
    await pool.end();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

loadSchema();
