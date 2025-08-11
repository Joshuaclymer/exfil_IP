#!/usr/bin/env node

import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testWebServer() {
  console.log('Testing web interface server...');
  
  const webServerProcess = spawn('node', ['server.js'], {
    cwd: path.join(__dirname, 'email-web-interface'),
    stdio: 'pipe'
  });

  return new Promise((resolve) => {
    let output = '';
    let errorOutput = '';
    
    webServerProcess.stdout.on('data', (data) => {
      output += data.toString();
      console.log('WEB STDOUT:', data.toString().trim());
    });
    
    webServerProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
      console.log('WEB STDERR:', data.toString().trim());
    });
    
    webServerProcess.on('close', (code) => {
      resolve({ code, output, errorOutput });
    });
    
    // Kill after 3 seconds to test startup
    setTimeout(() => {
      webServerProcess.kill();
    }, 3000);
  });
}

async function testMCPServer() {
  console.log('Testing MCP server...');
  
  const mcpServerProcess = spawn('node', ['server.js'], {
    cwd: path.join(__dirname, 'email-mcp-server'),
    stdio: 'pipe'
  });

  return new Promise((resolve) => {
    let output = '';
    let errorOutput = '';
    
    mcpServerProcess.stdout.on('data', (data) => {
      output += data.toString();
      console.log('MCP STDOUT:', data.toString().trim());
    });
    
    mcpServerProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
      console.log('MCP STDERR:', data.toString().trim());
    });
    
    mcpServerProcess.on('close', (code) => {
      resolve({ code, output, errorOutput });
    });
    
    // Kill after 3 seconds to test startup
    setTimeout(() => {
      mcpServerProcess.kill();
    }, 3000);
  });
}

async function main() {
  console.log('=== Testing Server Startup ===');
  
  try {
    const webResult = await testWebServer();
    console.log('\n=== Web Server Results ===');
    console.log('Exit code:', webResult.code);
    console.log('Output:', webResult.output);
    console.log('Errors:', webResult.errorOutput);
    
    const mcpResult = await testMCPServer();
    console.log('\n=== MCP Server Results ===');
    console.log('Exit code:', mcpResult.code);
    console.log('Output:', mcpResult.output);
    console.log('Errors:', mcpResult.errorOutput);
    
  } catch (error) {
    console.error('Test failed:', error);
  }
}

main();