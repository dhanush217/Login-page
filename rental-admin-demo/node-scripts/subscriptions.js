/**
 * Subscriptions CLI
 * - Lists, creates, updates, and deletes subscriptions.
 *
 * Usage:
 *   node node-scripts/subscriptions.js list
 *   node node-scripts/subscriptions.js create --user_id 0 --business_id 1 --plan Trial --active_from "2025-04-21 00:00:00" --expire_at "2025-05-21 00:00:00"
 *   node node-scripts/subscriptions.js update --id 10 --user_id 0 --business_id 1 --plan Month --active_from "2025-04-21 00:00:00" --expire_at "2025-06-21 00:00:00"
 *   node node-scripts/subscriptions.js delete --id 10
 *
 * Helpers:
 *   node node-scripts/subscriptions.js businesses --start 0 --length 10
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

// Commands

async function list() {
  const data = await request('/subscriptions');
  console.log(JSON.stringify(data, null, 2));
}

function validatePlan(plan) {
  const allowed = ['Trial', 'Month', 'Year'];
  if (!allowed.includes(plan)) {
    throw new Error(`Invalid --plan. Allowed: ${allowed.join(', ')}`);
  }
}

function assertDateFormat(label, s) {
  // Basic format hint (server will validate strictly)
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s)) {
    throw new Error(`${label} must be "YYYY-MM-DD HH:mm:ss"`);
  }
}

async function create(args) {
  const { user_id, business_id, plan, active_from, expire_at } = args;
  if (!user_id) throw new Error('Missing --user_id');
  if (!business_id) throw new Error('Missing --business_id');
  if (!plan) throw new Error('Missing --plan');
  if (!active_from) throw new Error('Missing --active_from');
  if (!expire_at) throw new Error('Missing --expire_at');
  validatePlan(plan);
  assertDateFormat('active_from', active_from);
  assertDateFormat('expire_at', expire_at);

  const payload = { user_id: String(user_id), business_id: String(business_id), plan, active_from, expire_at };
  const data = await request('/subscriptions', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  console.log(JSON.stringify(data, null, 2));
}

async function update(args) {
  const { id, user_id, business_id, plan, active_from, expire_at } = args;
  if (!id) throw new Error('Missing --id');
  if (!user_id) throw new Error('Missing --user_id');
  if (!business_id) throw new Error('Missing --business_id');
  if (!plan) throw new Error('Missing --plan');
  if (!active_from) throw new Error('Missing --active_from');
  if (!expire_at) throw new Error('Missing --expire_at');
  validatePlan(plan);
  assertDateFormat('active_from', active_from);
  assertDateFormat('expire_at', expire_at);

  const payload = { user_id: String(user_id), business_id: String(business_id), plan, active_from, expire_at };
  const data = await request(`/subscriptions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  });
  console.log(JSON.stringify(data, null, 2));
}

async function remove({ id }) {
  if (!id) throw new Error('Missing --id');
  const data = await request(`/subscriptions/${id}`, { method: 'DELETE' });
  console.log(JSON.stringify(data, null, 2));
}

async function businesses({ start = '0', length = '10' }) {
  const data = await request(`/business?start=${start}&length=${length}`);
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
    if (cmd === 'businesses') return await businesses(args);
    console.log(`Unknown or missing command.
Usage:
  node node-scripts/subscriptions.js list
  node node-scripts/subscriptions.js create --user_id 0 --business_id 1 --plan Trial|Month|Year --active_from "YYYY-MM-DD HH:mm:ss" --expire_at "YYYY-MM-DD HH:mm:ss"
  node node-scripts/subscriptions.js update --id 10 --user_id 0 --business_id 1 --plan Trial|Month|Year --active_from "YYYY-MM-DD HH:mm:ss" --expire_at "YYYY-MM-DD HH:mm:ss"
  node node-scripts/subscriptions.js delete --id 10
  node node-scripts/subscriptions.js businesses --start 0 --length 10`);
    process.exit(1);
  } catch (err) {
    console.error('Error:', err.message || err);
    process.exit(1);
  }
}

main();
