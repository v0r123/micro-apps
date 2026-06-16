import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './app/App';

const mockShellAPI: any = {
  version: '1.0.0',
  state: {
    useAuth: () => ({ user: null, token: null, isAuthenticated: false }),
    useOrganization: () => ({ current: null, available: [] }),
    usePermissions: () => ({ rolePresets: [], restrictions: [], effectivePermissions: new Set() }),
    useFeatureFlags: () => ({}),
  },
  permissions: {
    can: () => true,
    getRestriction: () => null,
    requirePermission: () => {},
  },
  navigation: {
    navigate: (path: string) => console.log('Navigate:', path),
    registerRoutes: () => {},
  },
  ui: {
    registerMenuItem: () => {},
    registerWidget: () => {},
  },
  events: {
    on: () => () => {},
    emit: () => {},
  },
};

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <App shellAPI={mockShellAPI} />
  </React.StrictMode>
);