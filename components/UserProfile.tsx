'use client'

import { useWhop } from '@/hooks/useWhop'

interface UserProfileProps {
  user: any
}

export function UserProfile({ user }: UserProfileProps) {
  const { logout } = useWhop()

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        {user.avatar_url && (
          <img
            src={user.avatar_url}
            alt="User avatar"
            className="w-16 h-16 rounded-full border-2 border-whop-primary"
          />
        )}
        <div className="text-left">
          <h3 className="text-xl font-semibold text-gray-800">
            {user.username || user.email}
          </h3>
          <p className="text-gray-600">
            {user.email}
          </p>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-semibold text-gray-700 mb-2">User Information</h4>
        <div className="space-y-2 text-sm text-gray-600">
          <p><span className="font-medium">ID:</span> {user.id}</p>
          <p><span className="font-medium">Email:</span> {user.email}</p>
          <p><span className="font-medium">Username:</span> {user.username || 'Not set'}</p>
          <p><span className="font-medium">Created:</span> {new Date(user.created_at).toLocaleDateString()}</p>
        </div>
      </div>

      <button
        onClick={logout}
        className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200"
      >
        Sign Out
      </button>
    </div>
  )
}
