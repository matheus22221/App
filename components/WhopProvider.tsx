'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { WhopSDK } from '@whop-apps/sdk'

interface WhopContextType {
  sdk: WhopSDK | null
  user: any | null
  isLoading: boolean
  isAuthenticated: boolean
  login: () => void
  logout: () => void
}

const WhopContext = createContext<WhopContextType | undefined>(undefined)

export function WhopProvider({ children }: { children: React.ReactNode }) {
  const [sdk, setSdk] = useState<WhopSDK | null>(null)
  const [user, setUser] = useState<any | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const initializeWhop = async () => {
      try {
        const whopSDK = new WhopSDK({
          appId: process.env.NEXT_PUBLIC_WHOP_APP_ID || '',
          appSecret: process.env.NEXT_PUBLIC_WHOP_APP_SECRET || '',
        })

        setSdk(whopSDK)

        // Check if user is already authenticated
        const currentUser = await whopSDK.getCurrentUser()
        if (currentUser) {
          setUser(currentUser)
        }
      } catch (error) {
        console.error('Failed to initialize Whop SDK:', error)
      } finally {
        setIsLoading(false)
      }
    }

    initializeWhop()
  }, [])

  const login = async () => {
    if (!sdk) return

    try {
      const authUrl = sdk.getAuthUrl({
        redirectUri: `${window.location.origin}/auth/callback`,
        scopes: ['read:user', 'read:company'],
      })

      window.location.href = authUrl
    } catch (error) {
      console.error('Login failed:', error)
    }
  }

  const logout = async () => {
    if (!sdk) return

    try {
      await sdk.logout()
      setUser(null)
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  const value = {
    sdk,
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
  }

  return (
    <WhopContext.Provider value={value}>
      {children}
    </WhopContext.Provider>
  )
}

export function useWhop() {
  const context = useContext(WhopContext)
  if (context === undefined) {
    throw new Error('useWhop must be used within a WhopProvider')
  }
  return context
}
