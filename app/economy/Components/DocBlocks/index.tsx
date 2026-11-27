import { Fragment, ReactNode } from 'react'

import { DocBlock, DocTextRun } from '@/types/economy'
import { cn } from '@/utils/tailwind'

// Plain, readable headings: this page is for reading, not for show
const HEADING_CLASS: Record<number, string> = {
  1: 'text-xl font-semibold leading-snug text-white md:text-2xl',
  2: 'text-lg font-semibold leading-snug text-white md:text-xl',
  3: 'text-base font-semibold text-white/90',
  4: 'text-base font-semibold text-white/85',
  5: 'text-[15px] font-semibold text-white/80',
  6: 'text-[15px] font-semibold text-white/75',
}

const renderRuns = (runs: DocTextRun[]): ReactNode =>
  runs.map((run, index) => {
    const content = (
      <span
        className={cn(
          run.bold && 'font-semibold text-white',
          run.italic && 'italic',
          run.underline && 'underline decoration-white/30 underline-offset-4',
          run.code && 'rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em] text-cyan-200'
        )}
      >
        {run.text}
      </span>
    )

    if (run.link) {
      return (
        <a
          key={index}
          className='text-cyan-300 underline decoration-cyan-300/40 underline-offset-4 transition-colors hover:text-cyan-200'
          href={run.link}
          rel='noopener noreferrer'
          target='_blank'
        >
          {content}
        </a>
      )
    }

    return <Fragment key={index}>{content}</Fragment>
  })

type ListItemBlock = Extract<DocBlock, { type: 'listItem' }>

type BlockGroup = { kind: 'list'; ordered: boolean; items: ListItemBlock[] } | { kind: 'block'; block: DocBlock }

/** Groups consecutive list items so they render inside one <ul> / <ol>. */
const groupBlocks = (blocks: DocBlock[]) => {
  const groups: BlockGroup[] = []

  blocks.forEach((block) => {
    const last = groups[groups.length - 1]

    if (block.type === 'listItem') {
      if (last?.kind === 'list' && last.ordered === block.ordered) {
        last.items.push(block)

        return
      }

      groups.push({ kind: 'list', ordered: block.ordered, items: [block] })

      return
    }

    groups.push({ kind: 'block', block })
  })

  return groups
}

const DocBlocks = ({ blocks, className }: { blocks: DocBlock[]; className?: string }) => {
  if (blocks.length === 0) return null

  return (
    <div className={cn('flex max-w-[72ch] flex-col gap-4 text-[15px] md:text-base', className)}>
      {groupBlocks(blocks).map((group, index) => {
        if (group.kind === 'list') {
          const ListTag = group.ordered ? 'ol' : 'ul'

          return (
            <ListTag
              key={index}
              className={cn('flex flex-col gap-2 pl-5 leading-[1.75] text-white/75', group.ordered ? 'list-decimal' : 'list-disc')}
            >
              {group.items.map((item, itemIndex) => (
                <li key={itemIndex} className='marker:text-cyan-300/70' style={{ marginLeft: item.level * 16 }}>
                  {renderRuns(item.runs)}
                </li>
              ))}
            </ListTag>
          )
        }

        const { block } = group

        if (block.type === 'heading') {
          return (
            <h4 key={index} className={cn('pt-2', HEADING_CLASS[block.level] || HEADING_CLASS[4])}>
              {renderRuns(block.runs)}
            </h4>
          )
        }

        if (block.type === 'quote') {
          return (
            <blockquote key={index} className='border-l-2 border-cyan-300/50 pl-4 italic leading-[1.75] text-white/65'>
              {renderRuns(block.runs)}
            </blockquote>
          )
        }

        if (block.type === 'table') {
          const [headRow, ...bodyRows] = block.rows

          return (
            <div key={index} className='overflow-x-auto rounded-2xl border border-white/10'>
              <table className='w-full border-collapse text-left text-sm'>
                <thead>
                  <tr className='bg-white/[0.06]'>
                    {headRow?.map((cell, cellIndex) => (
                      <th key={cellIndex} className='border-b border-white/10 px-4 py-3 font-semibold uppercase tracking-wider text-white/70'>
                        {renderRuns(cell)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bodyRows.map((row, rowIndex) => (
                    <tr key={rowIndex} className='transition-colors hover:bg-white/[0.04]'>
                      {row.map((cell, cellIndex) => (
                        <td key={cellIndex} className='border-b border-white/5 px-4 py-3 align-top text-white/70'>
                          {renderRuns(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }

        return (
          <p key={index} className='leading-[1.75] text-white/75'>
            {renderRuns(block.runs)}
          </p>
        )
      })}
    </div>
  )
}

export default DocBlocks
