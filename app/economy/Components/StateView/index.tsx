'use client'
import { ReactNode } from 'react'

import useLanguage from '@/hooks/useLanguage'

export const LoadingState = () => {
  const { translate } = useLanguage()

  return (
    <div className='flex flex-col gap-4'>
      <p className='flex items-center justify-center gap-3 text-sm uppercase tracking-[0.25em] text-white/40'>
        <span className='h-1.5 w-1.5 animate-blink rounded-full bg-cyan-300 shadow-[0_0_8px_#22d3ee]' />
        {translate('economy.common.loading')}
      </p>
      {[0, 1, 2].map((item) => (
        <div key={item} className='glass h-32 w-full animate-pulse rounded-2xl border border-white/5' />
      ))}
    </div>
  )
}

export const ErrorState = ({ message, onRetry }: { message?: string; onRetry: () => void }) => {
  const { translate } = useLanguage()

  return (
    <div className='glass shine-border flex flex-col items-center gap-4 rounded-2xl border border-rose-300/20 p-8 text-center'>
      <p className='font-display text-xl uppercase tracking-wide text-rose-200'>{translate('economy.common.error')}</p>
      {message && <p className='max-w-xl text-sm leading-relaxed text-white/50'>{message}</p>}
      <button className='cine-btn cine-btn-ghost' type='button' onClick={onRetry}>
        {translate('economy.common.retry')}
      </button>
    </div>
  )
}

export const NoticeState = ({ children }: { children: ReactNode }) => (
  <div className='glass hud-corners rounded-2xl border border-amber-300/20 p-6 text-sm leading-relaxed text-amber-100/80'>{children}</div>
)

export const EmptyState = ({ message, action }: { message: ReactNode; action?: ReactNode }) => (
  <div className='glass hud-corners flex flex-col items-center gap-4 rounded-2xl border border-white/10 p-10 text-center'>
    <span aria-hidden className='text-3xl opacity-60'>
      ∅
    </span>
    <p className='max-w-md text-sm leading-relaxed text-white/50'>{message}</p>
    {action}
  </div>
)
