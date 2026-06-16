import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { MicrofrontendRegistry } from './MicrofrontendRegistry';
import { useShellAPI } from '../ShellAPIProvider';

const MicrofrontendRegistryContext = createContext<MicrofrontendRegistry | null>(null);

export const MicrofrontendRegistryProvider: React.FC<{ children: React.ReactNode }> = ({ 
  children 
}) => {
  const shellAPI = useShellAPI();
  const [initialized, setInitialized] = useState(false);
  
  const registry = useMemo(() => {
    return new MicrofrontendRegistry(shellAPI);
  }, [shellAPI]);
  
  useEffect(() => {
    registry.initialize().then(() => {
      console.log('[MF Registry] Initialized with dynamic loading');
      setInitialized(true);
    });
  }, [registry]);
  
  if (!initialized) {
    return <div>Initializing Microfrontends...</div>;
  }
  
  return (
    <MicrofrontendRegistryContext.Provider value={registry}>
      {children}
    </MicrofrontendRegistryContext.Provider>
  );
};

export const useMicrofrontendRegistry = () => {
  const context = useContext(MicrofrontendRegistryContext);
  if (!context) {
    throw new Error('useMicrofrontendRegistry must be used within MicrofrontendRegistryProvider');
  }
  return context;
};