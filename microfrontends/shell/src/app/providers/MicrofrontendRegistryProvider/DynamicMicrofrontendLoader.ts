import { init, loadRemote } from '@module-federation/runtime';
import { MicrofrontendLifecycle, ShellAPI, MicrofrontendRoute } from '@mdm/types';

interface RemoteConfig {
  name: string;
  entry: string;
  exposedModule: string[];
}

export const MF_HOST = 'http://localhost';

export const microfrontends = {
  mfUsers: {
    name: 'mfUsers',
    entry: `${MF_HOST}:3001/remoteEntry.js`,
    exposedModule: ['/Module'],
  },
  mfProducts: {
    name: 'mfProducts',
    entry: `${MF_HOST}:3002/remoteEntry.js`,
    exposedModule: ['/Module'],
  },
  // mfPluginSystem: {
  //   name: 'mfPluginSystem',
  //   entry: `${MF_HOST}:3003/remoteEntry.js`,
  //   exposedModule: [
  //     '/Module',
  //     '/PluginManager',
  //     '/PluginLoader',
  //     '/PluginCache',
  //     '/PluginConfigManager',
  //     '/CapabilityBroker',
  //     '/SocketManager',
  //     '/PermissionResolver',
  //   ],
  // },
  mfSettings: {
    name: 'mfSettings',
    entry: `${MF_HOST}:3004/remoteEntry.js`,
    exposedModule: ['/Module'],
  },
};

export class DynamicMicrofrontendLoader {
  private initialized = false;
  private remoteConfigs: Map<string, RemoteConfig> = new Map();
  private lifecycles: Map<string, MicrofrontendLifecycle> = new Map();
  private routes: Map<string, MicrofrontendRoute[]> = new Map();

  constructor(private shellAPI: ShellAPI) { }

  async initialize() {
    if (this.initialized) return;

    init({
      name: 'shell',
      remotes: Object.values(microfrontends).map(mf => ({
        name: mf.name,
        entry: mf.entry
      })),
    });

    Object.values(microfrontends).forEach(mf => {
      this.remoteConfigs.set(mf.name, {
        name: mf.name,
        entry: mf.entry,
        exposedModule: mf.exposedModule,
      })
    })

    this.initialized = true;
    console.log('[DynamicLoader] Initialized');
  }

  async loadMicrofrontend(name: string, expose?: string): Promise<MicrofrontendLifecycle> {
    await this.initialize();

    // Проверяем кэш
    if (this.lifecycles.has(`${name}${expose}`)) {
      return this.lifecycles.get(`${name}${expose}`)!;
    }

    const config = this.remoteConfigs.get(name);
    if (!config) {
      throw new Error(`Microfrontend "${name}" not registered`);
    }

    try {
      const loadedModules: Record<string, any> = {};

      for (const exposed of config.exposedModule) {
        console.log(`[DynamicLoader] Loading ${name} exposed module ${exposed}`);

        const remoteModule = await loadRemote<{ default: any }>(
          `${config.name}${exposed}`
        );


        if (!remoteModule?.default && !remoteModule) {
          throw new Error(`Module not found: ${config.name}${exposed}`);
        }

        loadedModules[exposed] = remoteModule?.default ?? remoteModule;
      }

      const lifecycle: MicrofrontendLifecycle = loadedModules[expose ?? './Module'];

      // Bootstrap
      if (lifecycle?.bootstrap) {
        await lifecycle.bootstrap(this.shellAPI);
      }

      if (lifecycle?.getRoutes) {
        const routes = lifecycle.getRoutes();
        this.routes.set(name, routes);
        console.log(`[DynamicLoader] Cached ${routes.length} routes for ${name}`);
      }

      // Кэшируем
      this.lifecycles.set(`${name}${expose}`, lifecycle);

      console.log(`[DynamicLoader] Successfully loaded ${name}`);
      return lifecycle;

    } catch (error) {
      console.error(`[DynamicLoader] Failed to load ${name}:`, error);
      throw error;
    }
  }

  async registerRemote(name: string, entry: string, exposedModule: string[] = ['./Module']) {
    await this.initialize();

    this.remoteConfigs.set(name, {
      name,
      entry,
      exposedModule,
    });

    console.log(`[DynamicLoader] Registered remote: ${name} at ${entry}`);
  }

  getMicrofrontendRoutes(name: string): MicrofrontendRoute[] {
    return this.routes.get(name) || [];
  }

  getAllMicrofrontendRoutes(): Map<string, MicrofrontendRoute[]> {
    return new Map(this.routes);
  }

  getRegisteredRemotes(): string[] {
    return Array.from(this.remoteConfigs.keys());
  }
}