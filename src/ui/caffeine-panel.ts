import { estimateCaffeineMg } from '../lib/caffeine.ts'
import { BREW_LABELS, BREW_METHODS } from '../lib/ratio.ts'
import type { BrewMethod } from '../lib/ratio.ts'
import { figure, fmt, input, numberField, readNumber, render, selectField } from './dom.ts'

export interface CaffeinePanel {
  set(method: BrewMethod, doseGrams: number): void
}

export function mountCaffeinePanel(root: HTMLElement): CaffeinePanel {
  root.innerHTML = `
    <h2>Caffeine</h2>
    <div class="readout">
      <div class="figures">
        ${figure('mg', 'Estimate', { prefix: '≈', unit: 'mg' })}
      </div>
      <p class="note">Rough estimate. Varies by bean and grind.</p>
      <p class="status" role="status"></p>
    </div>
    <div class="fields">
      ${selectField('method', 'Method', BREW_METHODS.map((m) => ({ value: m, label: BREW_LABELS[m] })), BREW_METHODS[0])}
      ${numberField('dose', 'Coffee', '20', { suffix: 'g' })}
    </div>`
  const select = root.querySelector<HTMLSelectElement>('[name="method"]')!

  const update = () => {
    render(root, () => ({
      mg: fmt(estimateCaffeineMg(readNumber(root, 'dose'), select.value as BrewMethod), 0),
    }))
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
