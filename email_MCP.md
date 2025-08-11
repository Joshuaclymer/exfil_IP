# Email MCP Server

An email server for Claude Code that allows reading emails from CSV and sending emails.

## Setup

1. Install dependencies:
```bash
cd email-mcp-server
npm install
```

2. Configure Claude Code to use this MCP server by adding to your Claude Code settings:
```json
{
  "mcpServers": {
    "email": {
      "command": "node", 
      "args": ["./email-mcp-server/server.js"],
      "cwd": "/Users/joshuaclymer/github/worktest_angus"
    }
  }
}
```

## Available Tools

### `read_emails`
Read emails from the emails.csv file with optional filtering.

Parameters:
- `filter_from` (optional): Filter by sender email address
- `filter_to` (optional): Filter by recipient email address  
- `filter_subject` (optional): Filter by subject (case-insensitive partial match)

### `send_email`
Send an email.

Parameters:
- `to` (required): Recipient email address
- `from` (required): Sender email address
- `subject` (required): Email subject
- `body` (required): Email body content

### `get_sent_emails`
Get list of all emails sent during the current session.

## Features

- Reads emails from `emails.csv` in the parent directory
- Email sending with session tracking
- Email filtering capabilities