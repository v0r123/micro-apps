export interface Permission {
    category: 'api' | 'ui' | 'data';
    action: string;
    constant?: string;
}
export interface PermissionPreset {
    id: string;
    name: string;
    description: string;
    permissions: Permission[];
    extends?: string[];
}
export interface Restriction {
    preset: string;
    key: string;
    reason: string;
    grantedBy?: string;
    expiresAt?: Date;
}
