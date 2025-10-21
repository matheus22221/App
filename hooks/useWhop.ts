import { useContext } from 'react'
import { WhopContext } from '@/components/WhopProvider'

export function useWhop() {
  const context = useContext(WhopContext)
  if (context === undefined) {
    throw new Error('useWhop must be used within a WhopProvider')
  }
  return context
}
