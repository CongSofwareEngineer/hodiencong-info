'use client'
import { useMemo, useState } from 'react'

import ConfirmDelete from '../ConfirmDelete'
import DocBlocks from '../DocBlocks'
import KnowledgeForm from '../KnowledgeForm'
import { EmptyState, ErrorState, LoadingState, NoticeState } from '../StateView'

import { EditIcon } from '@/components/Icons/Functions/Edit'
import { SearchIcon } from '@/components/Icons/Functions/Search'
import { useEconomyKnowledge } from '@/hooks/react-query/useEconomy'
import useLanguage from '@/hooks/useLanguage'
import useModal from '@/hooks/useModal'
import EconomyAPI from '@/services/API/Economy'
import { DocBlock, KnowledgeSection } from '@/types/economy'
import { cn } from '@/utils/tailwind'

const WORDS_PER_MINUTE = 200

const sectionText = (section: KnowledgeSection) => `${section.title}\n${section.text}`.toLowerCase()

const countWords = (blocks: DocBlock[]): number =>
  blocks.reduce((total, block) => {
    if (block.type === 'table') return total + block.rows.flat(2).reduce((cells, run) => cells + run.text.split(/\s+/).length, 0)

    return total + block.runs.reduce((runs, run) => runs + run.text.split(/\s+/).filter(Boolean).length, 0)
  }, 0)

