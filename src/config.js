// Configuration for the Leaderboard MFE
const isProd = process.env.NODE_ENV === 'production';
const envApiBase = process.env.REACT_APP_API_BASE;
const browserOrigin = typeof window !== 'undefined' ? window.location.origin : '';

let apiBase = isProd
  ? (envApiBase || browserOrigin)
  : (envApiBase || 'http://localhost:8080');

if (isProd && apiBase.includes('localhost')) {
  apiBase = browserOrigin || apiBase;
}

const config = {
  // API Base URL - use development URL by default
  apiBase,

  // Organization ID
  orgId: process.env.REACT_APP_ORG_ID || 'default-org-id',

  // Refresh interval for leaderboard data (in milliseconds)
  refreshInterval: parseInt(process.env.REACT_APP_REFRESH_INTERVAL) || 30000, // 30 seconds

  // App title
  appTitle: process.env.REACT_APP_TITLE || 'Race Leaderboard'
};

export default config;
