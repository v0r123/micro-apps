import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { ShellAPI } from '@mdm/types';
import { createShellAPI, initializeShellAPI, permissionResolver } from '../../shared/api/shellAPI';
import { useGlobalStore } from '../../core/state/store';
import { PermissionResolver } from '../../core/permissions/PermissionResolver';

const ShellAPIContext = createContext<ShellAPI | null>(null);

export const ShellAPIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const permissions = useGlobalStore((state) => state.permissions);

  const api = useMemo(() => {
    const resolver = new PermissionResolver(
      permissions.rolePresets,
      permissions.restrictions
    );
    return createShellAPI(useGlobalStore, resolver);
  }, [permissions]);

  useEffect(() => {
    (window as any).__SHELL_API__ = api;

    return () => {
      delete (window as any).__SHELL_API__;
    };
  }, [api]);

  return (
    <ShellAPIContext.Provider value={api}>
      {children}
    </ShellAPIContext.Provider>
  );
};

export const useShellAPI = () => {
  const context = useContext(ShellAPIContext);
  if (!context) throw new Error('useShellAPI must be used within ShellAPIProvider');
  return context;
};
