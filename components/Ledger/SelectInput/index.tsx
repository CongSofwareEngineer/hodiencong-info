type Props = {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}

const SelectInput = ({ label, value, options, onChange }: Props) => {
  return (
    <fieldset className='fieldset w-full py-0'>
      <legend className='fieldset-legend mb-0 pb-1.5 text-sm font-medium'>{label}</legend>
      <select aria-label={label} className='select w-full' value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </fieldset>
  )
}

export default SelectInput
