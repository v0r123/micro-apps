import { AuthState, OrganizationState, PermissionsState, FeatureFlagsState } from './state';
import { Permission, Restriction } from './permissions';
import { RouteDefinition, MenuItem, WidgetDefinition } from './ui';
export interface ShellAPI {
    version: string;
    state: ShellStateAPI;
    permissions: PermissionAPI;
    navigation: NavigationAPI;
    ui: UIAPI;
    events: EventsAPI;
}
export interface ShellStateAPI {
    useAuth: () => AuthState;
    useOrganization: () => OrganizationState;
    usePermissions: () => PermissionsState;
    useFeatureFlags: () => FeatureFlagsState;
    getAuth: () => any;
    getOrganization: () => any;
    getPermissions: () => any;
    getFeatureFlags: () => any;
}
export interface PermissionAPI {
    can: (category: string, action: string, constant?: string) => boolean;
    getRestriction: (permission: Permission) => Restriction | null;
    requirePermission: (permission: Permission) => void;
}
export interface NavigationAPI {
    navigate: (path: string) => void;
    registerRoutes: (routes: RouteDefinition[]) => void;
}
export interface UIAPI {
    registerMenuItem: (item: MenuItem) => void;
    registerWidget: (widget: WidgetDefinition) => void;
    showNotification: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}
export interface EventsAPI {
    on: (event: string, handler: Function) => () => void;
    emit: (event: string, payload: unknown) => void;
}
