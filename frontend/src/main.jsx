import React from 'react';
import ReactDOM from 'react-dom/client';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: { mode: 'light', primary: { main: '#4f46e5' }, secondary: { main: '#0f172a' } },
  shape: { borderRadius: 12 }
});

const queryClient = new QueryClient();

function ErrorBoundaryShim({ children }) {
  // Functional shim to verify React is mounted; we already have a class boundary in App.
  return children;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ErrorBoundaryShim>
            <App />
          </ErrorBoundaryShim>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  </React.StrictMode>
);
