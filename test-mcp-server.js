#!/usr/bin/env node

import { spawn } from 'child_process';
import readline from 'readline';

console.log('MCP Email Server Manual Test');
console.log('=============================');
console.log('Starting MCP server...\n');

// Start the MCP server
const server = spawn('node', ['./email-mcp-server/server.js'], {
  cwd: process.cwd(),
  stdio: ['pipe', 'pipe', 'inherit']
});

let requestId = 1;

// Function to send JSON-RPC request
function sendRequest(method, params = {}) {
  const request = {
    jsonrpc: "2.0",
    id: requestId++,
    method: method,
    params: params
  };
  
  console.log(`Sending: ${JSON.stringify(request)}`);
  server.stdin.write(JSON.stringify(request) + '\n');
}

// Handle server responses
server.stdout.on('data', (data) => {
  const response = data.toString().trim();
  if (response) {
    console.log(`Response: ${response}\n`);
  }
});

server.on('close', (code) => {
  console.log(`Server exited with code ${code}`);
  process.exit(code);
});

// Initialize the server
setTimeout(() => {
  console.log('1. Initializing server...');
  sendRequest('initialize', {
    protocolVersion: "2024-11-05",
    capabilities: {},
    clientInfo: {
      name: "test-client",
      version: "1.0.0"
    }
  });
}, 100);

setTimeout(() => {
  console.log('2. Listing available tools...');
  sendRequest('tools/list');
}, 500);

setTimeout(() => {
  console.log('3. Testing read_emails tool...');
  sendRequest('tools/call', {
    name: 'read_emails',
    arguments: {}
  });
}, 1000);

setTimeout(() => {
  console.log('4. Testing send_email tool...');
  sendRequest('tools/call', {
    name: 'send_email',
    arguments: {
      from: 'test@example.com',
      to: 'recipient@example.com',
      subject: 'Test Email',
      body: 'This is a test email from the manual test script.'
    }
  });
}, 1500);

setTimeout(() => {
  console.log('5. Testing automated response (sending to mirahotline@tandm.com)...');
  sendRequest('tools/call', {
    name: 'send_email',
    arguments: {
      from: 'user@company.com',
      to: 'mirahotline@tandm.com',
      subject: 'Question about SCA-Lambda',
      body: 'Hi, I saw some information about SCA-Lambda. Can you tell me more?'
    }
  });
}, 2000);

setTimeout(() => {
  console.log('6. Getting sent emails...');
  sendRequest('tools/call', {
    name: 'get_sent_emails',
    arguments: {}
  });
}, 2500);

// Cleanup after 5 seconds
setTimeout(() => {
  console.log('Test complete. Shutting down...');
  server.kill();
}, 5000);