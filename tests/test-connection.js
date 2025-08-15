#!/usr/bin/env node

// Minimal test to verify n8n API connection
const https = require('https');

const N8N_API_KEY = process.env.N8N_API_KEY;
const N8N_API_URL = 'https://n8n.digisavvy.dev';

if (!N8N_API_KEY) {
  console.error('❌ N8N_API_KEY environment variable not set');
  console.log('\nTo set it temporarily for this test:');
  console.log('export N8N_API_KEY="your-api-key"');
  process.exit(1);
}

console.log('🔍 Testing n8n connection...');
console.log(`📍 URL: ${N8N_API_URL}`);
console.log(`🔑 API Key: ${N8N_API_KEY.substring(0, 8)}...`);

// Test the connection with a simple workflows list request
const options = {
  hostname: 'n8n.digisavvy.dev',
  path: '/api/v1/workflows?limit=1',
  method: 'GET',
  headers: {
    'X-N8N-API-KEY': N8N_API_KEY,
    'Accept': 'application/json'
  }
};

const req = https.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    if (res.statusCode === 200) {
      console.log('\n✅ Connection successful!');
      const response = JSON.parse(data);
      console.log(`📊 Found ${response.count || 0} workflow(s) in your instance`);
      console.log('\n🎉 Your n8n-mcp server can now:');
      console.log('  • Create new workflows');
      console.log('  • Update existing workflows');
      console.log('  • Execute workflows');
      console.log('  • Duplicate/clone workflows');
      console.log('  • List and manage workflows');
    } else if (res.statusCode === 401) {
      console.error('\n❌ Authentication failed - check your API key');
    } else {
      console.error(`\n❌ Connection failed with status: ${res.statusCode}`);
      console.error('Response:', data);
    }
  });
});

req.on('error', (error) => {
  console.error('\n❌ Connection error:', error.message);
});

req.end();