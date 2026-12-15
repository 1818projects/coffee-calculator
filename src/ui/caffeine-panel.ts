import { estimateCaffeineMg } from '../lib/caffeine.ts'
import { BREW_LABELS, BREW_METHODS } from '../lib/ratio.ts'
import type { BrewMethod } from '../lib/ratio.ts'
import { fmt, input, numberField, readNumber, render } from './dom.ts'

export interface CaffeinePanel {
  set(method: BrewMethod, doseGrams: number): void
}

export function mountCaffeinePanel(root: HTMLElement): CaffeinePanel {
  root.innerHTML = `
    <h2>Caffeine (estimate)</h2>
    <label>Method
      <select name="method">${BREW_METHODS.map((m) => `<option value="${m}">${BREW_LABELS[m]}</option>`).join('')}</select>
    </label>
    ${numberField('dose', 'Coffee (g)', '20')}
    <p class="result" aria-live="polite"></p>`
  const result = root.querySelector<HTMLElement>('.result')!
  const select = root.querySelector<HTMLSelectElement>('[name="method"]')!

  const update = () => {
    render(result, () => {
      const mg = estimateCaffeineMg(readNumber(root, 'dose'), select.value as BrewMethod)
      return `≈ ${fmt(mg, 0)} mg caffeine (rough estimate; varies by bean and grind)`
    })
  }

  select.addEventListener('change', update)
  input(root, 'dose').addEventListener('input', update)
  update()

  return {
    set(method, doseGrams) {
      select.value = method
      input(root, 'dose').value = String(Number(doseGrams.toFixed(1)))
      update()
    },
  }
}
