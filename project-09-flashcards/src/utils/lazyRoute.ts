import type { ComponentType } from 'react'

/**
 * Adapts a static dynamic import (`import('./pages/…')`) into a React Router
 * route `lazy` function. Passing a loader keeps the import path statically
 * analyzable, so each page is split into its own chunk.
 */
export function lazyRoute(loader: () => Promise<{ default: ComponentType }>) {
  return async () => {
    const { default: Component } = await loader()
    return { Component }
  }
}
