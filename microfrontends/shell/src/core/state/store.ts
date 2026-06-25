import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { 
  AuthState, 
  OrganizationState, 
  PermissionsState, 
  FeatureFlagsState 
} from '@mfe/types';

interface GlobalState {
  _version: string;
  auth: AuthState;
  organization: OrganizationState;
  permissions: PermissionsState;
  featureFlags: FeatureFlagsState;
  
  _actions: {
    setAuth: (auth: AuthState) => void;
    setOrganization: (org: any) => void;
    updatePermissions: (update: Partial<PermissionsState>) => void;
  };
}

export const useGlobalStore = create<GlobalState>()(
  devtools(
    (set) => ({
      _version: '1.0.0',
      
      auth: {
        user: null,
        token: null,
        isAuthenticated: false,
      },
      
      organization: {
        current: null,
        available: [],
      },
      
      permissions: {
        rolePresets: [],
        restrictions: [],
        effectivePermissions: new Set(),
      },
      
      featureFlags: {},
      
      _actions: {
        setAuth: (auth) => set({ auth }),
        setOrganization: (org) => set((state) => ({
          organization: { ...state.organization, current: org },
        })),
        updatePermissions: (update) => set((state) => ({
          permissions: { ...state.permissions, ...update },
        })),
      },
    }),
    { name: 'MDM-GlobalStore' }
  )
);