const KnowledgeTab = () => {
  const { translate } = useLanguage()
  const { openModal, closeModal } = useModal()
  const { data, isLoading, isFetching, isError, error, refetch } = useEconomyKnowledge()

  const [keyword, setKeyword] = useState('')
  const [activeId, setActiveId] = useState('')

  const sections = useMemo(() => data?.sections || [], [data?.sections])
  const canWrite = Boolean(data?.canWrite)

  const filtered = useMemo(() => {
    const needle = keyword.trim().toLowerCase()

    if (!needle) return sections

    return sections.filter((section) => sectionText(section).includes(needle))
  }, [sections, keyword])

  const readingMinutes = useMemo(() => {
    const words = countWords(data?.intro || []) + sections.reduce((total, section) => total + countWords(section.blocks), 0)

    return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
  }, [data?.intro, sections])

  // Each form owns its submitting state: the modal store never re-renders the element
  // it was opened with, and the revision captured here is exactly what the user saw.
  const openForm = (section?: KnowledgeSection) =>
    openModal({
      title: section ? translate('economy.knowledge.editTitle') : translate('economy.knowledge.newTitle'),
      classNames: { container: 'md:w-[640px]' },
      children: (
        <KnowledgeForm
          refetch={refetch}
          revisionId={data?.revisionId}
          section={section}
          onCancel={() => closeModal()}
          onSuccess={() => closeModal()}
        />
      ),
    })

  const openDelete = (section: KnowledgeSection) =>
    openModal({
      title: translate('economy.common.confirmTitle'),
      children: (
        <ConfirmDelete
          refetch={refetch}
          subject={section.title}
          onCancel={() => closeModal()}
          onConfirm={() => EconomyAPI.deleteSection({ startIndex: section.startIndex, endIndex: section.endIndex, revisionId: data?.revisionId })}
          onSuccess={() => closeModal()}
        />
      ),
    })

  const scrollTo = (id: string) => {
    setActiveId(id)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const renderToc = () => (
    <aside className='hidden w-64 shrink-0 lg:block'>
      <div className='glass hud-corners sticky top-28 flex max-h-[70vh] flex-col gap-3 overflow-y-auto rounded-2xl border border-white/10 p-5'>
        <span className='font-mono text-[11px] uppercase tracking-[0.3em] text-white/35'>{translate('economy.knowledge.toc')}</span>
        <nav className='flex flex-col gap-1'>
          {sections.map((section) => (
            <button
              key={section.id}
              className={cn(
                'rounded-lg px-3 py-2 text-left text-sm leading-snug transition-colors',
                section.level > 1 && 'pl-6 text-[13px]',
                activeId === section.id ? 'bg-cyan-400/15 text-cyan-100' : 'text-white/55 hover:bg-white/5 hover:text-white'
              )}
              type='button'
              onClick={() => scrollTo(section.id)}
            >
              {section.title}
            </button>
          ))}
        </nav>
      </div>
    </aside>
  )

  const renderSection = (section: KnowledgeSection, index: number) => (
    <div key={section.id} className='scroll-mt-24' id={section.id}>
      <article className='glass flex flex-col gap-3 rounded-xl border border-white/10 p-5 md:p-6'>
        <div className='flex items-start gap-4'>
          <div className='flex flex-1 items-baseline gap-3'>
            <span className='font-mono text-xs text-white/25'>{String(index + 1).padStart(2, '0')}</span>
            <h3 className={cn('font-semibold leading-snug text-white', section.level === 1 ? 'text-xl md:text-2xl' : 'text-lg md:text-xl')}>
              {section.title}
            </h3>
          </div>

          {canWrite && (
            <div className='flex items-center gap-2'>
              <button
                aria-label={translate('economy.common.edit')}
                className='flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/60 transition-colors hover:border-cyan-300/50 hover:text-cyan-200'
                type='button'
                onClick={() => openForm(section)}
              >
                <EditIcon className='h-4 w-4' />
              </button>
              <button
                className='rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] uppercase tracking-wider text-white/50 transition-colors hover:border-rose-300/50 hover:text-rose-200'
                type='button'
                onClick={() => openDelete(section)}
              >
                {translate('economy.common.delete')}
              </button>
            </div>
          )}
        </div>

        <DocBlocks blocks={section.blocks} />
      </article>
    </div>
  )

  const renderBody = () => {
    if (isLoading) return <LoadingState />

    if (isError) return <ErrorState message={error instanceof Error ? error.message : undefined} onRetry={() => refetch()} />

    if (!canWrite) return <NoticeState>{translate('economy.common.notConfigured')}</NoticeState>

    return (
      <div className='flex gap-8'>
        {sections.length > 0 && renderToc()}

        <div className='flex min-w-0 flex-1 flex-col gap-4'>
          {(data?.intro?.length || 0) > 0 && (
            <div className='glass rounded-xl border border-white/10 p-5 md:p-6'>
              <DocBlocks blocks={data?.intro || []} />
            </div>
          )}

          {filtered.length === 0 ? (
            <EmptyState
              action={
                canWrite ? (
                  <button className='cine-btn cine-btn-primary' type='button' onClick={() => openForm()}>
                    + {translate('economy.common.add')}
                  </button>
                ) : undefined
              }
              message={translate('economy.knowledge.empty')}
            />
          ) : (
            filtered.map(renderSection)
          )}
        </div>
      </div>
    )
  }

  return (
    <section className='flex flex-col gap-5'>
      <div className='flex flex-col gap-3 md:flex-row md:items-center'>
        <label className='glass flex flex-1 items-center gap-3 rounded-lg border border-white/10 px-3 py-2'>
          <SearchIcon className='h-4 w-4 text-white/40' />
          <input
            className='w-full bg-transparent text-sm text-white placeholder:text-white/30 focus:outline-none'
            placeholder={translate('economy.common.search')}
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
          <span className='whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.15em] text-white/30'>
            {translate('economy.knowledge.count', { count: filtered.length })}
          </span>
        </label>

        <div className='flex items-center gap-2'>
          <button className='cine-btn cine-btn-ghost' disabled={isFetching} type='button' onClick={() => refetch()}>
            {isFetching ? translate('economy.common.refreshing') : translate('economy.common.refresh')}
          </button>
          {canWrite && (
            <button className='cine-btn cine-btn-primary' type='button' onClick={() => openForm()}>
              + {translate('economy.common.add')}
            </button>
          )}
        </div>
      </div>

      <div className='flex flex-wrap items-center gap-4 font-mono text-[11px] uppercase tracking-[0.2em] text-white/30'>
        {sections.length > 0 && <span>{translate('economy.knowledge.readingTime', { minutes: readingMinutes })}</span>}
        {data?.docUrl && (
          <a className='transition-colors hover:text-cyan-200' href={data.docUrl} rel='noopener noreferrer' target='_blank'>
            {translate('economy.common.syncedFrom')} · google docs ↗
          </a>
        )}
      </div>

      {renderBody()}
    </section>
  )
}

export default KnowledgeTab
