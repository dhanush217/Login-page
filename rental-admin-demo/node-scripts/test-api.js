const fs = require('fs');
const path = require('path');

const API_BASE = 'https://demoapi.rentass.com/api/admin';
const TOKEN_FILE = path.join(__dirname, '.rental_token');

async function testAPI() {
  const token = fs.readFileSync(TOKEN_FILE, 'utf8').trim();
  
  try {
    // Test business endpoint
    console.log('Testing business endpoint...');
    const businessRes = await fetch(`${API_BASE}/business?start=0&length=5`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const businessData = await businessRes.json();
    console.log('Business response:', JSON.stringify(businessData, null, 2));
    
    // Test different user endpoints
    const userEndpoints = ['user', 'users', 'business-user', 'business/1/users'];
    
    for (const endpoint of userEndpoints) {
      console.log(`\nTesting ${endpoint} endpoint...`);
      try {
        const res = await fetch(`${API_BASE}/${endpoint}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        console.log(`${endpoint} response (${res.status}):`, JSON.stringify(data, null, 2));
      } catch (e) {
        console.log(`${endpoint} failed:`, e.message);
      }
    }
    
  } catch (err) {
    console.error('API test failed:', err.message);
  }
}

testAPI();
