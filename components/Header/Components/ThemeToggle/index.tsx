import { MoonIcon } from '@/components/Icons/Moon'
import { SunIcon } from '@/components/Icons/Sun'
import { THEME_MODE } from '@/constants/app'
import useLanguage from '@/hooks/useLanguage'
import useTheme from '@/zustand/theme'

const ThemeToggle = () => {
  const { isDarkMode, seTheme } = useTheme()
  const { translate } = useLanguage()
  const Icon = isDarkMode ? SunIcon : MoonIcon

  return (
    <button
      aria-label={translate('header.toggleTheme')}
      className='group flex h-10 w-10 min-w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-all duration-300 hover:border-cyan-300/60'
      type='button'
      onClick={() => seTheme(isDarkMode ? THEME_MODE.Light : THEME_MODE.Dark)}
    >
      <Icon className='h-5 w-5 transition-transform duration-300 group-hover:rotate-12' />
    </button>
  )
}

export default ThemeToggle
