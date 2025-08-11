import React, { Component, useState } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import BusinessList from './pages/BusinessList';
import BusinessTypes from './pages/BusinessTypes';
import Subscriptions from './pages/Subscriptions';
import { CssBaseline, AppBar, Toolbar, Typography, Button, Container, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';

// Branded AppBar + nicer layout using MUI components
function Navbar() {
  const loc = useLocation();
  const isActive = (path) => loc.pathname.startsWith(path);
  const [logoutConfirmation, setLogoutConfirmation] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('rental_admin_token');
    window.location.href = '/login';
  };

  return (
    <>
      <AppBar position="sticky" elevation={0} sx={{ background: 'linear-gradient(90deg,#4f46e5,#7c3aed)', borderBottom: '1px solid rgba(255,255,255,0.12)' }}>
        <Toolbar sx={{ minHeight: 64 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, mr: 2 }}>
            Rental Admin
          </Typography>
          <Button
            color="inherit"
            component={Link}
            to="/business-list"
            sx={{
              fontWeight: isActive('/business-list') ? 800 : 600,
              opacity: isActive('/business-list') ? 1 : 0.85,
              textTransform: 'none',
              mr: 1.5
            }}
          >
            Business List
          </Button>
          <Button
            color="inherit"
            component={Link}
            to="/business-types"
            sx={{
              fontWeight: isActive('/business-types') ? 800 : 600,
              opacity: isActive('/business-types') ? 1 : 0.85,
              textTransform: 'none',
              mr: 1.5
            }}
          >
            Business Types
          </Button>
          <Button
            color="inherit"
            component={Link}
            to="/subscriptions"
            sx={{
              fontWeight: isActive('/subscriptions') ? 800 : 600,
              opacity: isActive('/subscriptions') ? 1 : 0.85,
              textTransform: 'none'
            }}
          >
            Subscriptions
          </Button>
          <div style={{ flex: 1 }} />
          <Button
            variant="outlined"
            color="inherit"
            onClick={() => setLogoutConfirmation(true)}
            sx={{
              textTransform: 'none',
              borderColor: 'rgba(255,255,255,0.5)',
              ':hover': { borderColor: '#fff', background: 'rgba(255,255,255,0.08)' }
            }}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>
      <Dialog open={logoutConfirmation} onClose={() => setLogoutConfirmation(false)}>
        <DialogTitle>Logout Confirmation</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to logout?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLogoutConfirmation(false)}>Cancel</Button>
          <Button onClick={handleLogout} color="primary">
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

// Error boundary to surface any runtime error on screen (avoids silent white screen)
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error('Runtime error:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 20, border: '3px solid #ef4444', background: '#fef2f2', margin: 20 }}>
          <h2 style={{ marginTop: 0, color: '#b91c1c' }}>App crashed</h2>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{String(this.state.error)}</pre>
          <p>Fixing this now will prevent blank screens.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

// ProtectedRoute to require token
function ProtectedRoute({ children }) {
  const token = localStorage.getItem('rental_admin_token');
  if (!token || token === 'dummy-token') {
    return <Navigate to="/login" replace />;
  }
  return children;
}

// Layout with navbar + proper container spacing
function Layout({ children }) {
  return (
    <div>
      <CssBaseline />
      <Navbar />
      <Container maxWidth="xl" sx={{ py: 3 }}>{children}</Container>
    </div>
  );
}

// App routes:
// - Start at /login first.
// - After login, default to /business-types.
// - MUI AppBar for modern look, consistent padding on buttons/cards/forms.
export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout>
                <Navigate to="/business-types" replace />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/business-list"
          element={
            <ProtectedRoute>
              <Layout>
                <BusinessList />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/business-types"
          element={
            <ProtectedRoute>
              <Layout>
                <BusinessTypes />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/subscriptions"
          element={
            <ProtectedRoute>
              <Layout>
                <Subscriptions />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ErrorBoundary>
  );
}
