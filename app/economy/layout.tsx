import Backdrop from '@/components/Cinematic/Backdrop'

export default function EconomyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className='cinematic dark min-h-screen'>
      <Backdrop />
      {children}
    </div>
  )
}
