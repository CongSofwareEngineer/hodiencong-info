import Backdrop from '@/components/Cinematic/Backdrop'
import SimpleHeader from '@/components/Header/SimpleHeader'
import PageShell from '@/components/PageShell'

export default function EconomyLayout({ children }: { children: React.ReactNode }) {
  return (
    <PageShell header={<SimpleHeader hasThemeToggle={false} />}>
      <div className='cinematic dark min-h-screen'>
        <Backdrop />
        {children}
      </div>
    </PageShell>
  )
}
