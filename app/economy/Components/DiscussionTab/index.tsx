'use client'
import { useEffect, useMemo, useState } from 'react'

import ConfirmDelete from '../ConfirmDelete'
import DiscussionForm from '../DiscussionForm'
import DiscussionList from '../DiscussionList'
import DiscussionTable from '../DiscussionTable'
import Pagination from '../Pagination'
import { EmptyState, ErrorState, LoadingState, NoticeState } from '../StateView'

import { SearchIcon } from '@/components/Icons/Functions/Search'
import { ECONOMY_PAGE_SIZE } from '@/constants/economy'
import { useEconomyDiscussions } from '@/hooks/react-query/useEconomy'
import useLanguage from '@/hooks/useLanguage'
import useMedia from '@/hooks/useMedia'
import useModal from '@/hooks/useModal'
import EconomyAPI from '@/services/API/Economy'
import { DiscussionItem } from '@/types/economy'
import { collectTags, hasTag, headlineOf, matchesKeyword } from '@/utils/economy'
import { cn } from '@/utils/tailwind'

const DiscussionTab = () => {
  const { translate } = useLanguage()
  const { openModal, closeModal } = useModal()
  // Columns do not fit a phone, so below this width the records stack instead
  const { isMobile } = useMedia(1024)
  const { data, isLoading, isFetching, isError, error, refetch } = useEconomyDiscussions()

  const [keyword, setKeyword] = useState('')
  const [tag, setTag] = useState('')
  const [page, setPage] = useState(1)
  const [expandedRows, setExpandedRows] = useState<number[]>([])

  const fields = useMemo(() => data?.fields || [], [data?.fields])
  const items = useMemo(() => data?.items || [], [data?.items])
  const canWrite = Boolean(data?.canWrite)

  const tags = useMemo(() => collectTags(fields, items), [fields, items])

  const filtered = useMemo(
    () => items.filter((item) => matchesKeyword(item, keyword) && (!tag || hasTag(fields, item, tag))),
    [items, keyword, tag, fields]
  )

  const pageCount = Math.max(1, Math.ceil(filtered.length / ECONOMY_PAGE_SIZE))

  // A narrowed filter can leave the current page out of range
  useEffect(() => {
    setPage((current) => Math.min(current, pageCount))
  }, [pageCount])

  useEffect(() => {
    setPage(1)
  }, [keyword, tag])

  const pageItems = useMemo(() => filtered.slice((page - 1) * ECONOMY_PAGE_SIZE, page * ECONOMY_PAGE_SIZE), [filtered, page])

  // The modal store keeps the element it was opened with, so each form owns its own
  // submitting state and closes the modal itself once the write went through.
  const openForm = (item?: DiscussionItem) =>
    openModal({
      title: item ? translate('economy.discussion.editTitle') : translate('economy.discussion.newTitle'),
      classNames: { container: 'md:w-[640px]' },
      children: <DiscussionForm fields={fields} item={item} refetch={refetch} onCancel={() => closeModal()} onSuccess={() => closeModal()} />,
    })

  const openDelete = (item: DiscussionItem) =>
    openModal({
      title: translate('economy.common.confirmTitle'),
      children: (
        <ConfirmDelete
          refetch={refetch}
          subject={headlineOf(fields, item)}
          onCancel={() => closeModal()}
          onConfirm={() => EconomyAPI.deleteDiscussion(item.row)}
          onSuccess={() => closeModal()}
        />
      ),
    })

  const toggleRow = (row: number) =>
    setExpandedRows((previous) => (previous.includes(row) ? previous.filter((item) => item !== row) : [...previous, row]))

  const renderToolbar = () => (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-col gap-3 md:flex-row md:items-center'>
        <label className='glass flex flex-1 items-center gap-3 rounded-full border border-white/10 px-4 py-2.5'>
          <SearchIcon className='h-4 w-4 text-white/40' />
          <input
            className='w-full bg-transparent text-sm text-white placeholder:text-white/30 focus:outline-none'
            placeholder={translate('economy.discussion.searchPlaceholder')}
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
          <span className='whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.2em] text-white/30'>
            {keyword || tag
              ? translate('economy.discussion.countFiltered', { count: filtered.length, total: items.length })
              : translate('economy.discussion.count', { count: items.length })}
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

      {tags.length > 0 && (
        <div className='flex flex-wrap gap-2'>
          <button
            className={cn(
              'rounded-full border px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] transition-colors',
              tag ? 'border-white/10 bg-white/5 text-white/50 hover:text-white' : 'border-cyan-300/60 bg-cyan-400/15 text-cyan-100'
            )}
            type='button'
            onClick={() => setTag('')}
          >
            {translate('economy.common.all')}
          </button>
          {tags.map((single) => (
            <button
              key={single}
              className={cn(
                'rounded-full border px-3 py-1.5 text-[11px] tracking-[0.1em] transition-colors',
                tag === single ? 'border-cyan-300/60 bg-cyan-400/15 text-cyan-100' : 'border-white/10 bg-white/5 text-white/50 hover:text-white'
              )}
              type='button'
              onClick={() => setTag(single)}
            >
              #{single}
            </button>
          ))}
        </div>
      )}
    </div>
  )

  const renderBody = () => {
    if (isLoading) return <LoadingState />

    if (isError) return <ErrorState message={error instanceof Error ? error.message : undefined} onRetry={() => refetch()} />

    if (!canWrite) return <NoticeState>{translate('economy.common.notConfigured')}</NoticeState>

    return (
      <>
        {renderToolbar()}

        {fields.length === 0 && <NoticeState>{translate('economy.discussion.noColumns')}</NoticeState>}

        {filtered.length === 0 ? (
          <EmptyState
            action={
              items.length === 0 ? (
                <button className='cine-btn cine-btn-primary' type='button' onClick={() => openForm()}>
                  + {translate('economy.common.add')}
                </button>
              ) : undefined
            }
            message={items.length === 0 ? translate('economy.discussion.empty') : translate('economy.discussion.emptyFiltered')}
          />
        ) : (
          <div className='flex flex-col gap-5'>
            {isMobile ? (
              <DiscussionList
                activeTag={tag}
                canWrite={canWrite}
                fields={fields}
                items={pageItems}
                onDelete={openDelete}
                onEdit={openForm}
                onTagClick={setTag}
              />
            ) : (
              <DiscussionTable
                activeTag={tag}
                canWrite={canWrite}
                expandedRows={expandedRows}
                fields={fields}
                items={pageItems}
                onDelete={openDelete}
                onEdit={openForm}
                onTagClick={setTag}
                onToggleRow={toggleRow}
              />
            )}

            <Pagination page={page} pageCount={pageCount} pageSize={ECONOMY_PAGE_SIZE} total={filtered.length} onChange={setPage} />
          </div>
        )}
      </>
    )
  }

  return (
    <section className='flex flex-col gap-5'>
      {data?.sheetUrl && (
        <a
          className='self-start font-mono text-[11px] uppercase tracking-[0.2em] text-white/30 transition-colors hover:text-cyan-200'
          href={data.sheetUrl}
          rel='noopener noreferrer'
          target='_blank'
        >
          {translate('economy.common.syncedFrom')} · google sheets ↗
        </a>
      )}

      {renderBody()}
    </section>
  )
}

export default DiscussionTab
