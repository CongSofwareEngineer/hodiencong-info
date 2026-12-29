/** Main features of the `(auth)` area, `key` is the label under `header.nav` */
export const AUTH_NAV = [
  { key: 'finances', link: '/finances' },
  { key: 'debts', link: '/debts' },
  { key: 'weddings', link: '/weddings' },
  { key: 'accounts', link: '/accounts' },
  { key: 'accountClouds', link: '/account-clouds' },
] as const

/** Every other page, listed in the "Other" dropdown so its link does not have to be remembered */
export const OTHER_NAV = [
  { key: 'economy', link: '/economy' },
  { key: 'secure', link: '/secure' },
  { key: 'laundry', link: '/laundry' },
  { key: 'blog', link: '/blog' },
  { key: 'adminUsers', link: '/admin/users' },
  { key: 'adminLaundry', link: '/admin/laundry' },
] as const
