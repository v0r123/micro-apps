import { ShellAPI } from '@mdm/types';
import { PermissionResolver } from '../../core/permissions/PermissionResolver';
import { useGlobalStore } from '../../core/state/store';
import toast from 'react-hot-toast';

export let permissionResolver: PermissionResolver;

export function initializeShellAPI(): void {
  const state = useGlobalStore.getState();
  permissionResolver = new PermissionResolver(
    state.permissions.rolePresets,
    state.permissions.restrictions
  );
}

export function createShellAPI(
  store: any,
  permissionResolver: PermissionResolver
): ShellAPI {
  return {
    version: '1.0.0',

    state: {
      useAuth: () => store((state: any) => state.auth),
      useOrganization: () => store((state: any) => state.organization),
      usePermissions: () => store((state: any) => state.permissions),
      useFeatureFlags: () => store((state: any) => state.featureFlags),

      getAuth: () => useGlobalStore.getState().auth,
      getOrganization: () => useGlobalStore.getState().organization,
      getPermissions: () => useGlobalStore.getState().permissions,
      getFeatureFlags: () => useGlobalStore.getState().featureFlags,
    },

    permissions: {
      can: (category, action, constant?) =>
        permissionResolver.can(category, action, constant),

      getRestriction: (permission) =>
        permissionResolver.getRestriction(permission),

      requirePermission: (permission) => {
        const allowed = permissionResolver.can(
          permission.category,
          permission.action,
          permission.constant
        );
        if (!allowed) {
          throw new Error('Permission denied');
        }
      },
    },

    navigation: {
      navigate: (path) => {
        console.log('[ShellAPI] Navigate to:', path);
      },
      registerRoutes: (routes) => {
        console.log('[ShellAPI] Register routes:', routes);
      },
    },

    ui: {
      registerMenuItem: (item) => {
        console.log('[ShellAPI] Register menu item:', item);
      },
      registerWidget: (widget) => {
        console.log('[ShellAPI] Register widget:', widget);
      },
      showNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
        console.log('[ShellAPI] Notification:', message, type);

        switch (type) {
          case 'success':
            toast.success(message);
            break;
          case 'error':
            toast.error(message);
            break;
          case 'warning':
            toast(message, {
              icon: '⚠️',
              style: {
                background: '#ff9800',
                color: '#fff',
              },
            });
            break;
          case 'info':
          default:
            toast(message, {
              icon: 'ℹ️',
              style: {
                background: '#2196f3',
                color: '#fff',
              },
            });
            break;
        }
      }
    },

    events: {
      on: (event, handler) => {
        console.log('[ShellAPI] Subscribe to event:', event);
        return () => { };
      },
      emit: (event, payload) => {
        console.log('[ShellAPI] Emit event:', event, payload);
      },
    },
  };
}