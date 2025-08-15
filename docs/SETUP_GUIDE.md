# n8n-MCP Setup Guide for n8n.digisavvy.dev

## Getting Your n8n API Key

1. **Log into your n8n instance** at https://n8n.digisavvy.dev

2. **Go to Settings**:
   - Click on your user avatar in the bottom-left corner
   - Select "Settings"

3. **Navigate to API**:
   - Click on "n8n API" in the left sidebar
   - Toggle "n8n API" to ON if it's not already enabled

4. **Create an API Key**:
   - Click "Create an API key"
   - Give it a descriptive name like "n8n-mcp-claude"
   - Copy the API key immediately (you won't be able to see it again!)

5. **Update the configuration**:
   - Replace `your-api-key-here` in `mcp.json` with your actual API key

## Using the MCP Server with Claude Code

Once configured, I can use these commands to work with your n8n instance:

### Documentation & Discovery Tools:
- Search for nodes and their capabilities
- Get node configuration templates
- Validate workflow configurations before deployment

### Workflow Management (requires API key):
- Create new workflows
- Update existing workflows  
- Execute workflows via webhooks
- Monitor execution status

## Testing the Connection

To test if everything is working, you can run:

```bash
# Test without API (documentation tools only)
npx n8n-mcp

# The server should start and show available tools
```

## Security Notes

- **Never commit your API key** to version control
- Consider using environment variables for the API key
- The API key gives full access to your n8n instance - keep it secure!

## Next Steps

1. Get your API key from n8n
2. Update the `mcp.json` file with the key
3. Ask me to create or manage workflows for you!

Example requests you can make:
- "Create a workflow that monitors a website for changes"
- "Build a Slack notification workflow triggered by webhook"
- "Create an email automation that runs every morning"