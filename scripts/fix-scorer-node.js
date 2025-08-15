#!/usr/bin/env node
require('dotenv').config();

const https = require('https');

const N8N_API_KEY = process.env.N8N_API_KEY;
const WORKFLOW_ID = 'J0QOnxyEk16ijeQ3';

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

async function fixScorerNode() {
  console.log('🔧 Fixing Code - Smart Lead Scorer node\n');
  
  // Get current workflow
  const result = await apiRequest(`/workflows/${WORKFLOW_ID}`);
  const workflow = result.data;
  
  // Find the problematic node
  const scorerNode = workflow.nodes.find(n => n.name === 'Code - Smart Lead Scorer');
  
  if (!scorerNode) {
    console.log('❌ Code - Smart Lead Scorer node not found');
    return;
  }
  
  console.log('✅ Found Smart Lead Scorer node');
  console.log('📝 Fixing the code to use proper references...\n');
  
  // Update with fixed code that properly handles node references
  const fixedCode = `// Smart Lead Scoring & Intelligence Extraction
// Use $input to get data from the previous node instead of direct node references

try {
  // Get data from the input (previous node in the chain)
  const inputData = $input.first().json;
  
  // Try to get lead data - it might be directly in input or nested
  const lead = inputData.lead || inputData;
  
  // Initialize default values
  let leadScore = 50; // Base score
  let linkedinUrl = null;
  let hasFunding = false;
  let hasGrowth = false;
  let newsCount = 0;
  
  // Score based on available lead data
  if (lead) {
    // Budget scoring
    const budget = (lead.budget || '').toLowerCase();
    if (budget.includes('100') || budget.includes('100k') || budget.includes('100,000')) {
      leadScore += 25;
    } else if (budget.includes('50') || budget.includes('50k') || budget.includes('50,000')) {
      leadScore += 20;
    } else if (budget.includes('25') || budget.includes('25k') || budget.includes('25,000')) {
      leadScore += 15;
    } else if (budget.includes('10') || budget.includes('10k') || budget.includes('10,000')) {
      leadScore += 10;
    } else if (budget.length > 0) {
      leadScore += 5; // Some budget mentioned
    }
    
    // Urgency scoring
    const urgency = (lead.urgency || '').toLowerCase();
    if (urgency === 'high' || urgency === 'asap' || urgency === 'urgent') {
      leadScore += 15;
    } else if (urgency === 'medium' || urgency === 'soon') {
      leadScore += 10;
    } else if (urgency === 'low') {
      leadScore += 5;
    }
    
    // Project details depth
    const details = lead.project_details || lead.summary || '';
    if (details.length > 500) {
      leadScore += 10;
    } else if (details.length > 200) {
      leadScore += 5;
    }
    
    // Industry bonus
    const industry = (lead.industry || '').toLowerCase();
    if (industry.includes('tech') || industry.includes('saas') || industry.includes('software')) {
      leadScore += 5;
    }
  }
  
  // Check if we have research data
  if (inputData.research) {
    linkedinUrl = inputData.research.linkedinUrl || inputData.research.linkedin?.url || null;
    hasFunding = inputData.research.hasFunding || false;
    hasGrowth = inputData.research.hasGrowth || false;
    newsCount = inputData.research.newsCount || 0;
    
    // Add points for research findings
    if (linkedinUrl) leadScore += 10;
    if (hasFunding) leadScore += 15;
    if (hasGrowth) leadScore += 10;
    if (newsCount > 3) leadScore += 5;
  }
  
  // Cap score at 100
  leadScore = Math.min(leadScore, 100);
  
  // Determine tier
  let leadTier = 'COLD ❄️';
  if (leadScore >= 75) {
    leadTier = 'HOT 🔥';
  } else if (leadScore >= 50) {
    leadTier = 'WARM 🌡️';
  }
  
  // Return enriched data
  return {
    json: {
      ...inputData, // Keep all original data
      leadScore: leadScore,
      leadTier: leadTier,
      scoringDetails: {
        baseScore: 50,
        budgetBonus: leadScore - 50, // Simplified for display
        hasLinkedIn: !!linkedinUrl,
        hasFunding: hasFunding,
        hasGrowth: hasGrowth,
        newsArticles: newsCount
      },
      // Pass through important fields
      company: lead.company || inputData.company || 'Unknown',
      firstName: lead.first_name || lead.firstName || inputData.first_name || '',
      lastName: lead.last_name || lead.lastName || inputData.last_name || '',
      email: lead.email || lead.contact_email || inputData.email || '',
      budget: lead.budget || inputData.budget || 'Not specified',
      linkedinUrl: linkedinUrl
    }
  };
  
} catch (error) {
  // If there's any error, return the input data with default scoring
  console.error('Scoring error:', error.message);
  
  return {
    json: {
      ...$input.first().json,
      leadScore: 50,
      leadTier: 'NEEDS REVIEW ⚠️',
      error: error.message
    }
  };
}`;

  // Update the node
  scorerNode.parameters.jsCode = fixedCode;
  
  // Create update object
  const updatedWorkflow = {
    name: workflow.name,
    nodes: workflow.nodes,
    connections: workflow.connections,
    settings: workflow.settings || {},
    staticData: workflow.staticData || null
  };
  
  console.log('🚀 Deploying fix...\n');
  
  const updateResult = await apiRequest(`/workflows/${WORKFLOW_ID}`, 'PUT', updatedWorkflow);
  
  if (updateResult.status === 200) {
    console.log('✅ SUCCESS! Fixed the Code - Smart Lead Scorer node\n');
    console.log('🔧 What was fixed:');
    console.log('  • Removed direct node references ($node["..."])');
    console.log('  • Now uses $input.first().json for data access');
    console.log('  • Added error handling to prevent crashes');
    console.log('  • Improved data field detection (handles variations)');
    console.log('  • Returns default score if any issues occur');
    console.log('\n📊 Scoring Logic:');
    console.log('  • Base score: 50 points');
    console.log('  • Budget $100k+: +25 points');
    console.log('  • Budget $50k+: +20 points');
    console.log('  • High urgency: +15 points');
    console.log('  • LinkedIn found: +10 points');
    console.log('  • Recent funding: +15 points');
    console.log('  • Company growth: +10 points');
    console.log('\n🔗 Your fixed workflow:');
    console.log(`   https://n8n.digisavvy.dev/workflow/${WORKFLOW_ID}`);
    console.log('\n✨ The workflow should now run without errors!');
  } else {
    console.error('❌ Update failed:', updateResult.data);
  }
}

fixScorerNode().catch(console.error);