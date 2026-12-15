import { Banner } from '@astryxdesign/core/Banner'
import { Card } from '@astryxdesign/core/Card'
import { Grid } from '@astryxdesign/core/Grid'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { Selector } from '@astryxdesign/core/Selector'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { useEffect, useState } from 'react'
import { estimateCaffeineMg } from '../lib/caffeine.ts'
import { BREW_LABELS, BREW_METHODS } from '../lib/ratio.ts'
import type { BrewMethod } from '../lib/ratio.ts'
import type { RatioChange } from './BrewRatioPanel.tsx'
import { Figure } from './Figure.tsx'
import { attempt, fmt, toNumber } from './format.ts'
import { UnitField } from './UnitField.tsx'

export function CaffeinePanel({ method: sharedMethod, doseGrams, serving }: RatioChange) {
  const [method, setMethod] = useState<BrewMethod>(sharedMethod)
  const [dose, setDose] = useState(() => fmt(doseGrams))

  // The brew panel drives method and dose; both fields stay editable until it changes again.
  useEffect(() => {
    setMethod(sharedMethod)
    setDose(fmt(doseGrams))
  }, [sharedMethod, doseGrams])

  const outcome = attempt(() => estimateCaffeineMg(toNumber(dose), method))
  const total = outcome.ok ? outcome.value : null
  // Per-serving only makes sense while this panel's method is the one the brew panel planned.
  const perServing = total !== null && serving && method === sharedMethod ? total / serving.count : null

  return (
    <Card>
      <VStack gap={6} align="stretch">
        <Heading level={2}>Caffeine</Heading>
        <VStack gap={2} align="stretch">
          <HStack gap={8} wrap="wrap">
            {perServing !== null && serving ? (
              <Figure isStale={!outcome.ok} label={`Per ${serving.noun}`} prefix="≈" unit="mg" value={fmt(perServing, 0)} />
            ) : null}
            <Figure
              isStale={!outcome.ok}
              label={
                perServing === null || !serving
                  ? 'Estimate'
                  : serving.noun === 'shot'
                    ? `${serving.count} ${serving.count === 1 ? 'shot' : 'shots'}`
                    : 'Whole batch'
              }
              prefix="≈"
              unit="mg"
              value={total === null ? '–' : fmt(total, 0)}
            />
          </HStack>
          <Text type="supporting">Rough estimate. Varies by bean and grind.</Text>
        </VStack>
        {outcome.ok ? null : <Banner status="error" title={outcome.message} />}
        <Grid columns={2} gap={4}>
          <Selector
            label="Method"
            htmlName="method"
            size="lg"
            value={method}
            options={BREW_METHODS.map((m) => ({ value: m, label: BREW_LABELS[m] }))}
            onChange={(value) => setMethod(value as BrewMethod)}
          />
          <UnitField name="dose" label="Coffee" suffix="g" value={dose} onChange={setDose} />
        </Grid>
      </VStack>
    </Card>
  )
}
