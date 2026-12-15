import '@fontsource/instrument-sans/latin-400.css'
import '@fontsource/instrument-sans/latin-500.css'
import '@fontsource/geist-mono/latin-400.css'
import '@fontsource/geist-mono/latin-500.css'
import './style.css'
import { mountCaffeinePanel } from './ui/caffeine-panel.ts'
import { mountCostPanel } from './ui/cost-panel.ts'
import { mountRatioPanel } from './ui/ratio-panel.ts'

const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = `
  <h1>Coffee calculator</h1>
  <main>
    <section id="ratio" class="panel lead"></section>
    <section id="cost" class="panel"></section>
    <section id="caffeine" class="panel"></section>
  </main>`

const cost = mountCostPanel(app.querySelector<HTMLElement>('#cost')!)
const caffeine = mountCaffeinePanel(app.querySelector<HTMLElement>('#caffeine')!)

// The ratio panel drives the shared coffee dose and brew method for the other two.
mountRatioPanel(app.querySelector<HTMLElement>('#ratio')!, ({ method, doseGrams }) => {
  cost.setDose(doseGrams)
  caffeine.set(method, doseGrams)
})
