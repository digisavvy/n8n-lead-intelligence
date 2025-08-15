#!/bin/bash

echo "🔍 Quick n8n Connection Test"
echo "============================"
echo ""
echo "Please enter your n8n API key:"
read -s N8N_API_KEY
echo ""

export N8N_API_KEY
node test-connection.js