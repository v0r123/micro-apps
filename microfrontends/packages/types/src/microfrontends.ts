import React from 'react';
import { ShellAPI } from './shell';

export interface MicrofrontendDefinition {
  name: string;
  entry: string;
  routes: string[];
}

export interface MountProps {
  basePath?: string;
  [key: string]: any;
}

export interface MicrofrontendLifecycle {
  bootstrap?: (api: ShellAPI) => Promise<void>;
  mount: (container: HTMLElement, props: MountProps) => Promise<void>;
  unmount: (container: HTMLElement) => Promise<void>;
  willUnmount?: () => Promise<void>;
  getRoutes?: () => MicrofrontendRoute[];
}

export interface MicrofrontendRoute {
  path: string;
  component: React.ComponentType<any>;
  exact?: boolean;
  children?: MicrofrontendRoute[];
}