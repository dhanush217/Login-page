/**
 * Business Types CLI
 * - Lists, creates, updates, and deletes business types.
 *
 * Usage:
 *   node node-scripts/business-types.js list
 *   node node-scripts/business-types.js create --name "Jewellers Rental" --description "This is some description" --status 2
 *   node node-scripts/business-types.js update --id 123 --name "New Name" --description "Updated" --status 1
 *   node node-scripts/business-types.js delete --id 123
 *
 * Auth:
 * - Reads token from ENV RENTAL_TOKEN, or from .rental_token (created by login.js).
 */
const fs = require('fs');
const path = require('path');

const API_BASE = 'https://demoapi.rentass.com/api/admin';
const TOKEN_FILE = path.join(__dirname, '.rental_token');

function readToken() {
  const envToken = process.env.RENTAL_TOKEN;
  if (envToken) return envToken.trim();
  if (fs.existsSync(TOKEN_FILE)) return fs.readFileSync(TOKEN_FILE, 'utf8').trim();
  console.error('Missing token. Run: node node-scripts/login.js or set RENTAL_TOKEN.');
  process.exit(1);
}

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
      out[key] = val;
    } else {
      out._.push(a);
    }
  }
  return out;
}

async function request(pathname, options = {}) {
  const token = readToken();
  const res = await fetch(`${API_BASE}${pathname}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...(options.headers || {})
    }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = `[${res.status}] ${JSON.stringify(data)}`;
    throw new Error(msg);
  }
  return data;
}

async function list() {
  const data = await request('/business-type');
  console.log(JSON.stringify(data, null, 2));
}

async function create({ name, description = '', status = '2' }) {
  if (!name) throw new Error('Missing --name');
  const payload = { name, description, status: Number(status) };
  const data = await request('/business-type', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  console.log(JSON.stringify(data, null, 2));
}

async function update({ id, name, description = '', status }) {
  if (!id) throw new Error('Missing --id');
  if (!name) throw new Error('Missing --name');
  if (!status) throw new Error('Missing --status');
  const payload = { name, description, status: Number(status) };
  const data = await request(`/business-type/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  });
  console.log(JSON.stringify(data, null, 2));
}

async function remove({ id }) {
  if (!id) throw new Error('Missing --id');
  const data = await request(`/business-type/${id}`, { method: 'DELETE' });
  console.log(JSON.stringify(data, null, 2));
}

async function main() {
  const args = parseArgs(process.argv);
  const cmd = args._[0];
  try {
    if (cmd === 'list') return await list();
    if (cmd === 'create') return await create(args);
    if (cmd === 'update') return await update(args);
    if (cmd === 'delete') return await remove(args);
    console.log(`Unknown or missing command.
Usage:
  node node-scripts/business-types.js list
  node node-scripts/business-types.js create --name "Name" --description "Desc" --status 1|2
  node node-scripts/business-types.js update --id 123 --name "Name" --description "Desc" --status 1|2
  node node-scripts/business-types.js delete --id 123`);
    process.exit(1);
  } catch (err) {
    console.error('Error:', err.message || err);
    process.exit(1);
  }
}

main();
