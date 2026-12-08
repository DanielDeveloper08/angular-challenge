import { loadRemoteModule } from '@angular-architects/module-federation';

export const cargadorRemoto = {
  cargar<T = unknown>(remoteName: string, exposedModule: string): Promise<T> {
    return loadRemoteModule({ type: 'manifest', remoteName, exposedModule });
  },
};
