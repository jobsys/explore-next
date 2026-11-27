export function calcFormula(
  dsl: string,
  formData: Record<string, any>
): number | string | boolean | { error: string }

export function hasSelfReference(dsl: string, fieldKey: string): boolean

export function extractFieldRefs(dsl: string): string[]
