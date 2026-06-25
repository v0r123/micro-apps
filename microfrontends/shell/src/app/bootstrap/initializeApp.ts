import { useGlobalStore } from "@core/state/store";

export async function initializeApp(): Promise<void> {
  console.log('[Shell] Initializing application...');

  // Mock: Load user permissions
  const mockPermissions = {
    rolePresets: [
      {
        id: 'admin',
        name: 'Administrator',
        description: 'Full access',
        permissions: [
          { category: 'api' as const, action: 'create', constant: 'users' },
          { category: 'api' as const, action: 'delete', constant: 'users' },
          { category: 'ui' as const, action: 'view', constant: 'admin-panel' },
          { category: 'ui' as const, action: 'view', constant: 'plugins' },
          { category: 'ui' as const, action: 'view', constant: 'analytics' },
          { category: 'ui' as const, action: 'view', constant: 'notifications' },
          { category: 'ui' as const, action: 'view', constant: 'charts' },
          { category: 'ui' as const, action: 'view', constant: 'theme-customizer' },
          { category: 'ui' as const, action: 'view', constant: 'api-manager' },
          { category: 'ui' as const, action: 'view', constant: 'keyboard-shortcuts' },
          { category: 'ui' as const, action: 'view', constant: 'slot' },
          { category: 'ui' as const, action: 'view', constant: 'plugin-creator' },
        ],
      },
    ],
    restrictions: [],
  };

  const store = useGlobalStore.getState();
  store._actions.updatePermissions({
    rolePresets: mockPermissions.rolePresets,
    restrictions: mockPermissions.restrictions,
    effectivePermissions: new Set(),
  });

  // Mock: Set auth
  store._actions.setAuth({
    user: { id: '1', email: 'admin@example.com', name: 'Admin User' },
    token: 'mock-token',
    isAuthenticated: true,
  });

  console.log('[Shell] Application initialized');
}