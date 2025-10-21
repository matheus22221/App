'use client'

import { useWhop } from '@/hooks/useWhop'
import { LoginButton } from '@/components/LoginButton'
import { UserProfile } from '@/components/UserProfile'
import { LoadingSpinner } from '@/components/LoadingSpinner'

export default function Home() {
  const { user, isLoading, isAuthenticated } = useWhop()

  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-whop-primary to-whop-secondary">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold text-white mb-8">
            Welcome to Your Whop App
          </h1>
          <p className="text-xl text-white/90 mb-12">
            A powerful Next.js application integrated with Whop authentication
          </p>
          
          {isAuthenticated ? (
            <div className="bg-white rounded-lg shadow-xl p-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                Welcome back!
              </h2>
              <UserProfile user={user} />
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-xl p-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                Get Started
              </h2>
              <p className="text-gray-600 mb-8">
                Sign in with your Whop account to access the app
              </p>
              <LoginButton />
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
