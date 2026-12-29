import { cn } from '@/utils/tailwind'

const TONES = {
  neutral: 'from-slate-50/80 to-white dark:from-slate-900/50 dark:to-slate-900/20 border-slate-200/70 dark:border-slate-800/70',
  good: 'from-emerald-50/80 to-white dark:from-emerald-950/25 dark:to-slate-900/20 border-emerald-200/60 dark:border-emerald-900/50',
  bad: 'from-rose-50/80 to-white dark:from-rose-950/25 dark:to-slate-900/20 border-rose-200/60 dark:border-rose-900/50',
  focus: 'from-amber-50/80 to-white dark:from-amber-950/25 dark:to-slate-900/20 border-amber-200/60 dark:border-amber-900/50',
} as const

export type SummaryCardProps = {
  label: string
  value: string
  tone?: keyof typeof TONES
  isLoading?: boolean
}

const SummaryCard = ({ label, value, tone = 'neutral', isLoading }: SummaryCardProps) => {
  return (
    <div className={cn('relative overflow-hidden rounded-2xl border bg-gradient-to-b p-5 shadow-sm', TONES[tone])}>
      <div className='absolute inset-0 pointer-events-none opacity-[0.06] dark:opacity-[0.08] bg-[radial-gradient(circle_at_20%_20%,#000_0,transparent_55%)]' />
      <div className='relative'>
        <div className='text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400'>{label}</div>
        <div className='mt-2 font-mono text-2xl font-extrabold text-slate-900 dark:text-white'>
          {isLoading ? <span className='inline-block h-8 w-36 animate-pulse rounded-lg bg-slate-200/70 dark:bg-slate-800/70' /> : value}
        </div>
      </div>
    </div>
  )
}

export default SummaryCard
