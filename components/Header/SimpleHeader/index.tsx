'use client'
import HeaderShell from '../Components/HeaderShell'
import LanguageSelector from '../Components/LanguageSelector'
import ThemeToggle from '../Components/ThemeToggle'

/** Header without a menu. `hasThemeToggle` is off for pages that are always dark */
const SimpleHeader = ({ hasThemeToggle = true }: { hasThemeToggle?: boolean }) => {
  return (
    <HeaderShell
      actions={
        <>
          {hasThemeToggle && <ThemeToggle />}
          <LanguageSelector />
        </>
      }
    />
  )
}

export default SimpleHeader
