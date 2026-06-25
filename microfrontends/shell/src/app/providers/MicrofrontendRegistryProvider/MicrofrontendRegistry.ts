import { MicrofrontendLifecycle, MicrofrontendRoute, ShellAPI } from '@mfe/types';
import { DynamicMicrofrontendLoader } from './DynamicMicrofrontendLoader';

export class MicrofrontendRegistry {
  private mounted: Map<string, { container: HTMLElement; lifecycle: MicrofrontendLifecycle }> = new Map();
  private loader: DynamicMicrofrontendLoader;

  constructor(private shellAPI: ShellAPI) {
    this.loader = new DynamicMicrofrontendLoader(shellAPI);
  }

  async initialize() {
    await this.loader.initialize();
  }

  async loadRemote(name: string, expose?: string): Promise<MicrofrontendLifecycle> {
    return this.loader.loadMicrofrontend(name, expose);
  }

  async mount(
    name: string,
    container: HTMLElement,
    props: Record<string, unknown>
  ): Promise<void> {
    if (!container) {
      throw new Error(`[MicrofrontendRegistry] Container is null for ${name}`);
    }

    if (this.mounted.has(name)) {
      console.warn(`[MicrofrontendRegistry] ${name} already mounted, unmounting first`);
      await this.unmount(name);
    }

    console.log(`[MicrofrontendRegistry] Loading lifecycle for ${name}`);
    const lifecycle = await this.loadRemote(name, '/Module');

    console.log(`[MicrofrontendRegistry] Mounting ${name}`);
    await lifecycle.mount(container, props);

    this.mounted.set(name, { container, lifecycle });
    console.log(`[MicrofrontendRegistry] ${name} mounted successfully`);
  }

  async unmount(name: string): Promise<void> {
    const mounted = this.mounted.get(name);

    if (!mounted) {
      console.log(`[MicrofrontendRegistry] ${name} not mounted, skipping unmount`);
      return;
    }

    const { container, lifecycle } = mounted;

    try {
      if (lifecycle.willUnmount) {
        console.log(`[MicrofrontendRegistry] Calling willUnmount for ${name}`);
        await lifecycle.willUnmount();
      }

      console.log(`[MicrofrontendRegistry] Unmounting ${name}`);
      await lifecycle.unmount(container);

      this.mounted.delete(name);
      console.log(`[MicrofrontendRegistry] ${name} unmounted successfully`);
    } catch (error) {
      console.error(`[MicrofrontendRegistry] Error unmounting ${name}:`, error);
      this.mounted.delete(name);
    }
  }

  async registerRemote(name: string, entry: string, exposedModule: string[] = ['./Module']) {
    await this.loader.registerRemote(name, entry, exposedModule);
  }

  getMicrofrontendRoutes(name: string): MicrofrontendRoute[] {
    return this.loader.getMicrofrontendRoutes(name);
  }

  getAllMicrofrontendRoutes(): Map<string, MicrofrontendRoute[]> {
    return this.loader.getAllMicrofrontendRoutes();
  }
  
  getRegisteredRemotes(): string[] {
    return this.loader.getRegisteredRemotes();
  }
}