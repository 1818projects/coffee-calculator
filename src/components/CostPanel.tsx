import { Banner } from '@astryxdesign/core/Banner'
import { Card } from '@astryxdesign/core/Card'
import { Grid } from '@astryxdesign/core/Grid'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { InputGroup } from '@astryxdesign/core/InputGroup'
import { Selector } from '@astryxdesign/core/Selector'
import { TextInput } from '@astryxdesign/core/TextInput'
import { VStack } from '@astryxdesign/core/VStack'
import { useEffect, useRef, useState } from 'react'
import { costPerCup, monthlyCost, roundToCents } from '../lib/cost.ts'
import { gramsToOunces, ouncesToGrams } from '../lib/units.ts'
import { load, save } from '../ui/storage.ts'
import { Figure } from './Figure.tsx'
import { attempt, fmt, fmtMoney, toNumber } from './format.ts'
import type { Serving } from './BrewRatioPanel.tsx'
import { UnitField } from './UnitField.tsx'

type BagUnit = 'g' | 'oz'

const BAG_UNITS: BagUnit[] = ['g', 'oz']

interface Props {
  /** Total grams of coffee in the batch. */
  doseGrams: number
  /** Set when the batch is several servings (espresso shots, cold brew drinks). */
  serving?: Serving
}

const plural = (n: number, noun: string) => `${n} ${n === 1 ? noun : `${noun}s`}`

export function CostPanel({ doseGrams, serving }: Props) {
  const [price, setPrice] = useState(() => load('bagPrice', '18'))
  const [bagWeight, setBagWeight] = useState(() => load('bagGrams', '340'))
  const [bagUnit, setBagUnit] = useState<BagUnit>(() => (load('bagUnit', 'g') === 'oz' ? 'oz' : 'g'))
  const [dose, setDose] = useState(() => fmt(doseGrams))
  const [times, setTimes] = useState(() => load('cupsPerDay', '2'))

  // The brew panel drives the dose; the field stays editable until it changes again.
  useEffect(() => setDose(fmt(doseGrams)), [doseGrams])

  // The exact weight in grams, so switching units back and forth never drifts through rounding.
  const exactGrams = useRef<number | null>(null)
  if (exactGrams.current === null) {
    const w = toNumber(bagWeight)
    exactGrams.current = Number.isFinite(w) && w > 0 ? (bagUnit === 'oz' ? ouncesToGrams(w) : w) : null
  }

  const editWeight = (value: string) => {
    setBagWeight(value)
    const w = toNumber(value)
    exactGrams.current = Number.isFinite(w) && w > 0 ? (bagUnit === 'oz' ? ouncesToGrams(w) : w) : null
  }

  // Switching units keeps describing the same bag, so the number is converted, not just relabelled.
  const changeUnit = (unit: BagUnit) => {
    if (unit === bagUnit) return
    const grams = exactGrams.current
    if (grams !== null) setBagWeight(fmt(unit === 'oz' ? gramsToOunces(grams) : grams, 2))
    setBagUnit(unit)
  }

  const outcome = attempt(() => {
    const p = toNumber(price)
    const bagGrams = bagUnit === 'oz' ? ouncesToGrams(toNumber(bagWeight)) : toNumber(bagWeight)
    const d = toNumber(dose)
    const t = toNumber(times)
    const count = serving?.count ?? 1
    const batch = costPerCup(p, bagGrams, d)
    return {
      batch: roundToCents(batch),
      perServing: serving ? roundToCents(batch / count) : null,
      // A serving is one brew, one cold brew drink or one shot, so the month is servings per day x 30.
      perMonth: roundToCents(monthlyCost(p, bagGrams, d / count, t)),
    }
  })

  useEffect(() => {
    if (!outcome.ok) return
    save('bagPrice', price)
    save('bagGrams', bagWeight)
    save('bagUnit', bagUnit)
    save('cupsPerDay', times)
  }, [outcome.ok, price, bagWeight, bagUnit, times])

  const values = outcome.ok ? outcome.value : null
  const money = (n: number | null | undefined) => (n == null ? '–' : fmtMoney(n))

  return (
    <Card>
      <VStack gap={6} align="stretch">
        <Heading level={2}>{serving ? 'Cost' : 'Cost per brew'}</Heading>
        <HStack gap={8} wrap="wrap">
          {serving ? (
            <Figure isStale={!outcome.ok} label={`Per ${serving.noun}`} prefix="$" value={money(values?.perServing)} />
          ) : null}
          <Figure
            isStale={!outcome.ok}
            label={!serving ? 'This brew' : serving.noun === 'shot' ? plural(serving.count, 'shot') : 'This batch'}
            prefix="$"
            value={money(values?.batch)}
          />
          <Figure isStale={!outcome.ok} label="Per 30 days" prefix="$" value={money(values?.perMonth)} />
        </HStack>
        {outcome.ok ? null : <Banner status="error" title={outcome.message} />}
        <Grid columns={2} gap={4}>
          <UnitField name="price" label="Bag price" prefix="$" value={price} onChange={setPrice} />
          <InputGroup label="Bag weight" size="lg">
            <TextInput label="Bag weight" isLabelHidden size="lg" htmlName="bagGrams" inputMode="decimal" value={bagWeight} onChange={editWeight} />
            <Selector
              label="Bag weight unit"
              isLabelHidden
              size="lg"
              htmlName="bagUnit"
              width={88}
              value={bagUnit}
              options={BAG_UNITS}
              onChange={(value) => changeUnit(value as BagUnit)}
            />
          </InputGroup>
          <UnitField name="dose" label="Coffee" suffix="g" value={dose} onChange={setDose} />
          <UnitField name="cups" label="Servings per day" value={times} onChange={setTimes} />
        </Grid>
      </VStack>
    </Card>
  )
}
