import { BREW_LABELS, BREW_METHODS, BREW_PRESETS, coffeeFromWater, waterFromCoffee } from '../lib/ratio.ts'
import type { BrewMethod } from '../lib/ratio.ts'
import { mlToFlOz } from '../lib/units.ts'
import { figure, fmt, input, numberField, readNumber, render, selectField } from './dom.ts'
import { load, save } from './storage.ts'

export interface RatioChange {
  method: BrewMethod
  doseGrams: number
}

export function mountRatioPanel(root: HTMLElement, onChange: (change: RatioChange) => void): void {
  const savedMethod = load('method', '')
  const method = BREW_METHODS.find((m) => m === savedMethod) ?? 'pour-over'
  root.innerHTML = `
    <h2>Brew ratio</h2>
    <div class="readout">
      <div class="figures">
        ${figure('coffee', 'Coffee', { unit: 'g', dot: 'coffee' })}
        ${figure('water', 'Water', { unit: 'ml', dot: 'water' })}
      </div>
      <div class="bar" aria-hidden="true"><span class="bar-coffee"></span></div>
      <p class="meta"><span data-out="ratio">–</span> · <span data-out="floz">–</span> fl oz</p>
      <p class="status" role="status"></p>
    </div>
    <div class="fields">
      ${selectField('method', 'Method', BREW_METHODS.map((m) => ({ value: m, label: BREW_LABELS[m] })), method)}
      ${numberField('ratio', 'Ratio', load('ratio', String(BREW_PRESETS[method])), { prefix: '1:' })}
      ${numberField('coffee', 'Coffee', load('coffee', '20'), { suffix: 'g' })}
      ${numberField('water', 'Water', '', { suffix: 'ml' })}
    </div>`
  const select = root.querySelector<HTMLSelectElement>('[name="method"]')!
  const bar = root.querySelector<HTMLElement>('.bar')!

  /** Solves for the other quantity, writes it into its field, then persists and notifies. */
  const update = (solveFor: 'water' | 'coffee') => {
    render(root, () => {
      const ratio = readNumber(root, 'ratio')
      let coffee: number
      let water: number
      if (solveFor === 'water') {
        coffee = readNumber(root, 'coffee')
        water = waterFromCoffee(coffee, ratio)
        input(root, 'water').value = fmt(water)
      } else {
        water = readNumber(root, 'water')
        coffee = coffeeFromWater(water, ratio)
        input(root, 'coffee').value = fmt(coffee)
      }
      save('ratio', input(root, 'ratio').value)
      save('coffee', input(root, 'coffee').value)
      save('method', select.value)
      bar.style.setProperty('--share', String(1 / (1 + ratio)))
      onChange({ method: select.value as BrewMethod, doseGrams: coffee })
      return {
        coffee: fmt(coffee),
        water: fmt(water),
        ratio: `1:${fmt(ratio)}`,
        floz: fmt(mlToFlOz(water)),
      }
    })
  }

  select.addEventListener('change', () => {
    input(root, 'ratio').value = String(BREW_PRESETS[select.value as BrewMethod])
    update('water')
  })
  input(root, 'ratio').addEventListener('input', () => update('water'))
  input(root, 'coffee').addEventListener('input', () => update('water'))
  input(root, 'water').addEventListener('input', () => update('coffee'))
  update('water')
}
