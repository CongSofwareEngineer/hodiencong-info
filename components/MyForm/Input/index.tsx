import { InputHTMLAttributes, useState } from 'react'

import { cn } from '@/utils/tailwind'

type Props = {
  label?: string
  errorMessage?: () => string | undefined | null
  error?: string
  validate?: (value: string) => string | undefined | null | true
  isRequired?: boolean
  isInvalid?: boolean
  isDisabled?: boolean
  /** Fixed text right after the value */
  suffix?: string
  inputConfig?: InputHTMLAttributes<HTMLInputElement>
  onChange?: (value: string) => void
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'>

const InputForm = ({
  label,
  error,
  errorMessage,
  validate,
  isRequired,
  isInvalid,
  isDisabled,
  suffix,
  inputConfig,
  onChange,
  className,
  ...props
}: Props) => {
  const [touched, setTouched] = useState(false)
  const validateResult = touched && validate ? validate(String(props.value ?? '')) : undefined
  const message = error || errorMessage?.() || (typeof validateResult === 'string' ? validateResult : undefined)
  const boxClassName = cn('input w-full', (isInvalid || message) && 'input-error')

  const input = (
    <input
      {...props}
      {...inputConfig}
      aria-invalid={isInvalid || !!message}
      aria-label={suffix ? label : props['aria-label']}
      className={cn(suffix ? 'w-auto min-w-3 max-w-full field-sizing-content' : boxClassName, inputConfig?.className)}
      disabled={isDisabled || props.disabled}
      required={isRequired}
      onBlur={(e) => {
        setTouched(true)
        props.onBlur?.(e)
      }}
      onChange={(e) => onChange?.(e.target.value)}
    />
  )

  return (
    <fieldset className={cn('fieldset w-full py-0', className)}>
      {label && (
        <legend className='fieldset-legend mb-0 pb-1.5 text-sm font-medium'>
          {label}
          {isRequired && <span className='text-error'>*</span>}
        </legend>
      )}
      {suffix ? (
        <label className={cn(boxClassName, 'gap-0')}>
          {input}
          <span className='opacity-60'>{suffix}</span>
        </label>
      ) : (
        input
      )}
      {message && <p className='text-sm text-error'>{message}</p>}
    </fieldset>
  )
}

export default InputForm
