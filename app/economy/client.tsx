'use client'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useMemo } from 'react'

import DiscussionTab from './Components/DiscussionTab'
import KnowledgeTab from './Components/KnowledgeTab'

import { ECONOMY_TAB } from '@/constants/economy'
import useLanguage from '@/hooks/useLanguage'
import { cn } from '@/utils/tailwind'

const TABS = [ECONOMY_TAB.Discussion, ECONOMY_TAB.Knowledge] as const

const EconomyClient = () => {
  const { translate } = useLanguage()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const activeTab = useMemo(() => {
    const value = searchParams.get('tab')

    return value === ECONOMY_TAB.Knowledge ? ECONOMY_TAB.Knowledge : ECONOMY_TAB.Discussion
  }, [searchParams])

  // The tab lives in the URL so a tab can be shared or reloaded
  const selectTab = useCallback(
    (tab: ECONOMY_TAB) => {
      router.replace(`${pathname}?tab=${tab}`, { scroll: false })
    },
    [pathname, router]
  )

  return (
    <div className='container mx-auto flex max-w-5xl flex-col gap-6 px-5 pb-20 pt-24 md:px-8 md:pt-28'>
      <div className='flex flex-wrap items-center gap-4'>
        <h1 className='font-display text-xl uppercase tracking-[0.2em] text-white'>{translate('economy.hero.title')}</h1>

        <div className='flex gap-1 rounded-lg border border-white/10 bg-white/5 p-1' role='tablist'>
          {TABS.map((tab) => {
            const isActive = activeTab === tab

            return (
              <button
                key={tab}
                aria-selected={isActive}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs uppercase tracking-[0.15em] transition-colors',
                  isActive ? 'bg-white text-black' : 'text-white/55 hover:text-white'
                )}
                role='tab'
                type='button'
                onClick={() => selectTab(tab)}
              >
                {translate(`economy.tabs.${tab}`)}
              </button>
            )
          })}
        </div>
      </div>

      <div role='tabpanel'>{activeTab === ECONOMY_TAB.Knowledge ? <KnowledgeTab /> : <DiscussionTab />}</div>
    </div>
  )
}

export default EconomyClient
