'use client'
import React, { Suspense, useLayoutEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

import useUser from '@/hooks/useUser'
import UserAPI from '@/services/API/User'
import { cn } from '@/utils/tailwind'
import useClient from '@/hooks/useClient'
const ClientAuth = ({ children }: { children: React.ReactNode }) => {
  const { user, setUser } = useUser()
  const isClient = useClient()
  const router = useRouter()

  const [isLoginLoading, setIsLoginLoading] = useState(false)

  useLayoutEffect(() => {
    if (isClient) {
      const getData = async () => {
        try {
          setIsLoginLoading(true)
          const res = await UserAPI.getInfoMe()

          if (res?.data) {
            setUser(res.data)
          }
          setIsLoginLoading(false)
        } catch (error) {
          setIsLoginLoading(false)
        }
      }

      getData()
    }
  }, [isClient, setUser])

  return (
    <Suspense>
      {user ? (
        children
      ) : (
        <div className='flex flex-col items-center justify-center h-screen'>
          {isLoginLoading ? (
            <span className='loading loading-ring loading-xl text-amber-300' />
          ) : (
            <button className={cn('btn btn-primary', cn(isLoginLoading && 'bg-transparent'))} onClick={() => router.push('/login')} type='button'>
              {'Login'}
            </button>
          )}
        </div>
      )}
    </Suspense>
  )
}

export default ClientAuth
