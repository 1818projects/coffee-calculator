import { HStack } from '@astryxdesign/core/HStack'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'

interface Props {
  label: string
  value: string
  prefix?: string
  unit?: string
  /** The panel's lead figure is set larger. */
  isLead?: boolean
  /** Greys the figure while its inputs are invalid. */
  isStale?: boolean
}

/** A labelled result in tabular figures, with its unit beside it. */
export function Figure({ label, value, prefix, unit, isLead = false, isStale = false }: Props) {
  return (
    <VStack gap={1}>
      <Text type="supporting">{label}</Text>
      <HStack gap={1} align="end">
        {prefix ? <Text color="secondary">{prefix}</Text> : null}
        <Text type={isLead ? 'display-1' : 'display-3'} hasTabularNumbers color={isStale ? 'disabled' : 'primary'}>
          {value}
        </Text>
        {unit ? <Text color="secondary">{unit}</Text> : null}
      </HStack>
    </VStack>
  )
}
