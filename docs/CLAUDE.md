# Project Memory: n8n Lead Intelligence Engine

## Project Overview
This is an n8n workflow automation system that processes incoming leads from Missive, enriches them with data from Brave Search and Claude AI, and generates professional intelligence reports.

## Critical Rules
1. **NEVER hardcode values** - All data must be dynamic using n8n expressions
2. **NO sycophantic language** - Avoid phrases like "you're absolutely right" or excessive agreement
3. **Be objective** - Provide balanced analysis, point out potential issues
4. **Test before claiming success** - Always verify fixes actually work before reporting completion

## Project Structure
```
n8n-mcp/
├── .env                     # API keys (N8N_API_KEY, N8N_API_URL)
├── mcp.json                # MCP server configuration
├── workflow-analysis.json  # Current workflow structure
├── test-*.js              # Various test scripts
├── improve-*.js           # Improvement deployment scripts
└── CLAUDE.md              # This file - project memory
```

## Key Workflows
- **Main Workflow ID**: J0QOnxyEk16ijeQ3
- **URL**: https://n8n.digisavvy.dev/workflow/J0QOnxyEk16ijeQ3
- **Name**: Lead Intelligence Engine 2.0

## API Integrations
1. **Missive** - Email webhook trigger and message management
2. **Brave Search** - News and LinkedIn profile searches
3. **Claude (Anthropic)** - Lead analysis and categorization
4. **SMTP (Postmark)** - Email report delivery

## Current Workflow Logic
1. Webhook receives Missive email
2. Claude categorizes email (spam/sales/support/etc)
3. For sales inquiries:
   - Parse lead data from form
   - Search Brave for company news (using /news endpoint)
   - Search for LinkedIn profiles
   - Aggregate data with clickable links
   - Generate HTML report with all links
   - Send via email

## Recent Improvements
- Fixed orphaned "Code - Smart Lead Scorer" node causing errors
- Updated Brave searches to use proper endpoints
- Made all searches fully dynamic (no hardcoding)
- Added URL extraction and clickable links to reports
- Enhanced email template with professional HTML

## Known Issues & Solutions
1. **Expression errors** - Usually caused by orphaned/disconnected nodes
2. **Missing links** - Fixed by updating data aggregation to extract URLs
3. **Poor search results** - Fixed by using correct Brave endpoints

## Testing Commands
```bash
# Test workflow structure
node test-workflow.js

# Test integrations
node test-integrations.js

# Deploy improvements
node improve-brave-searches.js

# Fix specific issues
node fix-scorer-node.js
```

## Important Technical Details
- n8n version: 1.81.4 (Self Hosted)
- Node.js expressions use `$json`, `$node["name"].json`, `$input`
- Brave API requires header auth (already configured)
- Claude uses anthropic-version: 2023-06-01

## What NOT to Do
- Don't add nodes without connecting them properly
- Don't use $node references in Code nodes (use $input instead)
- Don't hardcode company names, emails, or any lead data
- Don't claim fixes work without testing
- Don't use sycophantic language in responses

## Workflow Best Practices
1. Always use dynamic expressions: `{{ $json.field }}` not `"hardcoded"`
2. Test with real data through Missive
3. Check node connections before deployment
4. Verify all API credentials are configured
5. Use try/catch in Code nodes for error handling

## Lead Scoring Logic (Reference)
- Base score: 50
- Budget $100k+: +25 points
- Budget $50k+: +20 points  
- High urgency: +15 points
- LinkedIn found: +10 points
- Recent funding news: +15 points
- Company growth signals: +10 points

## Email Report Features
- Clickable LinkedIn profiles
- 2-5 news articles with links
- Professional HTML formatting
- Quick action buttons
- Dynamic lead scoring
- All data pulled from searches, never hardcoded