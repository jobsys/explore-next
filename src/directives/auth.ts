import type { App, DirectiveBinding } from 'vue'

let defaultPermissions: string[] = []

export type AuthMode = 'all' | 'any' | 'none'

export type AuthBindingValue =
  | string
  | string[]
  | [string | string[], string[]?]

export function setDefaultPermissions(permissions: string[]): void {
  defaultPermissions = Array.isArray(permissions) ? permissions : []
}

export function checkAuth(value?: AuthBindingValue, arg?: string): boolean {
  if (!value) {
    return true
  }

  const normalized = typeof value === 'string' ? [value] : value
  const [rawPermissions, customMyPermissions] = normalized
  const myPermissions = customMyPermissions || defaultPermissions
  const permissions = typeof rawPermissions === 'string' ? [rawPermissions] : rawPermissions

  if (!permissions?.length) {
    return true
  }

  if (arg === undefined || arg === 'all') {
    return permissions.every((p) => myPermissions.includes(p))
  }
  if (arg === 'any') {
    return permissions.some((p) => myPermissions.includes(p))
  }
  if (arg === 'none') {
    return !permissions.some((p) => myPermissions.includes(p))
  }
  return true
}

const authDirective = {
  beforeMount(el: HTMLElement, binding: DirectiveBinding<AuthBindingValue>) {
    if (!checkAuth(binding.value, binding.arg)) {
      el.style.display = 'none'
    }
  },
}

export function installAuthDirective(app: App): void {
  app.directive('auth', authDirective)
}

export { authDirective }
export default {
  install: installAuthDirective,
}
