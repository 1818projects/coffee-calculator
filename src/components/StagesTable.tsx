import { Table } from '@astryxdesign/core/Table'
import { Text } from '@astryxdesign/core/Text'
import type { Stage } from '../lib/stages.ts'
import { fmt } from './format.ts'

/** How much water to add at each step, and the running total, in grams (1 g of water is 1 ml) to match a kitchen scale. */
export function StagesTable({ stages }: { stages: Stage[] }) {
  return (
    <Table
      data={stages}
      idKey="label"
      density="compact"
      columns={[
        { key: 'label', header: 'Stage' },
        {
          key: 'addMl',
          header: 'Add',
          align: 'end',
          renderCell: (stage: Stage) => (
            <Text hasTabularNumbers>
              {fmt(stage.addMl)} g
            </Text>
          ),
        },
        {
          key: 'totalMl',
          header: 'Water added so far',
          align: 'end',
          renderCell: (stage: Stage) => (
            <Text hasTabularNumbers>
              {fmt(stage.totalMl)} g
            </Text>
          ),
        },
      ]}
    />
  )
}
