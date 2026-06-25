import { PermissionPreset, Restriction } from "./permissions";
export interface User {
    id: string;
    email: string;
    name: string;
}
export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
}
export interface Organization {
    id: string;
    name: string;
}
export interface OrganizationState {
    current: Organization | null;
    available: Organization[];
}
export interface FeatureFlagsState {
    [key: string]: boolean | string | number;
}
export interface PermissionsState {
    rolePresets: PermissionPreset[];
    restrictions: Restriction[];
    effectivePermissions: Set<string>;
}
