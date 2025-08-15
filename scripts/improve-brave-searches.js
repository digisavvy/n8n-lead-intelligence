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

async function improveBraveSearches() {
  console.log('🔍 IMPROVING BRAVE SEARCH NODES\n');
  console.log('════════════════════════════════\n');
  
  // Get current workflow
  const result = await apiRequest(`/workflows/${WORKFLOW_ID}`);
  const workflow = result.data;
  
  // Create update
  const updatedWorkflow = {
    name: workflow.name,
    nodes: workflow.nodes,
    connections: workflow.connections,
    settings: workflow.settings || {},
    staticData: workflow.staticData || null
  };
  
  let improvements = [];
  
  // Update nodes
  updatedWorkflow.nodes = updatedWorkflow.nodes.map(node => {
    
    // FIX NEWS SEARCH - Use news endpoint
    if (node.name === 'HTTP - Brave News Search') {
      console.log('📰 Updating News Search...');
      improvements.push('News search now uses /news endpoint for better results');
      
      return {
        ...node,
        parameters: {
          ...node.parameters,
          // Change to news endpoint
          url: "https://api.search.brave.com/res/v1/news/search",
          queryParameters: {
            parameters: [
              {
                name: "q",
                // Simple, dynamic query - company name + news
                value: '="{{ $json.company }} news"'
              },
              {
                name: "count",
                value: "10"
              }
            ]
          }
        }
      };
    }
    
    // FIX LINKEDIN SEARCH
    if (node.name === 'HTTP - Brave LinkedIn Search') {
      console.log('🔗 Updating LinkedIn Search...');
      improvements.push('LinkedIn search now captures profile URLs');
      
      return {
        ...node,
        parameters: {
          ...node.parameters,
          queryParameters: {
            parameters: [
              {
                name: "q",
                // Better LinkedIn search: name + company
                value: '="{{ $json.first_name }} {{ $json.last_name }} {{ $json.company }}"'
              },
              {
                name: "count", 
                value: "5"
              }
            ]
          }
        }
      };
    }
    
    // UPDATE DATA AGGREGATION to extract URLs
    if (node.name === 'Code - Aggregate Results') {
      console.log('📊 Updating Data Aggregation...');
      improvements.push('Data aggregation now extracts and passes URLs');
      
      return {
        ...node,
        parameters: {
          jsCode: `// Enhanced aggregation that extracts URLs and links
const leadData = $node["Code - Parse"].json;
const newsSearch = $node["HTTP - Brave News Search"].json;
const linkedinSearch = $node["HTTP - Brave LinkedIn Search"].json;

// Extract LinkedIn profiles with URLs
function extractLinkedInProfiles(results) {
  const profiles = [];
  
  if (results.web?.results) {
    results.web.results.forEach(r => {
      // Look for actual LinkedIn profile URLs
      if (r.url && r.url.includes('linkedin.com/in/')) {
        profiles.push({
          name: r.title?.split(' - ')[0] || '',
          title: r.title?.split(' - ')[1] || '',
          url: r.url,
          description: r.description || ''
        });
      }
    });
  }
  
  return profiles;
}

// Extract news with links
function extractNews(results) {
  const articles = [];
  
  // Handle both news API and web API responses
  const items = results.results || results.web?.results || [];
  
  items.forEach(item => {
    if (item.url) {
      articles.push({
        title: item.title || '',
        url: item.url,
        source: item.meta?.site?.name || new URL(item.url).hostname.replace('www.', ''),
        date: item.age || item.meta?.timestamp || 'Recent',
        description: item.description || item.meta?.description || ''
      });
    }
  });
  
  // Sort by relevance/date and take top 5
  return articles.slice(0, 5);
}

// Extract the data
const linkedinProfiles = extractLinkedInProfiles(linkedinSearch);
const newsArticles = extractNews(newsSearch);

// Find the best LinkedIn match
const primaryLinkedIn = linkedinProfiles.find(p => 
  p.name.toLowerCase().includes(leadData.first_name?.toLowerCase() || '') &&
  p.name.toLowerCase().includes(leadData.last_name?.toLowerCase() || '')
) || linkedinProfiles[0];

return [{
  json: {
    lead: leadData,
    linkedin: {
      found: linkedinProfiles.length > 0,
      primaryProfile: primaryLinkedIn,
      allProfiles: linkedinProfiles,
      profileUrl: primaryLinkedIn?.url || null
    },
    news: {
      found: newsArticles.length > 0,
      articles: newsArticles,
      count: newsArticles.length
    },
    enrichmentDate: new Date().toISOString()
  }
}];`
        }
      };
    }
    
    // UPDATE CODE - FORMAT to use the URLs
    if (node.name === 'Code - Format') {
      console.log('📝 Updating Format node...');
      improvements.push('Format node now includes clickable links');
      
      return {
        ...node,
        parameters: {
          jsCode: `// Format the enriched data for email
const data = $input.first().json;

// Extract key data with defaults
const lead = data.lead || {};
const linkedin = data.linkedin || {};
const news = data.news || {};

// Build news HTML
let newsHtml = '';
if (news.articles && news.articles.length > 0) {
  newsHtml = '<ul>';
  news.articles.forEach(article => {
    newsHtml += \`<li>
      <a href="\${article.url}" style="color: #3498db; text-decoration: none; font-weight: 500;">
        \${article.title}
      </a>
      <br>
      <span style="color: #7f8c8d; font-size: 12px;">
        \${article.source} • \${article.date}
      </span>
    </li>\`;
  });
  newsHtml += '</ul>';
} else {
  newsHtml = '<p style="color: #7f8c8d;">No recent news found</p>';
}

// Build LinkedIn HTML
let linkedinHtml = '';
if (linkedin.primaryProfile) {
  linkedinHtml = \`
    <div style="background: #f0f8ff; padding: 10px; border-radius: 5px; margin: 10px 0;">
      <a href="\${linkedin.primaryProfile.url}" style="color: #0077b5; font-weight: bold; text-decoration: none;">
        🔗 \${linkedin.primaryProfile.name}
      </a>
      <br>
      <span style="color: #555;">\${linkedin.primaryProfile.title || 'View full profile'}</span>
    </div>
  \`;
  
  // Add other profiles if found
  if (linkedin.allProfiles && linkedin.allProfiles.length > 1) {
    linkedinHtml += '<p style="font-size: 12px; color: #7f8c8d;">Other profiles found:</p><ul style="font-size: 12px;">';
    linkedin.allProfiles.slice(1).forEach(p => {
      linkedinHtml += \`<li><a href="\${p.url}" style="color: #3498db;">\${p.name}</a></li>\`;
    });
    linkedinHtml += '</ul>';
  }
} else {
  linkedinHtml = '<p style="color: #7f8c8d;">No LinkedIn profile found</p>';
}

return [{
  json: {
    // Pass through lead data
    company: lead.company || 'Unknown',
    firstName: lead.first_name || '',
    lastName: lead.last_name || '',
    email: lead.contact_email || lead.email || '',
    budget: lead.budget || 'Not specified',
    industry: lead.industry || '',
    
    // LinkedIn data with URL
    hasLinkedIn: linkedin.found,
    linkedinUrl: linkedin.profileUrl,
    linkedinHtml: linkedinHtml,
    
    // News data with URLs
    newsCount: news.count || 0,
    newsHtml: newsHtml,
    
    // For the email template
    emailReady: true
  }
}];`
        }
      };
    }
    
    return node;
  });
  
  // Also update the email template to use the new HTML fields
  const emailNode = updatedWorkflow.nodes.find(n => n.name === 'Send Email');
  if (emailNode) {
    console.log('✉️ Updating Email Template...');
    improvements.push('Email template now displays clickable links');
    
    emailNode.parameters.html = `=<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 0 auto;">
  
  <!-- Header -->
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0;">🎯 Lead Intelligence Report</h1>
    <p style="color: rgba(255,255,255,0.9); margin-top: 10px;">
      {{ $json.company }} • {{ new Date().toLocaleDateString() }}
    </p>
  </div>
  
  <!-- Lead Details -->
  <div style="background: white; padding: 30px; border: 1px solid #e5e7eb;">
    <h2 style="color: #1f2937; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">
      📋 Lead Information
    </h2>
    
    <table style="width: 100%; margin-top: 20px;">
      <tr>
        <td style="padding: 10px 0; color: #6b7280; width: 150px;">Contact:</td>
        <td style="padding: 10px 0; color: #1f2937; font-weight: 500;">
          {{ $json.firstName }} {{ $json.lastName }}
        </td>
      </tr>
      <tr>
        <td style="padding: 10px 0; color: #6b7280;">Company:</td>
        <td style="padding: 10px 0; color: #1f2937; font-weight: 500;">
          {{ $json.company }}
        </td>
      </tr>
      <tr>
        <td style="padding: 10px 0; color: #6b7280;">Email:</td>
        <td style="padding: 10px 0;">
          <a href="mailto:{{ $json.email }}" style="color: #3b82f6;">{{ $json.email }}</a>
        </td>
      </tr>
      <tr>
        <td style="padding: 10px 0; color: #6b7280;">Budget:</td>
        <td style="padding: 10px 0; color: #10b981; font-weight: bold;">
          {{ $json.budget }}
        </td>
      </tr>
      <tr>
        <td style="padding: 10px 0; color: #6b7280;">Industry:</td>
        <td style="padding: 10px 0; color: #1f2937;">
          {{ $json.industry || 'Not specified' }}
        </td>
      </tr>
    </table>
  </div>
  
  <!-- LinkedIn Profile -->
  <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
    <h2 style="color: #1f2937; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">
      🔗 LinkedIn Profile
    </h2>
    <div style="margin-top: 20px;">
      {{ $json.linkedinHtml }}
    </div>
  </div>
  
  <!-- Recent News -->
  <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
    <h2 style="color: #1f2937; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">
      📰 Recent News & Updates
    </h2>
    <div style="margin-top: 20px;">
      {{ $json.newsHtml }}
    </div>
  </div>
  
  <!-- Action Buttons -->
  <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-radius: 0 0 10px 10px;">
    <h3 style="color: #1f2937; margin-top: 0;">🚀 Quick Actions</h3>
    
    <div style="display: flex; gap: 15px; margin-top: 20px;">
      <a href="mailto:{{ $json.email }}" 
         style="background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">
        📧 Send Email
      </a>
      
      <a href="https://dgs.bio/book/30min-w-alex/" 
         style="background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">
        📅 Book Meeting
      </a>
      
      {{ $json.linkedinUrl ? '<a href="' + $json.linkedinUrl + '" style="background: #0077b5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">🔗 View LinkedIn</a>' : '' }}
    </div>
  </div>
  
  <!-- Footer -->
  <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 12px;">
    Generated by Lead Intelligence Engine 2.0 • DigiSavvy
  </div>
</div>`;
  }
  
  console.log('\n📝 Improvements to apply:');
  improvements.forEach(imp => console.log(`  ✓ ${imp}`));
  
  console.log('\n🚀 Deploying improvements...\n');
  
  const updateResult = await apiRequest(`/workflows/${WORKFLOW_ID}`, 'PUT', updatedWorkflow);
  
  if (updateResult.status === 200) {
    console.log('✅ SUCCESS! Brave searches improved!\n');
    console.log('🎯 What\'s Better Now:');
    console.log('  • News search uses dedicated /news endpoint');
    console.log('  • Searches are fully dynamic (no hardcoding)');
    console.log('  • LinkedIn URLs are captured and displayed');
    console.log('  • News articles include clickable links');
    console.log('  • Email report shows all links beautifully');
    console.log('\n📊 You\'ll Now Get:');
    console.log('  • 2-5 relevant news articles WITH links');
    console.log('  • LinkedIn profile URL (clickable)');
    console.log('  • Clean, professional formatting');
    console.log('  • Quick action buttons in the email');
    console.log('\n🔗 Your improved workflow:');
    console.log(`   https://n8n.digisavvy.dev/workflow/${WORKFLOW_ID}`);
    console.log('\n✨ Test it with your next lead!');
  } else {
    console.error('❌ Update failed:', updateResult.data);
  }
}

improveBraveSearches().catch(console.error);