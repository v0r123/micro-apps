import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import App from './app/App';
import './shared/i18n/config';
import { initializeApp } from 'app/bootstrap';
import { ThemeManager } from './core/theme/ThemeManager';

(window as any).React = React;
(window as any).ReactDOM = ReactDOM;

(window as any).__THEME_MANAGER__ = ThemeManager;

ThemeManager.loadTheme();

initializeApp().then(() => {
  const root = ReactDOM.createRoot(document.getElementById('root')!);
  root.render(
    <React.StrictMode>
      <Suspense fallback={<div>Loading translations...</div>}>
        <App />
      </Suspense>
    </React.StrictMode>
  );
});
