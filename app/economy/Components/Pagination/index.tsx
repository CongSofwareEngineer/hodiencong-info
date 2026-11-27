'use client'
import useLanguage from '@/hooks/useLanguage'
import { cn } from '@/utils/tailwind'

type Props = {
  page: number
  pageCount: number
  total: number
  pageSize: number
  onChange: (page: number) => void
}

/** Page numbers with ellipses: 1 … 4 5 6 … 20, always showing first, last and neighbours. */
const buildPages = (page: number, pageCount: number): (number | 'gap')[] => {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1)

  const pages = new Set([1, pageCount, page, page - 1, page + 1])

  if (page <= 3) [2, 3, 4].forEach((item) => pages.add(item))
  if (page >= pageCount - 2) [pageCount - 3, pageCount - 2, pageCount - 1].forEach((item) => pages.add(item))

  const sorted = Array.from(pages)
    .filter((item) => item >= 1 && item <= pageCount)
    .sort((a, b) => a - b)

  return sorted.reduce<(number | 'gap')[]>((result, item, index) => {
    if (index > 0 && item - (sorted[index - 1] as number) > 1) result.push('gap')
    result.push(item)

    return result
  }, [])
}

const Pagination = ({ page, pageCount, total, pageSize, onChange }: Props) => {
  const { translate } = useLanguage()

  if (pageCount <= 1) return null

  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  const arrowClass =
    'rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] text-white/60 transition-colors hover:border-cyan-300/50 hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-white/10 disabled:hover:text-white/60'

  return (
    <div className='flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-5 md:flex-row'>
      <span className='font-mono text-[11px] uppercase tracking-[0.2em] text-white/35'>{translate('economy.common.range', { from, to, total })}</span>

      <div className='flex items-center gap-1.5'>
        <button className={arrowClass} disabled={page <= 1} type='button' onClick={() => onChange(page - 1)}>
          ‹ {translate('economy.common.prev')}
        </button>

        {buildPages(page, pageCount).map((item, index) =>
          item === 'gap' ? (
            <span key={`gap-${index}`} className='px-1 text-white/25'>
              …
            </span>
          ) : (
            <button
              key={item}
              aria-current={item === page ? 'page' : undefined}
              className={cn(
                'min-w-9 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors',
                item === page
                  ? 'border-cyan-300/60 bg-cyan-400/15 text-cyan-100'
                  : 'border-white/10 bg-white/5 text-white/55 hover:border-cyan-300/40 hover:text-white'
              )}
              type='button'
              onClick={() => onChange(item)}
            >
              {item}
            </button>
          )
        )}

        <button className={arrowClass} disabled={page >= pageCount} type='button' onClick={() => onChange(page + 1)}>
          {translate('economy.common.next')} ›
        </button>
      </div>
    </div>
  )
}

export default Pagination
