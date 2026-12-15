export interface Affix {
  prefix?: string
  suffix?: string
}

const affix = (text?: string) => (text ? `<span class="affix">${text}</span>` : '')

export function numberField(name: string, label: string, value: string, a: Affix = {}): string {
  return `<label class="control"><span class="label">${label}</span><span class="field">${affix(a.prefix)}<input name="${name}" type="number" inputmode="decimal" min="0" step="any" value="${value}">${affix(a.suffix)}</span></label>`
}

const CHEVRON = `<svg class="chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>`

export function selectField(
  name: string,
  label: string,
  options: readonly { value: string; label: string }[],
  selected: string,
): string {
  const items = options
    .map((o) => `<option value="${o.value}"${o.value === selected ? ' selected' : ''}>${o.label}</option>`)
    .join('')
  return `<label class="control"><span class="label">${label}</span><span class="field"><select name="${name}">${items}</select>${CHEVRON}</span></label>`
}

export interface FigureOptions {
  prefix?: string
  unit?: string
  /** Small colored dot in the label, tying the figure to a bar segment. */
  dot?: 'coffee' | 'water'
}

/** A labelled readout figure. Its number is filled by `render` through `data-out`. */
export function figure(out: string, label: string, o: FigureOptions = {}): string {
  const dot = o.dot ? `<i class="dot dot-${o.dot}"></i>` : ''
  const prefix = o.prefix ? `<span class="unit">${o.prefix}</span>` : ''
  const unit = o.unit ? `<span class="unit">${o.unit}</span>` : ''
  return `<div class="figure"><span class="figure-label">${dot}${label}</span><span class="figure-value">${prefix}<span data-out="${out}">–</span>${unit}</span></div>`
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

/** Formats with exactly two decimals, for money. */
export function fmtMoney(n: number): string {
  return n.toFixed(2)
}

/**
 * Runs `compute`, which returns text for each `data-out` element in the panel.
 * A RangeError from lib validation is shown inline in `.status` and dims the figures.
 */
export function render(root: HTMLElement, compute: () => Record<string, string>): void {
  const status = root.querySelector<HTMLElement>('.status')!
  try {
    const values = compute()
    for (const [key, value] of Object.entries(values)) {
      root.querySelector<HTMLElement>(`[data-out="${key}"]`)!.textContent = value
    }
    status.textContent = ''
    root.classList.remove('invalid')
  } catch (err) {
    if (!(err instanceof RangeError)) throw err
    status.textContent = err.message
    root.classList.add('invalid')
  }
}
