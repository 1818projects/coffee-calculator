import { Banner } from '@astryxdesign/core/Banner'
import { Card } from '@astryxdesign/core/Card'
import { Collapsible } from '@astryxdesign/core/Collapsible'
import { Grid } from '@astryxdesign/core/Grid'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { ProgressBar } from '@astryxdesign/core/ProgressBar'
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl'
import { Selector } from '@astryxdesign/core/Selector'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { useEffect, useState } from 'react'
import { DEFAULT_BASES } from '../lib/brew.ts'
import type { Basis, Bases } from '../lib/brew.ts'
import { DEFAULT_GRAMS_PER_SHOT } from '../lib/espresso.ts'
import { BREW_LABELS, BREW_METHODS, BREW_PRESETS, usesShots } from '../lib/ratio.ts'
import type { BrewMethod } from '../lib/ratio.ts'
import { COFFEE_UNITS, VOLUME_UNITS } from '../lib/units.ts'
import type { CoffeeUnit, VolumeUnit } from '../lib/units.ts'
import { load, save } from '../ui/storage.ts'
import {
  afterEdit,
  coffeeText,
  derivedOf,
  presetRatio,
  ratioOf,
  solve,
  typedCoffee,
  typedRatio,
  typedVol,
  volOf,
  volText,
  withBases,
  withCoffeeUnit,
  withUnit,
} from './brewPlan.ts'
import type { BrewSolved, Driver, Fields, RatioOrder, State } from './brewPlan.ts'
import { Figure } from './Figure.tsx'
import { fmt } from './format.ts'
import { StagesTable } from './StagesTable.tsx'
import { UnitField } from './UnitField.tsx'

/** What one serving is when the batch makes several: an espresso shot, or a cold brew drink. */
export interface Serving {
  count: number
  noun: 'shot' | 'drink'
}

export interface RatioChange {
  method: BrewMethod
  /** Total grams of coffee for the batch. */
  doseGrams: number
  /** Set when the batch is more than one serving. Otherwise a brew is one serving. */
  serving?: Serving
}

const VOLUME_LABELS: Record<VolumeUnit, string> = { ml: 'mL', 'fl oz': 'fl oz', gal: 'gal' }
const BASIS_OPTIONS = [
  { value: 'in', label: 'Water in' },
  { value: 'out', label: 'Liquid out' },
]
const ORDER_OPTIONS = [
  { value: 'coffee-water', label: '1 coffee : x water' },
  { value: 'water-coffee', label: 'x water : 1 coffee' },
]

const pick = <T extends string>(value: string, allowed: readonly T[], fallback: T): T =>
  allowed.find((a) => a === value) ?? fallback

function savedNumber(key: string, fallback: number): number {
  const n = Number(load(key, String(fallback)))
  return Number.isFinite(n) && n > 0 ? n : fallback
}

function initialState(): State {
  const method = pick(load('method', ''), BREW_METHODS, 'pour-over')
  const unit = pick(load('volumeUnit', 'ml'), VOLUME_UNITS, 'ml')
  const coffeeUnit = pick(load('coffeeUnit', 'g'), COFFEE_UNITS, 'g')
  const bases: Bases = {
    ratio: pick(load('ratioBasis', DEFAULT_BASES.ratio), ['in', 'out'] as const, DEFAULT_BASES.ratio),
    yield: pick(load('yieldBasis', DEFAULT_BASES.yield), ['in', 'out'] as const, DEFAULT_BASES.yield),
  }
  const preset = presetRatio(BREW_PRESETS[method], bases)
  return solve({
    method,
    unit,
    coffeeUnit,
    bases,
    ratioOrder: pick(load('ratioOrder', 'coffee-water'), ['coffee-water', 'water-coffee'] as const, 'coffee-water'),
    ratio: ratioOf(savedNumber('ratio', preset.exact ?? 16)),
    coffee: { text: '', exact: null },
    yieldVol: volOf(savedNumber('yield', 500), unit),
    dilution: load('dilution', '1'),
    drinkVol: volOf(savedNumber('drink', 250), unit),
    shots: load('shots', '2'),
    shotDose: load('shotDose', String(DEFAULT_GRAMS_PER_SHOT)),
    order: ['yieldMl', 'ratio', 'coffee'],
  })
}

