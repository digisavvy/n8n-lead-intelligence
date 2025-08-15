# Project Memory: n8n Lead Intelligence Engine

## Project Overview
This is an n8n workflow automation system that processes incoming leads from Missive, enriches them with data from Brave Search and Claude AI, and generates professional intelligence reports.

## Critical Rules
1. **NEVER hardcode values** - All data must be dynamic using n8n expressions
2. **NO sycophantic language** - Avoid phrases like "you're absolutely right" or excessive agreement
3. **Be objective** - Provide balanced analysis, point out potential issues
4. **Test before claiming success** - Always verify fixes actually work before reporting completion
5. **Keep workspace organized** - Follow the directory structure below

## Directory Structure
```
n8n-mcp/
├── .env                    # API keys (never commit)
├── .gitignore             # Ignore sensitive files
├── mcp.json               # MCP server configuration
├── CLAUDE.md              # This file - project memory
├── scripts/               # Deployment and fix scripts
│   ├── deploy-*.js        # Workflow deployment scripts
│   ├── improve-*.js       # Improvement scripts
│   ├── fix-*.js          # Bug fix scripts
│   └── analyze-*.js      # Analysis scripts
├── tests/                 # All test files
│   ├── test-workflow.js  # Main workflow tests
│   ├── test-integration.js # Integration tests
│   └── test-*.js         # Other tests
├── data/                  # Workflow exports and data
│   ├── workflow-*.json   # Workflow backups
│   └── *.json            # Analysis outputs
├── docs/                  # Documentation
│   ├── SETUP_GUIDE.md    # Setup instructions
│   └── test-summary.md   # Test results
└── backups/              # Workflow backups before changes
```

## Testing Protocol - MANDATORY

### Before ANY Change
1. **Backup current workflow**
   ```bash
   node scripts/analyze-workflow.js > backups/workflow-$(date +%Y%m%d-%H%M%S).json
   ```

2. **Run baseline tests**
   ```bash
   node tests/test-workflow.js
   ```

### After Making Changes
1. **Test the specific change**
   ```bash
   # For search improvements
   node tests/test-brave-improvements.js
   
   # For general workflow
   node tests/test-workflow.js
   ```

2. **Check for errors in recent executions**
   ```bash
   node scripts/verify-fix.js
   ```

3. **Document what was tested**
   - Update this file with test results
   - Note any remaining issues

### Testing Checklist
- [ ] Workflow structure valid
- [ ] All nodes connected properly  
- [ ] API credentials working
- [ ] Brave searches return URLs
- [ ] LinkedIn profiles captured
- [ ] Email has clickable links
- [ ] No expression errors
- [ ] Workflow completes successfully

## Key Workflows
- **Main Workflow ID**: J0QOnxyEk16ijeQ3
- **URL**: https://n8n.digisavvy.dev/workflow/J0QOnxyEk16ijeQ3
- **Name**: Lead Intelligence Engine 2.0
- **Status**: Active (as of last check)

## API Integrations
1. **Missive** - Email webhook trigger and message management
2. **Brave Search** 
   - News: `/res/v1/news/search` endpoint
   - Web: `/res/v1/web/search` for LinkedIn
3. **Claude (Anthropic)** - Lead analysis and categorization
4. **SMTP (Postmark)** - Email report delivery

## Current Workflow Logic
1. Webhook receives Missive email → `Webhook` node
2. Get message details → `HTTP Request - Get Msg Details from Missive`
3. Claude categorizes → `HTTP Request - Claude Analyze`
4. Parse response → `Code1` node
5. Route by category → `Switch` node
6. For sales inquiries:
   - Extract form data → `Code - Parse`
   - Search news → `HTTP - Brave News Search` (using /news endpoint)
   - Search LinkedIn → `HTTP - Brave LinkedIn Search`
   - Aggregate results → `Code - Aggregate Results`
   - Format for email → `Code - Format` (if exists)
   - Send report → `Send Email`

## Recent Improvements & Fixes
- ✅ Fixed orphaned "Code - Smart Lead Scorer" node causing errors (removed)
- ✅ Updated Brave news search to use `/news` endpoint
- ✅ Made all searches fully dynamic (no hardcoding)
- ✅ Added URL extraction to data aggregation
- ✅ Enhanced email template with clickable links
- ✅ Organized workspace into proper directory structure

## Known Issues & Solutions

### Issue: "Invalid expression" error
**Cause**: Orphaned or disconnected nodes
**Solution**: Check connections, remove unconnected nodes
```bash
node scripts/diagnose-scorer-issue.js
```

### Issue: No links in email report
**Cause**: URLs not extracted from search results
**Solution**: Update data aggregation node
```bash
node scripts/improve-brave-searches.js
```

### Issue: Poor search results
**Cause**: Wrong Brave API endpoint or query
**Solution**: Use `/news` for news, proper query format

## Testing Commands
```bash
# Main test suite
node tests/test-workflow.js

# Test search improvements
node tests/test-brave-improvements.js

# Verify recent fixes
node scripts/verify-fix.js

# Check workflow structure
node scripts/analyze-workflow.js
```

## Important Technical Details
- n8n version: 1.81.4 (Self Hosted)
- Use `$input.first().json` in Code nodes (not `$node["name"]`)
- Brave API requires header auth (configured in workflow)
- Claude API version: 2023-06-01
- All timestamps in ISO format

## What NOT to Do
1. **Don't add nodes without connecting them**
2. **Don't use $node references in Code nodes**
3. **Don't hardcode ANY values** (company names, emails, etc.)
4. **Don't claim fixes work without testing**
5. **Don't skip the testing protocol**
6. **Don't commit without backing up first**

## Workflow Best Practices
1. Dynamic expressions: `{{ $json.field }}` not `"hardcoded"`
2. Test with REAL data through Missive
3. Verify node connections before deployment
4. Use try/catch in Code nodes
5. Check recent executions after changes
6. Document all changes in git commits

## Lead Scoring Logic (Reference)
```javascript
Base score: 50
Budget $100k+: +25
Budget $50k+: +20  
High urgency: +15
LinkedIn found: +10
Recent funding: +15
Growth signals: +10
Max score: 100
```

## Email Report Components
- ✅ Clickable LinkedIn profile links
- ✅ 2-5 news articles with URLs
- ✅ Source and date for each article
- ✅ Professional HTML formatting
- ✅ Quick action buttons (Email, Meeting, LinkedIn)
- ✅ All data dynamically pulled

## Git Workflow
```bash
# Before making changes
git pull
git checkout -b feature/description

# After changes and testing
git add -A
git commit -m "feat: description of change"
git push origin feature/description
```

## Emergency Rollback
If workflow breaks after changes:
1. Check `backups/` for recent workflow backup
2. Import backup via n8n UI
3. Or use API to restore:
```bash
node scripts/restore-backup.js backups/workflow-YYYYMMDD.json
```

## Contact & Support
- n8n instance: https://n8n.digisavvy.dev
- Workflow: https://n8n.digisavvy.dev/workflow/J0QOnxyEk16ijeQ3
- Owner: Alex (alex@digisavvy.com)