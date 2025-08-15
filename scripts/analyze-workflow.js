#!/usr/bin/env node
require('dotenv').config();

const https = require('https');
const fs = require('fs');

const N8N_API_KEY = process.env.N8N_API_KEY;
const WORKFLOW_ID = 'p993AyEGNl9tLj6Z'; // Original Missive workflow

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

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve(data);
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

async function analyzeWorkflow() {
  console.log('📊 Analyzing Missive Email Automation Workflow\n');
  
  const workflow = await apiRequest(`/workflows/${WORKFLOW_ID}`);
  
  console.log('=== WORKFLOW OVERVIEW ===');
  console.log(`Name: ${workflow.name}`);
  console.log(`Nodes: ${workflow.nodes.length}`);
  console.log(`Active: ${workflow.active}\n`);
  
  console.log('=== NODE ANALYSIS ===');
  
  // Group nodes by type
  const nodeTypes = {};
  workflow.nodes.forEach(node => {
    const type = node.type.split('.').pop();
    if (!nodeTypes[type]) {
      nodeTypes[type] = [];
    }
    nodeTypes[type].push(node.name);
  });
  
  Object.entries(nodeTypes).forEach(([type, names]) => {
    console.log(`\n${type} (${names.length}):`);
    names.forEach(name => console.log(`  - ${name}`));
  });
  
  // Find Claude/AI nodes
  console.log('\n=== AI/CLAUDE INTEGRATION ===');
  const aiNodes = workflow.nodes.filter(node => 
    node.type.includes('openAi') || 
    node.type.includes('anthropic') ||
    node.name.toLowerCase().includes('claude') ||
    node.name.toLowerCase().includes('ai')
  );
  
  if (aiNodes.length > 0) {
    aiNodes.forEach(node => {
      console.log(`\n📤 ${node.name} (${node.type})`);
      if (node.parameters) {
        console.log('Parameters:', JSON.stringify(node.parameters, null, 2).substring(0, 500));
      }
    });
  } else {
    console.log('No direct AI/Claude nodes found - checking HTTP nodes for API calls...');
    
    const httpNodes = workflow.nodes.filter(node => 
      node.type.includes('httpRequest') || node.type.includes('webhook')
    );
    
    httpNodes.forEach(node => {
      console.log(`\n🌐 ${node.name} (${node.type})`);
      if (node.parameters) {
        const params = JSON.stringify(node.parameters, null, 2);
        if (params.includes('claude') || params.includes('anthropic')) {
          console.log('⚡ CLAUDE API CALL DETECTED');
        }
        console.log('Parameters:', params.substring(0, 500));
      }
    });
  }
  
  // Analyze data flow
  console.log('\n=== DATA FLOW ===');
  console.log('Connections:', JSON.stringify(workflow.connections, null, 2).substring(0, 1000));
  
  // Save full workflow for detailed analysis
  fs.writeFileSync('workflow-analysis.json', JSON.stringify(workflow, null, 2));
  console.log('\n✅ Full workflow saved to workflow-analysis.json for detailed review');
}

analyzeWorkflow().catch(console.error);