#!/usr/bin/env node

/**
 * Test Neon Database Connection and Setup Tables
 * Run with: node test-neon-connection.js
 */

const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });

const pool = new Pool({
  connectionString: process.env.NEON_DATABASE_URL,
  ssl: true
});

async function testConnection() {
  console.log('🔗 Testing Neon Database Connection...\n');

  try {
    // Test basic connection
    const client = await pool.connect();
    console.log('✅ Successfully connected to Neon database!');

    // Test a simple query
    const result = await client.query('SELECT NOW() as current_time');
    console.log('✅ Database query successful');
    console.log('📅 Current database time:', result.rows[0].current_time);

    // Check if tables exist
    const tablesQuery = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('leads', 'whatsapp_logs')
    `;
    
    const tablesResult = await client.query(tablesQuery);
    const existingTables = tablesResult.rows.map(row => row.table_name);
    
    console.log('\n📋 Existing tables:', existingTables.length > 0 ? existingTables : 'None found');

    if (existingTables.length === 0) {
      console.log('\n⚠️  No tables found. You need to run the setup SQL.');
      console.log('📝 Copy the contents of neon-setup.sql to your Neon SQL Editor and run it.');
    } else {
      console.log('✅ Required tables are present');
      
      // Check leads table structure
      if (existingTables.includes('leads')) {
        const leadsCount = await client.query('SELECT COUNT(*) FROM leads');
        console.log('📊 Total leads in database:', leadsCount.rows[0].count);
      }
    }

    client.release();
    console.log('\n🎉 Neon database is ready for production!');

  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error('Error:', error.message);
    
    if (error.message.includes('password authentication failed')) {
      console.log('\n💡 Troubleshooting:');
      console.log('1. Check your NEON_DATABASE_URL in .env.local');
      console.log('2. Verify the password is correct');
      console.log('3. Make sure the database is active in Neon dashboard');
    }
  } finally {
    await pool.end();
  }
}

// Run the test
testConnection();