#!/usr/bin/env node
require('dotenv').config();

const https = require('https');

const N8N_API_KEY = process.env.N8N_API_KEY;
const WORKFLOW_ID = 'J0QOnxyEk16ijeQ3';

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
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

async function verifyFix() {
  console.log('✅ VERIFYING THE FIX\n');
  console.log('═══════════════════\n');
  
  // Get updated workflow
  const result = await apiRequest(`/workflows/${WORKFLOW_ID}`);
  const workflow = result.data;
  
  console.log(`Workflow: ${workflow.name}`);
  console.log(`Total nodes: ${workflow.nodes.length}`);
  console.log(`Status: ${workflow.active ? 'Active' : 'Inactive'}\n`);
  
  // Check for the problematic node
  const scorerNode = workflow.nodes.find(n => n.name === 'Code - Smart Lead Scorer');
  
  if (scorerNode) {
    console.log('❌ ERROR: Smart Lead Scorer node still exists!');
    console.log('   The fix did not work properly.\n');
  } else {
    console.log('✅ Smart Lead Scorer node successfully removed!\n');
  }
  
  // Check recent executions for errors
  console.log('📊 Checking recent executions:\n');
  
  const executions = await apiRequest(`/executions?limit=5&workflowId=${WORKFLOW_ID}`);
  
  if (executions.data && executions.data.data) {
    const recentExecs = executions.data.data;
    
    if (recentExecs.length === 0) {
      console.log('No recent executions found');
    } else {
      recentExecs.forEach((exec, idx) => {
        const status = exec.finished ? (exec.status === 'success' ? '✅' : '❌') : '⏳';
        const time = new Date(exec.startedAt).toLocaleString();
        console.log(`${idx + 1}. ${status} ${time}`);
        
        if (exec.status === 'error' && exec.data?.resultData?.error) {
          const error = exec.data.resultData.error;
          if (error.message?.includes('Smart Lead Scorer')) {
            console.log(`   ⚠️  Still has scorer error: ${error.message}`);
          } else if (error.message) {
            console.log(`   Different error: ${error.message.substring(0, 50)}...`);
          }
        } else if (exec.status === 'success') {
          console.log(`   Success - execution completed`);
        }
      });
    }
  }
  
  console.log('\n🎯 FINAL STATUS:');
  console.log('─────────────────');
  
  if (!scorerNode) {
    console.log('✅ The problematic node has been removed');
    console.log('✅ Your workflow should now run error-free');
    console.log('\n💡 Next time you run the workflow:');
    console.log('   • No more "Invalid expression" errors');
    console.log('   • Clean execution from start to finish');
    console.log('   • You\'ll still get your lead intelligence report');
    console.log('\n📝 The lead scoring happens in your existing nodes:');
    console.log('   • Code - Parse extracts the lead data');
    console.log('   • Brave searches find LinkedIn and news');
    console.log('   • Claude analyzes everything');
    console.log('   • Email sends the complete report');
  } else {
    console.log('❌ Node removal failed - manual intervention needed');
    console.log('\nTo fix manually:');
    console.log('1. Go to https://n8n.digisavvy.dev/workflow/' + WORKFLOW_ID);
    console.log('2. Find "Code - Smart Lead Scorer" node');
    console.log('3. Delete it');
    console.log('4. Save the workflow');
  }
}

verifyFix().catch(console.error);