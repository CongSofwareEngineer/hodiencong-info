import InputForm from '@/components/MyForm/Input'
import useLanguage from '@/hooks/useLanguage'
import { formatAmount, onlyDigits } from '@/utils/ledger'

// Same limit as AMOUNT in constants/ledger.ts
const MAX_DIGITS = 12

// Amounts are typed in thousands, these zeros are added for the user
const THOUSAND = '000'

type Props = {
  /** Full VND, digits only */
  value: string
  onChange: (value: string) => void
  label?: string
}

/** Typing 300 shows 300.000đ and gives back 300000. */
const AmountInput = ({ value, onChange, label }: Props) => {
  const { translate } = useLanguage()

  const handleChange = (text: string) => {
    const thousands = onlyDigits(text).replace(/^0+/, '').slice(0, MAX_DIGITS)

    onChange(thousands && thousands + THOUSAND)
  }

  return (
    <InputForm
      isRequired
      inputMode='numeric'
      label={label || translate('ledger.form.amount')}
      suffix={`.${THOUSAND}đ`}
      value={formatAmount(value.slice(0, -THOUSAND.length))}
      onChange={handleChange}
    />
  )
}

export default AmountInput
