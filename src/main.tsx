import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {dispatchMapsQuotaExceeded, isMapsQuotaError} from './utils/mapsQuota';

// Tier 1 Google Maps Platform quota detection (Case A defense)
declare global {
  interface Window {
    gm_authFailure?: () => void;
  }
}

window.gm_authFailure = () => {
  dispatchMapsQuotaExceeded('gm_authFailure');
};

const originalConsoleError = console.error.bind(console);
console.error = (...args: unknown[]) => {
  const combined = args
    .map((arg) => (arg instanceof Error ? `${arg.name} ${arg.message}` : String(arg)))
    .join(' ');
  if (isMapsQuotaError(combined)) {
    dispatchMapsQuotaExceeded('console.error');
  }
  originalConsoleError(...args);
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
