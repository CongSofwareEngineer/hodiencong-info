import { Suspense } from 'react'

import EconomyClient from './client'

import MessageVN from '@/public/assets/language/vn.json'

export const metadata = {
  title: MessageVN.economy.meta.title,
  description: MessageVN.economy.meta.description,
}

export default function EconomyScreen() {
  return (
    <Suspense>
      <EconomyClient />
    </Suspense>
  )
}
