# Rental Admin Demo

This workspace contains:
- React demo (open `react-demo/index.html` in a browser).
- Node.js scripts (run with `node`).

APIs used:
- POST https://demoapi.rentass.com/api/admin/login
- Business Types CRUD: https://demoapi.rentass.com/api/admin/business-type
- Subscriptions CRUD: https://demoapi.rentass.com/api/admin/subscriptions
- Fetch Businesses: https://demoapi.rentass.com/api/admin/business?start=0&length=10

## React Demo
Open: `react-demo/index.html` (no build step required).

Features:
- Login to get token
- Create and list Business Types
- Fetch Businesses (for subscription select)
- Create Subscription
- Styled "attractive" UI

## Node Scripts
Install deps:
- (No external deps required if using fetch via Node 18+. If you are on older Node, install axios.)

Examples:
- `node node-scripts/login.js`
- `node node-scripts/business-types.js`
- `node node-scripts/subscriptions.js`

Set environment variables:
- RENTAL_EMAIL (default admin@rental.com)
- RENTAL_PASSWORD (default Admin@1234)
- RENTAL_TOKEN (optional; scripts will login if absent)
