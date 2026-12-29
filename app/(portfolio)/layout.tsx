import Backdrop from '@/components/Cinematic/Backdrop'
import Footer from '@/components/Footer'
import ProfileHeader from '@/components/Header/ProfileHeader'
import PageShell from '@/components/PageShell'

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return (
    <PageShell footer={<Footer />} header={<ProfileHeader />}>
      <div className='cinematic dark'>
        <Backdrop />
        {children}
      </div>
    </PageShell>
  )
}
