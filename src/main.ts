import './style.css'
import { mountCaffeinePanel } from './ui/caffeine-panel.ts'
import { mountCostPanel } from './ui/cost-panel.ts'
import { mountRatioPanel } from './ui/ratio-panel.ts'

const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = `
  <h1>Coffee calculator</h1>
  <main>
    <section id="ratio"></section>
    <section id="cost"></section>
    <section id="caffeine"></section>
  </main>`

const cost = mountCostPanel(app.querySelector<HTMLElement>('#cost')!)
const caffeine = mountCaffeinePanel(app.querySelector<HTMLElement>('#caffeine')!)

// The ratio panel drives the shared coffee dose and brew method for the other two.
mountRatioPanel(app.querySelector<HTMLElement>('#ratio')!, ({ method, doseGrams }) => {
  cost.setDose(doseGrams)
  caffeine.set(method, doseGrams)
})
