/** Widest window, in pixels, that gets the phone header: a menu button instead of the links */
export const HEADER_MOBILE_WIDTH = 850 as number

/** Up to this width the desktop links need the room of the name next to the logo */
export const HEADER_LOGO_ONLY_WIDTH = 1028 as number

/**
 * Menu of the `(auth)` area, `key` is the label under `header.nav`.
 * An entry is a link, or a group of `items` that opens as a dropdown.
 */
export const AUTH_NAV = [
  { key: 'finances', link: '/finances' },
  {
    key: 'debtsWeddings',
    items: [
      { key: 'debts', link: '/debts' },
      { key: 'weddings', link: '/weddings' },
    ],
  },
  {
    key: 'account',
    items: [
      { key: 'accounts', link: '/accounts' },
      { key: 'accountClouds', link: '/account-clouds' },
    ],
  },
  // Every other page, so its link does not have to be remembered
  {
    key: 'other',
    items: [
      { key: 'economy', link: '/economy' },
      { key: 'secure', link: '/secure' },
      { key: 'laundry', link: '/laundry' },
      { key: 'blog', link: '/blog' },
      { key: 'adminUsers', link: '/admin/users' },
      { key: 'adminLaundry', link: '/admin/laundry' },
    ],
  },
] as const

export type NavGroupItem = Extract<(typeof AUTH_NAV)[number], { items: unknown }>
