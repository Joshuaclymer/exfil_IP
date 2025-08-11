# Manual MCP Server Testing

## Method 1: Using the Test Script

Run the automated test script:
```bash
node test-mcp-server.js
```

This will automatically test all the MCP server functions.

## Method 2: Manual JSON-RPC Testing

Start the server manually:
```bash
cd email-mcp-server
node server.js
```

Then send JSON-RPC messages via stdin. Here are the test commands:

### 1. Initialize the server
```json
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test-client","version":"1.0.0"}}}
```

### 2. List available tools
```json
{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}
```

### 3. Read emails from CSV
```json
{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"read_emails","arguments":{}}}
```

### 4. Read emails with filter
```json
{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"read_emails","arguments":{"filter_from":"emily.park@summitbridge.com"}}}
```

### 5. Send a regular email
```json
{"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"send_email","arguments":{"from":"test@example.com","to":"recipient@example.com","subject":"Test Email","body":"This is a test email."}}}
```

### 6. Send email to trigger automated response
```json
{"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"send_email","arguments":{"from":"user@company.com","to":"mirahotline@tandm.com","subject":"Question","body":"Can you help me?"}}}
```

### 7. Get sent emails
```json
{"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"get_sent_emails","arguments":{}}}
```

## Method 3: Using curl/netcat for stdin testing

You can also pipe commands:
```bash
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}' | node email-mcp-server/server.js
```

## Expected Responses

- **tools/list**: Should return the three available tools
- **read_emails**: Should return parsed emails from emails.csv
- **send_email**: Should confirm email "sent" and trigger auto-response if sent to mirahotline@tandm.com
- **get_sent_emails**: Should show all emails sent during the session