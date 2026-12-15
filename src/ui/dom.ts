export function numberField(name: string, label: string, value: string, step = 'any'): string {
  return `<label>${label}<input name="${name}" type="number" inputmode="decimal" min="0" step="${step}" value="${value}"></label>`
}

export function input(root: HTMLElement, name: string): HTMLInputElement {
  return root.querySelector<HTMLInputElement>(`[name="${name}"]`)!
}

/** Reads a numeric input; empty or invalid text becomes NaN so lib validation reports it. */
export function readNumber(root: HTMLElement, name: string): number {
  const raw = input(root, name).value.trim()
  return raw === '' ? NaN : Number(raw)
}

/** Formats with at most `digits` decimals and no trailing zeros. */
export function fmt(n: number, digits = 1): string {
  return String(Number(n.toFixed(digits)))
}

/** Runs `compute`; shows its string result, or the RangeError message inline. */
export function render(output: HTMLElement, compute: () => string): void {
  try {
    output.textContent = compute()
    output.classList.remove('error')
  } catch (err) {
    if (!(err instanceof RangeError)) throw err
    output.textContent = err.message
    output.classList.add('error')
  }
}
