#!/usr/bin/env node
require('dotenv').config();

const https = require('https');

const N8N_API_KEY = process.env.N8N_API_KEY;
const WORKFLOW_ID = 'p993AyEGNl9tLj6Z';

if (!N8N_API_KEY || N8N_API_KEY === 'paste-your-key-here') {
  console.error('❌ Please add your N8N_API_KEY to the .env file');
  process.exit(1);
}

console.log('✅ API Key loaded from .env file');

function apiRequest(path, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'n8n.digisavvy.dev',
      path: `/api/v1${path}`,
      method: method,
      headers: {
        'X-N8N-API-KEY': N8N_API_KEY,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function duplicateWorkflow() {
  console.log('📥 Fetching workflow: Missive Email Automation');
  
  // Get the original workflow
  const getResult = await apiRequest(`/workflows/${WORKFLOW_ID}`);
  
  if (getResult.status !== 200) {
    console.error('❌ Failed to fetch workflow:', getResult.data);
    return;
  }

  // The response is the workflow directly, not wrapped in data
  const originalWorkflow = getResult.data;
  console.log(`✅ Found workflow: ${originalWorkflow.name}`);
  console.log(`   Nodes: ${originalWorkflow.nodes.length}`);
  console.log(`   Active: ${originalWorkflow.active}`);

  // Create duplicate with new name
  const duplicatedWorkflow = {
    name: `${originalWorkflow.name} (Copy)`,
    nodes: originalWorkflow.nodes,
    connections: originalWorkflow.connections,
    settings: originalWorkflow.settings || {},
    staticData: originalWorkflow.staticData || null
    // Don't set active field - it's read-only on creation
  };

  console.log('\n📤 Creating duplicate workflow...');
  const createResult = await apiRequest('/workflows', 'POST', duplicatedWorkflow);

  if (createResult.status === 200 || createResult.status === 201) {
    // Check if response is wrapped in data or not
    const newWorkflow = createResult.data.data || createResult.data;
    console.log(`\n✅ Successfully duplicated workflow!`);
    console.log(`   New Name: ${newWorkflow.name}`);
    console.log(`   New ID: ${newWorkflow.id}`);
    console.log(`   URL: https://n8n.digisavvy.dev/workflow/${newWorkflow.id}`);
    console.log(`   Status: ${newWorkflow.active ? 'Active' : 'Inactive'}`);
  } else {
    console.error('❌ Failed to create duplicate:', createResult.data);
  }
}

duplicateWorkflow().catch(console.error);