'use client'
import Link from 'next/link'

import SimpleHeader from '@/components/Header/SimpleHeader'
import PageShell from '@/components/PageShell'
import useLanguage from '@/hooks/useLanguage'

const NotFound = () => {
  const { translate } = useLanguage()

  return (
    <PageShell header={<SimpleHeader />}>
      <div className='flex min-h-[60vh] flex-col items-center justify-center gap-6 px-5 text-center'>
        <h1 className='font-display text-4xl uppercase'>{translate('errors.pageNotFound')}</h1>
        <Link className='btn btn-primary' href='/'>
          {translate('header.home')}
        </Link>
      </div>
    </PageShell>
  )
}

export default NotFound
