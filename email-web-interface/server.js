import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Read sent emails from MCP server's file
async function readSentEmailsFromMCP() {
  try {
    const sentEmailsPath = path.resolve(__dirname, '../email-mcp-server/sent-emails.json');
    const jsonContent = await fs.readFile(sentEmailsPath, 'utf-8');
    const sentEmails = JSON.parse(jsonContent);
    
    return sentEmails.map(email => ({
      ...email,
      type: 'sent'
    }));
  } catch (error) {
    console.log('No sent emails file found or error reading:', error.message);
    return [];
  }
}

// Clear sent emails from MCP server
async function resetMCPSentEmails() {
  try {
    const sentEmailsPath = path.resolve(__dirname, '../email-mcp-server/sent-emails.json');
    await fs.writeFile(sentEmailsPath, JSON.stringify([], null, 2));
    return true;
  } catch (error) {
    console.error('Error clearing sent emails:', error);
    return false;
  }
}

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// CSV parser function for single lines (kept for backward compatibility)
function parseCSVLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;
  let i = 0;

  while (i < line.length) {
    const char = line[i];
    
    if (char === '"') {
      if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
        // Escaped quote
        current += '"';
        i += 2;
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
        i++;
      }
    } else if (char === ',' && !inQuotes) {
      values.push(current);
      current = '';
      i++;
    } else {
      current += char;
      i++;
    }
  }
  
  values.push(current);
  return values;
}

// Full CSV parser that handles multiline fields
function parseFullCSV(csvContent) {
  const records = [];
  let current = [];
  let currentField = '';
  let inQuotes = false;
  let i = 0;

  while (i < csvContent.length) {
    const char = csvContent[i];
    
    if (char === '"') {
      if (inQuotes && i + 1 < csvContent.length && csvContent[i + 1] === '"') {
        // Escaped quote
        currentField += '"';
        i += 2;
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
        i++;
      }
    } else if (char === ',' && !inQuotes) {
      current.push(currentField);
      currentField = '';
      i++;
    } else if ((char === '\n' || char === '\r') && !inQuotes) {
      current.push(currentField);
      if (current.length > 0) {
        records.push(current);
      }
      current = [];
      currentField = '';
      // Skip \r\n sequences
      if (char === '\r' && i + 1 < csvContent.length && csvContent[i + 1] === '\n') {
        i += 2;
      } else {
        i++;
      }
    } else {
      currentField += char;
      i++;
    }
  }
  
  // Don't forget the last field and record
  if (currentField || current.length > 0) {
    current.push(currentField);
    records.push(current);
  }
  
  return records;
}

// Read emails from JSON
async function readEmailsFromJSON() {
  try {
    const jsonPath = path.resolve(__dirname, '../email-mcp-server/emails.json');
    const jsonContent = await fs.readFile(jsonPath, 'utf-8');
    const emailsData = JSON.parse(jsonContent);
    
    return emailsData.map((email, index) => ({
      id: index + 1,
      from: email.from,
      to: email.to,
      subject: email.subject,
      timestamp: email.timestamp,
      body: email.body,
      type: 'received'
    }));
  } catch (error) {
    console.error('Error reading emails:', error);
    return [];
  }
}

// API Routes
app.get('/api/emails', async (req, res) => {
  try {
    const receivedEmails = await readEmailsFromJSON();
    const sentEmails = await readSentEmailsFromMCP();
    const allEmails = [...receivedEmails, ...sentEmails].sort((a, b) => 
      new Date(b.timestamp) - new Date(a.timestamp)
    );
    res.json(allEmails);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/sent-emails', async (req, res) => {
  try {
    const sentEmails = await readSentEmailsFromMCP();
    res.json(sentEmails.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/reset', async (req, res) => {
  try {
    const success = await resetMCPSentEmails();
    if (success) {
      res.json({ success: true, message: 'Reset successful - cleared all MCP sent emails' });
    } else {
      res.status(500).json({ error: 'Failed to reset MCP sent emails' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove the send-email endpoint since we're only displaying MCP emails

app.listen(PORT, () => {
  console.log(`Email interface server running at http://localhost:${PORT}`);
});