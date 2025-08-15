#!/usr/bin/env node

const https = require('https');

const N8N_API_KEY = process.env.N8N_API_KEY;
const N8N_API_URL = 'https://n8n.digisavvy.dev';

if (!N8N_API_KEY) {
  console.error('❌ N8N_API_KEY environment variable not set');
  process.exit(1);
}

console.log('🔍 Testing n8n connection (detailed)...');
console.log(`📍 URL: ${N8N_API_URL}`);
console.log(`🔑 API Key: ${N8N_API_KEY.substring(0, 8)}...`);

// Test with correct endpoint
const options = {
  hostname: 'n8n.digisavvy.dev',
  path: '/api/v1/workflows',
  method: 'GET',
  headers: {
    'X-N8N-API-KEY': N8N_API_KEY,
    'Accept': 'application/json'
  }
};

console.log('\n📡 Request details:');
console.log(`  Method: ${options.method}`);
console.log(`  URL: https://${options.hostname}${options.path}`);
console.log(`  Headers:`, options.headers);

const req = https.request(options, (res) => {
  let data = '';

  console.log(`\n📨 Response Status: ${res.statusCode}`);
  console.log(`📋 Response Headers:`, res.headers);

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log('\n📦 Raw Response:', data.substring(0, 500));
    
    try {
      const response = JSON.parse(data);
      if (res.statusCode === 200) {
        console.log('\n✅ Connection successful!');
        console.log(`📊 Workflows found:`, response.data ? response.data.length : 'unknown');
        
        if (response.data && response.data.length > 0) {
          console.log('\n📝 Your workflows:');
          response.data.forEach(wf => {
            console.log(`  • ${wf.name} (ID: ${wf.id}) - ${wf.active ? '🟢 Active' : '⚪ Inactive'}`);
          });
        }
      } else {
        console.error(`\n❌ Unexpected status: ${res.statusCode}`);
      }
    } catch (e) {
      console.error('\n❌ Failed to parse response:', e.message);
    }
  });
});

req.on('error', (error) => {
  console.error('\n❌ Connection error:', error.message);
});

req.end();