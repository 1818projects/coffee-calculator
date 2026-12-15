import { BREW_LABELS, BREW_METHODS, BREW_PRESETS, coffeeFromWater, waterFromCoffee } from '../lib/ratio.ts'
import type { BrewMethod } from '../lib/ratio.ts'
import { mlToFlOz } from '../lib/units.ts'
import { fmt, input, numberField, readNumber, render } from './dom.ts'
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
    <label>Method
      <select name="method">${BREW_METHODS.map(
        (m) => `<option value="${m}"${m === method ? ' selected' : ''}>${BREW_LABELS[m]}</option>`,
      ).join('')}</select>
    </label>
    ${numberField('ratio', 'Ratio (1 : x)', load('ratio', String(BREW_PRESETS[method])))}
    ${numberField('coffee', 'Coffee (g)', load('coffee', '20'))}
    ${numberField('water', 'Water (ml)', '')}
    <p class="result" aria-live="polite"></p>`
  const result = root.querySelector<HTMLElement>('.result')!
  const select = root.querySelector<HTMLSelectElement>('[name="method"]')!

  /** Solves for the other quantity, writes it into its field, then persists and notifies. */
  const update = (solveFor: 'water' | 'coffee') => {
    render(result, () => {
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
      onChange({ method: select.value as BrewMethod, doseGrams: coffee })
      return `${fmt(coffee)} g coffee + ${fmt(water)} ml water (${fmt(mlToFlOz(water))} fl oz)`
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
