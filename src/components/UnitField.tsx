import { InputGroup, InputGroupText } from '@astryxdesign/core/InputGroup'
import { TextInput } from '@astryxdesign/core/TextInput'

interface Props {
  name: string
  label: string
  value: string
  onChange: (value: string) => void
  prefix?: string
  suffix?: string
}

/** A numeric text field with an optional unit before or after it. Updates on every keystroke. */
export function UnitField({ name, label, value, onChange, prefix, suffix }: Props) {
  const input = (
    <TextInput label={label} isLabelHidden size="lg" htmlName={name} inputMode="decimal" value={value} onChange={onChange} />
  )
  if (prefix) {
    return (
      <InputGroup label={label} size="lg">
        <InputGroupText>{prefix}</InputGroupText>
        {input}
      </InputGroup>
    )
  }
  if (suffix) {
    return (
      <InputGroup label={label} size="lg">
        {input}
        <InputGroupText>{suffix}</InputGroupText>
      </InputGroup>
    )
  }
  return (
    <TextInput label={label} size="lg" htmlName={name} inputMode="decimal" value={value} onChange={onChange} />
  )
}
