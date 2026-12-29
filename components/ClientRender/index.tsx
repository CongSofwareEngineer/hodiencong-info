'use client'
import dynamic from 'next/dynamic'
import { PropsWithChildren } from 'react'

import LoadingFirstLoad from '../LoadingFirstLoad'

const MyModal = dynamic(() => import('../MyModal'))
const MyDrawer = dynamic(() => import('../MyDrawer'))
const MyToast = dynamic(() => import('../MyToast'), { ssr: false })
const BackToTop = dynamic(() => import('../BackToTop'), { ssr: false })

/** Global UI shared by every page. Headers and footers belong to the layout of each group of pages */
const ClientRender = ({ children }: PropsWithChildren) => {
  return (
    <>
      {children}

      <MyModal />
      <MyDrawer />
      <BackToTop />
      <MyToast />
      <LoadingFirstLoad />
    </>
  )
}

export default ClientRender
