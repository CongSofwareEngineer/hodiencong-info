import React from 'react'

import ClientAuth from '@/components/ClientAuth'
import AuthHeader from '@/components/Header/AuthHeader'
import PageShell from '@/components/PageShell'
import { ROBOTS_NO_INDEX } from '@/config/site'

export const metadata = {
  robots: ROBOTS_NO_INDEX,
}

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <PageShell header={<AuthHeader />}>
      <ClientAuth>{children}</ClientAuth>
    </PageShell>
  )
}

export default AuthLayout
