// Plugin manifest metadata, lifecycle hooks, and registry interface.
export interface PluginManifest {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly capabilities: readonly string[];
}

export interface PluginContext {
  readonly hostVersion: string;
  registerCommand(id: string, handler: (...args: unknown[]) => unknown): void;
  log(message: string): void;
}

export interface Plugin {
  readonly manifest: PluginManifest;
  activate(ctx: PluginContext): Promise<void>;
  deactivate?(): Promise<void>;
}

export class PluginHost {
  private readonly plugins: Map<string, Plugin> = new Map();

  public register(plugin: Plugin): void {
    if (this.plugins.has(plugin.manifest.id)) {
      throw new Error(`Duplicate plugin: ${plugin.manifest.id}`);
    }
    this.plugins.set(plugin.manifest.id, plugin);
  }

  public getManifests(): readonly PluginManifest[] {
    return [...this.plugins.values()].map((plugin) => plugin.manifest);
  }
}
