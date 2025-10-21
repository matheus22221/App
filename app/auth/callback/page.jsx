'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { LoadingSpinner } from '@/components/LoadingSpinner'

export default function AuthCallback() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const code = searchParams.get('code')
        const error = searchParams.get('error')

        if (error) {
          console.error('Auth error:', error)
          setStatus('error')
          return
        }

        if (code) {
          // In a real app, you would exchange the code for tokens here
          // For now, we'll just redirect to the main page
          setStatus('success')
          setTimeout(() => {
            router.push('/')
          }, 2000)
        } else {
          setStatus('error')
        }
      } catch (error) {
        console.error('Callback error:', error)
        setStatus('error')
      }
    }

    handleCallback()
  }, [searchParams, router])

  if (status === 'loading') {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner />
          <p className="mt-4 text-gray-600">Completing authentication...</p>
        </div>
      </main>
    )
  }

  if (status === 'error') {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            Authentication Failed
          </h1>
          <p className="text-gray-600 mb-8">
            There was an error during the authentication process.
          </p>
          <button
            onClick={() => router.push('/')}
            className="bg-whop-primary hover:bg-whop-primary/90 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200"
          >
            Try Again
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-green-500 text-6xl mb-4">✅</div>
        <h1 className="text-2xl font-bold text-gray-800 mb-4">
          Authentication Successful!
        </h1>
        <p className="text-gray-600">
          Redirecting you to the app...
        </p>
      </div>
    </main>
  )
}
