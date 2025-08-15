# n8n Lead Intelligence Engine 2.0 - DigiSavvy

An advanced n8n workflow automation system that processes incoming sales leads, enriches them with intelligence data from multiple sources, and generates professional reports for the sales team.

## 🎯 Purpose

This workflow automates the lead qualification and enrichment process for DigiSavvy, transforming raw email inquiries into actionable intelligence reports with:
- Lead scoring (0-100)
- LinkedIn profile discovery
- Recent company news
- Budget analysis
- Automated categorization

## 🚀 What It Does

1. **Receives** - Incoming emails via Missive webhook
2. **Analyzes** - Claude AI categorizes emails (sales/support/spam/etc)
3. **Enriches** - For sales inquiries:
   - Extracts lead data from forms
   - Searches for company news
   - Finds LinkedIn profiles
   - Scores lead quality
4. **Reports** - Sends HTML intelligence report with:
   - Clickable LinkedIn profiles
   - Recent news articles with links
   - Lead score and tier (HOT/WARM/COLD)
   - Quick action buttons

## 📦 Components

### n8n Workflow
- **ID**: J0QOnxyEk16ijeQ3
- **URL**: https://n8n.digisavvy.dev/workflow/J0QOnxyEk16ijeQ3
- **Status**: Active in production

### Integrations
- **Missive** - Email/webhook platform
- **Brave Search API** - News and LinkedIn discovery
- **Claude (Anthropic)** - AI analysis and categorization
- **SMTP (Postmark)** - Email delivery

## 🛠️ Setup Instructions

### Prerequisites
- n8n instance (v1.81.4+)
- API Keys for:
  - Missive
  - Brave Search
  - Anthropic (Claude)
  - SMTP service

### Installation

1. **Clone this repository**
   ```bash
   git clone git@github.com:DigiSavvy-Inc/n8n-digisavvy-work.git
   cd n8n-digisavvy-work
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your credentials:
   # N8N_API_URL=https://n8n.digisavvy.dev
   # N8N_API_KEY=your-key
   ```

3. **Test connection**
   ```bash
   node tests/test-connection.js
   ```

4. **Deploy workflow**
   - Option A: Import via n8n UI
   - Option B: Use deployment script
   ```bash
   node scripts/deploy-workflow.js
   ```

## 📊 Lead Scoring Algorithm

```
Base Score: 50 points
+ Budget $100k+: 25 points
+ Budget $50k+: 20 points
+ High urgency: 15 points
+ LinkedIn found: 10 points
+ Recent funding news: 15 points
+ Company growth signals: 10 points
Maximum Score: 100
```

## 🧪 Testing

### Run Test Suite
```bash
# Full test suite
node tests/test-workflow.js

# Test search functionality
node tests/test-brave-improvements.js

# Verify recent changes
node scripts/verify-fix.js
```

### Test Checklist
- ✅ Workflow structure valid
- ✅ All nodes connected
- ✅ API credentials working
- ✅ Brave searches return URLs
- ✅ Email contains clickable links
- ✅ No expression errors

## 📁 Project Structure

```
├── scripts/         # Deployment and maintenance scripts
│   ├── deploy-*.js  # Workflow deployment
│   ├── improve-*.js # Enhancement scripts
│   └── fix-*.js    # Bug fixes
├── tests/          # Test suites
├── data/           # Workflow exports and analysis
├── docs/           # Documentation
├── backups/        # Workflow version backups
└── CLAUDE.md       # AI assistant memory/rules
```

## 🔧 Maintenance

### Common Tasks

**Update workflow**
```bash
node scripts/improve-brave-searches.js
```

**Fix issues**
```bash
node scripts/diagnose-scorer-issue.js
node scripts/fix-scorer-node.js
```

**Backup workflow**
```bash
node scripts/analyze-workflow.js > backups/workflow-$(date +%Y%m%d).json
```

## ⚠️ Important Notes

1. **Never hardcode values** - All data must be dynamic
2. **Test before deployment** - Use test suite
3. **Backup before changes** - Save workflow state
4. **Check error logs** - Monitor n8n executions

## 📈 Recent Improvements

- **Aug 2024**: Fixed expression errors by removing orphaned nodes
- **Aug 2024**: Enhanced Brave searches to capture URLs
- **Aug 2024**: Added clickable links to email reports
- **Aug 2024**: Implemented dynamic search queries
- **Aug 2024**: Organized project structure

## 🐛 Known Issues

None currently. Check [Issues](https://github.com/DigiSavvy-Inc/n8n-digisavvy-work/issues) for updates.

## 👥 Team

- **Lead Developer**: Alex Vasquez
- **Contact**: alex@digisavvy.com
- **Company**: DigiSavvy Inc.

## 📝 License

Proprietary - DigiSavvy Inc. Internal Use Only

## 🆘 Support

For issues or questions:
1. Check `CLAUDE.md` for troubleshooting
2. Review test results in `tests/`
3. Contact Alex at alex@digisavvy.com

---

**Last Updated**: August 2024
**Version**: 2.0
**Status**: Production Active