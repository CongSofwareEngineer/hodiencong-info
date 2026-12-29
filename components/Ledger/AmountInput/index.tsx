import InputForm from '@/components/MyForm/Input'
import useLanguage from '@/hooks/useLanguage'
import { formatAmount, onlyDigits } from '@/utils/ledger'

// Same limit as AMOUNT in constants/ledger.ts
const MAX_DIGITS = 15

type Props = {
  /** Digits only */
  value: string
  onChange: (value: string) => void
  label?: string
}

/** Shows 3.000.000 while typing, gives back 3000000. */
const AmountInput = ({ value, onChange, label }: Props) => {
  const { translate } = useLanguage()

  return (
    <InputForm
      isRequired
      inputMode='numeric'
      label={label || translate('ledger.form.amount')}
      value={formatAmount(value)}
      onChange={(text) => onChange(onlyDigits(text).replace(/^0+/, '').slice(0, MAX_DIGITS))}
    />
  )
}

export default AmountInput
