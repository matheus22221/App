'use client'

import { useWhop } from '@/hooks/useWhop'

export function LoginButton() {
  const { login } = useWhop()

  return (
    <button
      onClick={login}
      className="bg-whop-primary hover:bg-whop-primary/90 text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
    >
      Sign in with Whop
    </button>
  )
}
