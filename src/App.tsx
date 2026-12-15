import { Center } from '@astryxdesign/core/Center'
import { Grid } from '@astryxdesign/core/Grid'
import { Heading } from '@astryxdesign/core/Heading'
import { Layout, LayoutContent } from '@astryxdesign/core/Layout'
import { VStack } from '@astryxdesign/core/VStack'
import { useState } from 'react'
import { BrewRatioPanel } from './components/BrewRatioPanel.tsx'
import type { RatioChange } from './components/BrewRatioPanel.tsx'
import { CaffeinePanel } from './components/CaffeinePanel.tsx'
import { CostPanel } from './components/CostPanel.tsx'

export function App() {
  // The brew ratio panel is the source of truth for coffee dose and method; the other panels follow it.
  const [shared, setShared] = useState<RatioChange>({ method: 'pour-over', doseGrams: 20 })

  return (
    <Layout
      content={
        <LayoutContent role="main" padding={6}>
          <Center axis="horizontal" width="100%">
            <VStack gap={6} width="100%" maxWidth={1120} align="stretch">
              <Heading level={1}>Coffee calculator</Heading>
              <BrewRatioPanel onChange={setShared} />
              <Grid columns={{ minWidth: 360, repeat: 'fit' }} gap={4}>
                <CostPanel doseGrams={shared.doseGrams} serving={shared.serving} />
                <CaffeinePanel method={shared.method} doseGrams={shared.doseGrams} serving={shared.serving} />
              </Grid>
            </VStack>
          </Center>
        </LayoutContent>
      }
    />
  )
}
