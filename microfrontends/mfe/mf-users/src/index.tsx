import React from 'react';
import ReactDOM from 'react-dom/client';
import { MicrofrontendLifecycle, ShellAPI } from '@mdm/types';
import App from './app/App';
import initializeSettingsI18n from './shared/i18n';

let shellAPI: ShellAPI;

const lifecycle: MicrofrontendLifecycle = {
  async bootstrap(api: ShellAPI) {
    console.log('[MF Users] Bootstrap');
    shellAPI = api;

    initializeSettingsI18n();
  },

  async mount(container: HTMLElement, props) {
    console.log('[MF Users] Mount');

    let root = (container as any).__REACT_ROOT__;
    if (!root) {
      root = ReactDOM.createRoot(container);
      (container as any).__REACT_ROOT__ = root;
    }

    root.render(
      <React.StrictMode>
        <App shellAPI={shellAPI} />
      </React.StrictMode>
    );

    (container as any).__REACT_ROOT__ = root;
  },

  async unmount(container: HTMLElement) {
    console.log('[MF Users] Unmount');
    const root = (container as any).__REACT_ROOT__;
    if (root) {
      setTimeout(() => {
        root.unmount();
        delete (container as any).__REACT_ROOT__;
      }, 0);
    }
  },
};

export default lifecycle;