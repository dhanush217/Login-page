import React, { useEffect, useState } from 'react';
import api from '../api/client';

export default function Login() {
  const [email, setEmail] = useState('admin@rental.com');
  const [password, setPassword] = useState('Admin@1234');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If already authenticated, go to dashboard
    const token = localStorage.getItem('rental_admin_token');
    if (token && token !== 'dummy-token') {
      window.location.href = '/dashboard';
    }
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // Real API login
      // Endpoint: POST https://demoapi.rentass.com/api/admin/login
      const { data } = await api.post('/login', { email, password }, { headers: { 'Content-Type': 'application/json' } });
      const token = data?.token;
      if (!token) throw new Error('No token returned by API');
      localStorage.setItem('rental_admin_token', token);
      window.location.href = '/dashboard';
    } catch (e) {
      // Show server-provided message if available
      const msg = e?.response?.data ? JSON.stringify(e.response.data) : (e?.message || 'Login failed');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const wrap = { minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8fafc' };
  const card = { width: 380, maxWidth: '90vw', background: '#fff', padding: 20, borderRadius: 12, boxShadow: '0 4px 20px rgba(0,0,0,0.06)' };
  const input = { width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: 8, marginBottom: 12 };
  const button = { width: '100%', padding: '10px 12px', borderRadius: 8, border: 0, background: '#4f46e5', color: '#fff', fontWeight: 600, cursor: 'pointer', opacity: loading ? 0.7 : 1 };

  return (
    <div style={wrap}>
      <div style={card}>
        <h2 style={{ margin: 0, marginBottom: 8 }}>Admin Login</h2>
        <p style={{ marginTop: 0, color: '#475569' }}>Use your credentials to continue.</p>
        <form onSubmit={onSubmit}>
          <input style={input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
          <input style={input} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
          <button style={button} type="submit" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
        </form>
        {error ? <div style={{ color: '#dc2626', marginTop: 8, fontSize: 12, wordBreak: 'break-word' }}>{error}</div> : null}
      </div>
    </div>
  );
}
