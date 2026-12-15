import { costPerCup, monthlyCost, roundToCents } from '../lib/cost.ts'
import { input, numberField, readNumber, render } from './dom.ts'
import { load, save } from './storage.ts'

export interface CostPanel {
  setDose(doseGrams: number): void
}

const money = (n: number) => `$${roundToCents(n).toFixed(2)}`

export function mountCostPanel(root: HTMLElement): CostPanel {
  root.innerHTML = `
    <h2>Cost per cup</h2>
    ${numberField('price', 'Bag price ($)', load('bagPrice', '18'))}
    ${numberField('bagGrams', 'Bag weight (g)', load('bagGrams', '340'))}
    ${numberField('dose', 'Coffee per cup (g)', '20')}
    ${numberField('cups', 'Cups per day', load('cupsPerDay', '2'))}
    <p class="result" aria-live="polite"></p>`
  const result = root.querySelector<HTMLElement>('.result')!

  const update = () => {
    render(result, () => {
      const price = readNumber(root, 'price')
      const grams = readNumber(root, 'bagGrams')
      const dose = readNumber(root, 'dose')
      const cups = readNumber(root, 'cups')
      const perCup = costPerCup(price, grams, dose)
      const perMonth = monthlyCost(price, grams, dose, cups)
      save('bagPrice', input(root, 'price').value)
      save('bagGrams', input(root, 'bagGrams').value)
      save('cupsPerDay', input(root, 'cups').value)
      return `${money(perCup)} per cup, ${money(perMonth)} per 30 days`
    })
  }

  for (const name of ['price', 'bagGrams', 'dose', 'cups']) input(root, name).addEventListener('input', update)
  update()

  return {
    setDose(doseGrams) {
      input(root, 'dose').value = String(Number(doseGrams.toFixed(1)))
      update()
    },
  }
}
