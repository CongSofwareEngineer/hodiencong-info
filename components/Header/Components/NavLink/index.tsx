import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cn } from '@/utils/tailwind'

type NavLinkProps = {
  href: string
  children: React.ReactNode
  className?: string
  onClick?: () => void
}

const NavLink = ({ href, children, className, onClick }: NavLinkProps) => {
  const isActive = usePathname() === href

  return (
    <Link
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'whitespace-nowrap rounded-xl px-4 py-3 text-base uppercase tracking-[0.1em] text-white/70 transition-colors duration-300 hover:text-white',
        'xl:rounded-full xl:py-2 xl:text-sm',
        isActive && 'bg-white text-black hover:text-black',
        className
      )}
      href={href}
      onClick={onClick}
    >
      {children}
    </Link>
  )
}

export default NavLink
