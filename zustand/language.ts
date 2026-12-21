import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { StorageValue } from 'zustand/middleware'

import MessageEN from '@/public/assets/language/en.json'

export enum LANGUAGE_SUPPORT {
  EN = 'en',

  VN = 'VN',
}

export type TYPE_LANGUAGE = typeof MessageEN
export type PATH_LANGUAGE<T, Prefix extends string = ''> = T extends object
  ? {
      [K in keyof T]: PATH_LANGUAGE<T[K], `${Prefix}${Prefix extends '' ? '' : '.'}${K & string}`>
    }[keyof T]
  : Prefix

type Language = {
  locale: LANGUAGE_SUPPORT
  messages: any
}
type LanguageState = {
  language: Language
  setLanguage: (locale: LANGUAGE_SUPPORT) => Promise<void>
}

const DEFAULT_LOCALE = LANGUAGE_SUPPORT.EN

// `en` is always bundled (default + fallback, also rendered by the server).
// Other languages are separate chunks, downloaded only when used.
const languageLoaders: Record<Exclude<LANGUAGE_SUPPORT, LANGUAGE_SUPPORT.EN>, () => Promise<{ default: unknown }>> = {
  [LANGUAGE_SUPPORT.VN]: () => import('@/public/assets/language/vn.json'),
}

const loadedMessages: Partial<Record<LANGUAGE_SUPPORT, unknown>> = { [DEFAULT_LOCALE]: MessageEN }

/** Messages already in memory, `en` when the locale is not loaded yet */
const getLoadedLanguage = (locale: LANGUAGE_SUPPORT): Language => ({
  locale,
  messages: loadedMessages[locale] ?? MessageEN,
})

const loadLanguage = async (locale: LANGUAGE_SUPPORT): Promise<Language> => {
  if (!loadedMessages[locale] && locale !== LANGUAGE_SUPPORT.EN) {
    loadedMessages[locale] = (await languageLoaders[locale]()).default
  }

  return getLoadedLanguage(locale)
}

// Last requested locale: a slow download must not override a newer choice
let requestedLocale: LANGUAGE_SUPPORT = DEFAULT_LOCALE

export const language = create<LanguageState>()(
  devtools(
    persist(
      (set) => ({
        language: getLoadedLanguage(DEFAULT_LOCALE),

        setLanguage: async (locale: LANGUAGE_SUPPORT) => {
          requestedLocale = locale

          try {
            const language = await loadLanguage(locale)

            if (requestedLocale === locale) set({ language })
          } catch (error) {
            // Download failed: keep the current language, the next call retries
            // eslint-disable-next-line no-console
            console.error(`Failed to load language "${locale}"`, error)
          }
        },
      }),
      {
        storage: {
          getItem: (name: string) => {
            const locale = localStorage.getItem(name) === LANGUAGE_SUPPORT.VN ? LANGUAGE_SUPPORT.VN : DEFAULT_LOCALE

            const language = getLoadedLanguage(locale)

            return {
              state: {
                language: language as any,
              },
            } as StorageValue<LanguageState>
          },
          setItem: (name: string, value: StorageValue<LanguageState>) => {
            localStorage.setItem(name, value.state.language.locale)
          },
          removeItem: (name: string) => {
            localStorage.removeItem(name)
          },
        },
        name: 'language-zustand',
        // The saved locale is restored right away, its messages are downloaded here when they are not bundled
        onRehydrateStorage: () => (state) => {
          if (state && state.language.locale !== DEFAULT_LOCALE) state.setLanguage(state.language.locale)
        },
      }
    ),
    {
      name: 'language-zustand',
      enabled: process.env.NEXT_PUBLIC_ENV !== 'production',
    }
  )
)
