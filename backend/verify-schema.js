const { Pool } = require('pg');

const connectionString = 'postgresql://postgres:JaSFfqbwsVLrjvNHziPnscatGoZmidJM@shinkansen.proxy.rlwy.net:15942/railway';

const pool = new Pool({
  connectionString: connectionString,
  ssl: { rejectUnauthorized: false }
});

async function verify() {
  try {
    const client = await pool.connect();
    
    console.log('📊 DATABASE VERIFICATION\n');
    
    // Check tables
    const tables = await client.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log('✅ Tables:');
    tables.rows.forEach(row => console.log(`   - ${row.table_name}`));
    
    // Check users table columns
    const columns = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'users'
      ORDER BY ordinal_position
    `);
    
    console.log('\n✅ Users table columns:');
    columns.rows.forEach(row => console.log(`   - ${row.column_name} (${row.data_type})`));
    
    // Test insert
    console.log('\n✅ Testing database write...');
    const testResult = await client.query(
      'INSERT INTO users (email, password_hash, name, user_type) VALUES ($1, $2, $3, $4) RETURNING id',
      ['test@example.com', 'hash123', 'Test User', 'artist']
    );
    
    console.log(`   - Test record created with ID: ${testResult.rows[0].id}`);
    
    // Clean up test
    await client.query('DELETE FROM users WHERE email = $1', ['test@example.com']);
    console.log('   - Test record removed');
    
    client.release();
    await pool.end();
    
    console.log('\n✅ DATABASE IS READY TO USE!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

verify();
