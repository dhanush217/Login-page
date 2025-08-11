/**
 * Login script
 * - Logs in and prints the token to stdout.
 * - Uses RENTAL_EMAIL and RENTAL_PASSWORD env vars, with sensible defaults.
 * - Saves token to .rental_token for reuse by other scripts.
 *
 * Run:
 *   node node-scripts/login.js
 */
const fs = require('fs');
const path = require('path');

const API_BASE = 'https://demoapi.rentass.com/api/admin';
const EMAIL = process.env.RENTAL_EMAIL || 'admin@rental.com';
const PASSWORD = process.env.RENTAL_PASSWORD || 'Admin@1234';
const TOKEN_FILE = path.join(__dirname, '.rental_token');

async function main() {
  try {
    const res = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: EMAIL, password: PASSWORD })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`[${res.status}] ${JSON.stringify(data)}`);
    const token = data.token;
    if (!token) throw new Error('No token in response.');
    fs.writeFileSync(TOKEN_FILE, token, 'utf8');
    console.log(token);
  } catch (err) {
    console.error('Login failed:', err.message || err);
    process.exit(1);
  }
}

main();
