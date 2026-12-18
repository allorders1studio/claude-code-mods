export type Target = { panel: string; app: string; kind: 'application' | 'compose'; id: string; branch: string; watchPaths: string[]; url: string }
export type Deploy = Target & { status: string; when: string; title: string; deploymentId?: string; error?: string; pending?: boolean }

declare module 'claude-code' {
  interface PluginState {
    'dokploy-statusbar': { deploys: Deploy[]; services: (Target & { repo: string })[]; now: number; ram: number | null }
  }
}
