# n8n Lead Intelligence Engine 2.0

An advanced n8n workflow system that automatically processes leads, enriches them with intelligence data, and generates professional reports.

## Features

- 🤖 **AI-Powered Classification** - Claude categorizes emails automatically
- 🔍 **Smart Enrichment** - Brave Search finds news and LinkedIn profiles
- 📊 **Lead Scoring** - Intelligent 0-100 scoring based on multiple signals
- 📧 **Professional Reports** - HTML emails with clickable links and insights
- 🔗 **Zero Hardcoding** - Everything is dynamic and configurable

## Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/n8n-lead-intelligence.git
   cd n8n-lead-intelligence
   ```

2. **Set up environment**
   ```bash
   cp .env.example .env
   # Add your API keys to .env
   ```

3. **Test the connection**
   ```bash
   node tests/test-connection.js
   ```

4. **Deploy to n8n**
   - Import workflow to your n8n instance
   - Or use the deployment scripts in `scripts/`

## Project Structure

```
├── scripts/        # Deployment and improvement scripts
├── tests/          # Test suites
├── data/           # Workflow exports and analysis
├── docs/           # Documentation
├── backups/        # Workflow backups
└── CLAUDE.md       # AI memory and project rules
```

## Testing

Always test changes before deployment:

```bash
# Run main test suite
node tests/test-workflow.js

# Test specific improvements
node tests/test-brave-improvements.js

# Verify fixes
node scripts/verify-fix.js
```

## Key Components

- **Missive Integration** - Webhook trigger for incoming emails
- **Brave Search API** - News and LinkedIn profile discovery
- **Claude AI** - Lead analysis and categorization
- **Dynamic Scoring** - Budget, urgency, and signal-based scoring

## Documentation

- [Setup Guide](docs/SETUP_GUIDE.md)
- [Testing Protocol](CLAUDE.md#testing-protocol---mandatory)
- [API Configuration](docs/SETUP_GUIDE.md#api-configuration)

## License

MIT

## Support

For issues or questions, contact alex@digisavvy.com