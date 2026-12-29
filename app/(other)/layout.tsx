import SimpleHeader from '@/components/Header/SimpleHeader'
import PageShell from '@/components/PageShell'
import { ROBOTS_NO_INDEX } from '@/config/site'

// Not indexed by default, a page meant for search engines sets its own `robots`
export const metadata = {
  robots: ROBOTS_NO_INDEX,
}

export default function OtherLayout({ children }: { children: React.ReactNode }) {
  return <PageShell header={<SimpleHeader />}>{children}</PageShell>
}
