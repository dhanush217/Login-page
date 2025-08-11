// Quick helper to set the authentication token in localStorage for testing
// Run this in browser console to set the token

const token = "143|XqMCRD7cbEz3uvbNhdPEUUEh3OpkV7pTo3VxcA9dc2493e1c";
localStorage.setItem('rental_admin_token', token);
console.log('Token set! You can now refresh the page and access the dashboard.');
window.location.href = '/';
