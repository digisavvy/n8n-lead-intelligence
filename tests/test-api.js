#!/usr/bin/env node
require('dotenv').config();

const https = require('https');

const N8N_API_KEY = process.env.N8N_API_KEY;
const WORKFLOW_ID = 'p993AyEGNl9tLj6Z';

console.log('Testing API with workflow ID:', WORKFLOW_ID);

function apiRequest(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'n8n.digisavvy.dev',
      path: `/api/v1${path}`,
      method: 'GET',
      headers: {
        'X-N8N-API-KEY': N8N_API_KEY,
        'Accept': 'application/json'
      }
    };

    console.log('Request URL:', `https://${options.hostname}${options.path}`);

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('Response:', data.substring(0, 500));
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          console.error('Parse error:', e);
          resolve(data);
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

apiRequest(`/workflows/${WORKFLOW_ID}`).then(result => {
  console.log('\nFull result structure:', JSON.stringify(result, null, 2).substring(0, 1000));
}).catch(console.error);