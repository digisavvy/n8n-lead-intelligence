#!/bin/bash

echo "Please enter your n8n API key:"
read -s N8N_API_KEY
echo ""

export N8N_API_KEY
node duplicate-workflow.js