function persist(f: Fields) {
  save('method', f.method)
  save('volumeUnit', f.unit)
  save('coffeeUnit', f.coffeeUnit)
  save('ratioBasis', f.bases.ratio)
  save('yieldBasis', f.bases.yield)
  save('ratioOrder', f.ratioOrder)
  if (f.ratio.exact !== null) save('ratio', String(f.ratio.exact))
  if (f.yieldVol.exact !== null) save('yield', String(f.yieldVol.exact))
  if (f.drinkVol.exact !== null) save('drink', String(f.drinkVol.exact))
  save('dilution', f.dilution)
  save('shots', f.shots)
  save('shotDose', f.shotDose)
}

export function BrewRatioPanel({ onChange }: { onChange: (change: RatioChange) => void }) {
  const [state, setState] = useState(initialState)
  const { fields, outcome } = state
  const { unit, coffeeUnit, method, bases, ratioOrder } = fields
  const isShots = usesShots(method)
  const isCold = method === 'cold-brew'
  const derived: Driver | null = isShots ? null : derivedOf(fields)

  // Tell the other panels about a valid dose, including the one loaded on mount.
  useEffect(() => {
    if (!outcome.ok) return
    const solved = outcome.value
    // A cold brew with a bad drink size has no serving to price, so the other panels keep their last values.
    if (solved.kind === 'brew' && solved.serve && !solved.serve.ok) return
    const serving: Serving | undefined =
      solved.kind === 'shots'
        ? { count: solved.shots, noun: 'shot' }
        : solved.serve?.ok
          ? { count: solved.serve.value.drinks, noun: 'drink' }
          : undefined
    onChange({ method, doseGrams: solved.coffee, ...(serving ? { serving } : {}) })
  }, [outcome, method, onChange])

  /** Applies an edit, marks `driver` as just edited, solves, and saves when the result is valid. */
  const edit = (patch: Partial<Fields>, driver?: Driver) => {
    const next = solve({ ...fields, ...patch, order: driver ? afterEdit(fields.order, driver) : fields.order })
    setState(next)
    if (next.outcome.ok) persist(next.fields)
  }

  /** Settings that re-express the same plan (units, bases) rather than edit it. */
  const restate = (next: Fields) => {
    const solved = solve(next)
    setState(solved)
    persist(solved.fields)
  }

  const solved = outcome.ok ? outcome.value : null
  const brew: BrewSolved | null = solved?.kind === 'brew' ? solved : null
  const shots = solved?.kind === 'shots' ? solved : null
  const serve = brew?.serve ?? null
  const calc = (driver: Driver, label: string) => (derived === driver ? `${label} (calculated)` : label)
  const vol = (ml: number | undefined) => (ml === undefined ? '–' : volText(ml, unit))
  // Says which way round the ratio reads, and what the water side counts.
  const waterSide = bases.ratio === 'out' ? 'liquid out' : 'water'
  const ratioWords = ratioOrder === 'coffee-water' ? `coffee : ${waterSide}` : `${waterSide} : coffee`
  const ratioText = (ratio: number) => (ratioOrder === 'coffee-water' ? `1:${fmt(ratio, 2)}` : `${fmt(ratio, 2)}:1`)

  const selector = (
    <Selector
      label="Method"
      htmlName="method"
      size="lg"
      value={method}
      options={BREW_METHODS.map((m) => ({ value: m, label: BREW_LABELS[m] }))}
      onChange={(value) => {
        const next = value as BrewMethod
        edit({ method: next, ratio: presetRatio(BREW_PRESETS[next], bases) }, 'ratio')
      }}
    />
  )

  return (
    <Card>
      <VStack gap={6} align="stretch">
        <HStack justify="between" align="center" gap={4} wrap="wrap">
          <Heading level={2}>{isShots ? 'Espresso' : isCold ? 'Cold brew concentrate' : 'Brew ratio'}</Heading>
          {isShots ? null : (
            <HStack gap={6} align="center" wrap="wrap">
              <HStack gap={2} align="center">
                <Text type="supporting">Liquid units</Text>
                <SegmentedControl
                  label="Liquid units"
                  size="lg"
                  value={unit}
                  onChange={(v) => restate(withUnit(fields, v as VolumeUnit))}
                >
                  {VOLUME_UNITS.map((u) => (
                    <SegmentedControlItem key={u} value={u} label={VOLUME_LABELS[u]} />
                  ))}
                </SegmentedControl>
              </HStack>
              <HStack gap={2} align="center">
                <Text type="supporting">Coffee units</Text>
                <SegmentedControl
                  label="Coffee units"
                  size="lg"
                  value={coffeeUnit}
                  onChange={(v) => restate(withCoffeeUnit(fields, v as CoffeeUnit))}
                >
                  {COFFEE_UNITS.map((u) => (
                    <SegmentedControlItem key={u} value={u} label={u} />
                  ))}
                </SegmentedControl>
              </HStack>
            </HStack>
          )}
        </HStack>
        <Grid columns={{ minWidth: 320, repeat: 'fit' }} gap={8} align="center">
          {isShots ? (
            <VStack gap={4} align="stretch">
              <Figure isLead isStale={!outcome.ok} label="Coffee needed" value={shots ? fmt(shots.coffee) : '–'} unit="g" />
              <Text type="supporting" hasTabularNumbers>
                {shots ? `${shots.shots} ${shots.shots === 1 ? 'shot' : 'shots'} at ${fmt(shots.shotDose)} g each` : ' '}
              </Text>
              {outcome.ok ? null : <Banner status="error" title={outcome.message} />}
            </VStack>
          ) : (
            <VStack gap={4} align="stretch">
              <HStack gap={8} wrap="wrap">
                <Figure
                  isLead
                  isStale={!outcome.ok}
                  label="Coffee"
                  value={brew ? coffeeText(brew.coffee, coffeeUnit) : '–'}
                  unit={coffeeUnit}
                />
                <Figure
                  isLead
                  isStale={!outcome.ok}
                  label={isCold ? 'Brew water' : 'Water'}
                  value={vol(brew?.waterMl)}
                  unit={VOLUME_LABELS[unit]}
                />
              </HStack>
              <ProgressBar
                label="Coffee as a share of the brew"
                isLabelHidden
                value={brew ? (1 / (1 + brew.waterRatio)) * 100 : 0}
              />
              <HStack gap={4} wrap="wrap">
                <Text type="supporting" hasTabularNumbers>
                  Ratio {brew ? ratioText(brew.ratio) : '–'} ({ratioWords})
                </Text>
                <Text type="supporting" hasTabularNumbers>
                  {isCold ? 'Concentrate' : 'Liquid out'} {vol(brew?.outMl)} {VOLUME_LABELS[unit]}
                </Text>
              </HStack>
              {outcome.ok ? null : <Banner status="error" title={outcome.message} />}
            </VStack>
          )}
          {isShots ? (
            <Grid columns={2} gap={4}>
              {selector}
              <UnitField name="shots" label="Shots" value={fields.shots} onChange={(v) => edit({ shots: v })} />
              <UnitField
                name="shotDose"
                label="Coffee per shot"
                suffix="g"
                value={fields.shotDose}
                onChange={(v) => edit({ shotDose: v })}
              />
            </Grid>
          ) : (
            <Grid columns={2} gap={4}>
              {selector}
              <UnitField
                name="ratio"
                label={calc('ratio', `Ratio, ${ratioWords}`)}
                prefix={ratioOrder === 'coffee-water' ? '1:' : undefined}
                suffix={ratioOrder === 'water-coffee' ? ':1' : undefined}
                value={fields.ratio.text}
                onChange={(v) => edit({ ratio: typedRatio(v) }, 'ratio')}
              />
              <UnitField
                name="yieldMl"
                label={calc(
                  'yieldMl',
                  bases.yield === 'in' ? 'Water poured' : isCold ? 'Concentrate yield' : 'Desired yield',
                )}
                suffix={VOLUME_LABELS[unit]}
                value={fields.yieldVol.text}
                onChange={(v) => edit({ yieldVol: typedVol(v, unit) }, 'yieldMl')}
              />
              <UnitField
                name="coffee"
                label={calc('coffee', 'Coffee')}
                suffix={coffeeUnit}
                value={fields.coffee.text}
                onChange={(v) => edit({ coffee: typedCoffee(v, coffeeUnit) }, 'coffee')}
              />
            </Grid>
          )}
        </Grid>
        {isShots ? null : (
          <Collapsible trigger={<Text weight="medium">Ratio options</Text>} defaultIsOpen={false} chevronPosition="start">
            <Grid columns={{ minWidth: 220, repeat: 'fit' }} gap={4}>
              <Selector
                label="Ratio counts"
                size="lg"
                value={bases.ratio}
                options={BASIS_OPTIONS}
                onChange={(v) => restate(withBases(fields, { ...bases, ratio: v as Basis }))}
              />
              <Selector
                label="Yield counts"
                size="lg"
                value={bases.yield}
                options={BASIS_OPTIONS}
                onChange={(v) => restate(withBases(fields, { ...bases, yield: v as Basis }))}
              />
              <Selector
                label="Ratio order"
                size="lg"
                value={ratioOrder}
                options={ORDER_OPTIONS}
                onChange={(v) => restate({ ...fields, ratioOrder: v as RatioOrder })}
              />
            </Grid>
          </Collapsible>
        )}
        {brew && brew.stages.length > 0 ? (
          <VStack gap={2} align="stretch">
            <Heading level={3}>Water stages</Heading>
            <StagesTable stages={brew.stages} />
          </VStack>
        ) : null}
        {isCold ? (
          <VStack gap={4} align="stretch">
            <Heading level={3}>Serve</Heading>
            <Grid columns={{ minWidth: 320, repeat: 'fit' }} gap={8} align="center">
              <VStack gap={4} align="stretch">
                <HStack gap={8} wrap="wrap">
                  <Figure
                    isStale={!serve?.ok}
                    label="Concentrate per drink"
                    value={serve?.ok ? vol(serve.value.concentrateMl) : '–'}
                    unit={VOLUME_LABELS[unit]}
                  />
                  <Figure
                    isStale={!serve?.ok}
                    label="Dilution water per drink"
                    value={serve?.ok ? vol(serve.value.waterMl) : '–'}
                    unit={VOLUME_LABELS[unit]}
                  />
                  <Figure
                    isStale={!serve?.ok}
                    label="Drinks per batch"
                    value={serve?.ok ? fmt(serve.value.drinks, 1) : '–'}
                  />
                </HStack>
                {serve && !serve.ok ? <Banner status="error" title={serve.message} /> : null}
              </VStack>
              <Grid columns={2} gap={4}>
                <UnitField
                  name="drinkMl"
                  label="Drink size"
                  suffix={VOLUME_LABELS[unit]}
                  value={fields.drinkVol.text}
                  onChange={(v) => edit({ drinkVol: typedVol(v, unit) })}
                />
                <UnitField
                  name="dilution"
                  label="Dilution, concentrate : water"
                  prefix="1:"
                  value={fields.dilution}
                  onChange={(v) => edit({ dilution: v })}
                />
              </Grid>
            </Grid>
          </VStack>
        ) : null}
      </VStack>
    </Card>
  )
}
