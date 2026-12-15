import { costPerCup, monthlyCost, roundToCents } from '../lib/cost.ts'
import { figure, fmtMoney, input, numberField, readNumber, render } from './dom.ts'
import { load, save } from './storage.ts'

export interface CostPanel {
  setDose(doseGrams: number): void
}

export function mountCostPanel(root: HTMLElement): CostPanel {
  root.innerHTML = `
    <h2>Cost per cup</h2>
    <div class="readout">
      <div class="figures">
        ${figure('perCup', 'Per cup', { prefix: '$' })}
        ${figure('perMonth', 'Per 30 days', { prefix: '$' })}
      </div>
      <p class="status" role="status"></p>
    </div>
    <div class="fields">
      ${numberField('price', 'Bag price', load('bagPrice', '18'), { prefix: '$' })}
      ${numberField('bagGrams', 'Bag weight', load('bagGrams', '340'), { suffix: 'g' })}
      ${numberField('dose', 'Coffee per cup', '20', { suffix: 'g' })}
      ${numberField('cups', 'Cups per day', load('cupsPerDay', '2'))}
    </div>`

  const update = () => {
    render(root, () => {
      const price = readNumber(root, 'price')
      const grams = readNumber(root, 'bagGrams')
      const dose = readNumber(root, 'dose')
      const cups = readNumber(root, 'cups')
      const perCup = costPerCup(price, grams, dose)
      const perMonth = monthlyCost(price, grams, dose, cups)
      save('bagPrice', input(root, 'price').value)
      save('bagGrams', input(root, 'bagGrams').value)
      save('cupsPerDay', input(root, 'cups').value)
      return { perCup: fmtMoney(roundToCents(perCup)), perMonth: fmtMoney(roundToCents(perMonth)) }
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
