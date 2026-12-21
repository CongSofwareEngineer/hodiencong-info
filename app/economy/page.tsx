import { Suspense } from 'react'

import EconomyClient from './client'

import MessageEN from '@/public/assets/language/en.json'

export const metadata = {
  title: MessageEN.economy.meta.title,
  description: MessageEN.economy.meta.description,
}

export default function EconomyScreen() {
  return (
    <Suspense>
      <EconomyClient />
    </Suspense>
  )
}
