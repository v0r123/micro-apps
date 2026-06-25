import { Permission, PermissionPreset, Restriction } from '@mfe/types';

export class PermissionResolver {
  private rolePresets: PermissionPreset[];
  private restrictions: Restriction[];
  private effectiveCache: Map<string, boolean>;
  
  constructor(rolePresets: PermissionPreset[], restrictions: Restriction[]) {
    this.rolePresets = rolePresets;
    this.restrictions = restrictions;
    this.effectiveCache = new Map();
    this.rebuildCache();
  }
  
  can(category: string, action: string, constant?: string): boolean {
    const key = this.serializePermission({ category, action, constant } as Permission);
    return this.effectiveCache.get(key) ?? false;
  }
  
  getRestriction(permission: Permission): Restriction | null {
    const key = this.serializePermission(permission);
    return this.restrictions.find((r) => r.key === key) || null;
  }
  
  updatePermissions(rolePresets: PermissionPreset[], restrictions: Restriction[]): void {
    this.rolePresets = rolePresets;
    this.restrictions = restrictions;
    this.rebuildCache();
  }
  
  private rebuildCache(): void {
    this.effectiveCache.clear();
    const grantedKeys = this.collectGrantedPermissions();
    const restrictedKeys = new Set(this.restrictions.map((r) => r.key));
    
    grantedKeys.forEach((key) => {
      this.effectiveCache.set(key, !restrictedKeys.has(key));
    });
  }
  
  private collectGrantedPermissions(): Set<string> {
    const granted = new Set<string>();
    this.rolePresets.forEach((preset) => {
      preset.permissions.forEach((p) => {
        granted.add(this.serializePermission(p));
      });
    });
    return granted;
  }
  
  private serializePermission(permission: Permission): string {
    return `${permission.category}:${permission.action}:${permission.constant || '*'}`;
  }
}
