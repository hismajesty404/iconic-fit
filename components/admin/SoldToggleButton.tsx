'use client'

import { useState } from 'react'
import { updateJerseyStatus } from '@/lib/actions/jerseys'
import { ShoppingBag, RotateCcw, Loader2 } from 'lucide-react'

type SoldToggleButtonProps = {
  jerseyId: string
  currentStatus: 'available' | 'sold' | string
}

export default function SoldToggleButton({ jerseyId, currentStatus }: SoldToggleButtonProps) {
  const [status, setStatus] = useState(currentStatus)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const isSold = status === 'sold'

  const handleToggle = async () => {
    setLoading(true)
    setError('')

    const newStatus = isSold ? 'available' : 'sold'
    const result = await updateJerseyStatus(jerseyId, newStatus)

    if (result.success) {
      setStatus(newStatus)
    } else {
      setError(result.error ?? 'Something went wrong')
    }

    setLoading(false)
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        onClick={handleToggle}
        disabled={loading}
        className={`
          flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
          transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
          ${isSold
            ? 'bg-amber-500/15 border border-amber-500/30 text-amber-400 hover:bg-amber-500/25'
            : 'bg-white/5 border border-white/10 text-white/50 hover:bg-red-500/15 hover:border-red-500/30 hover:text-red-400'
          }
        `}
      >
        {loading ? (
          <Loader2 size={12} className="animate-spin" />
        ) : isSold ? (
          <RotateCcw size={12} />
        ) : (
          <ShoppingBag size={12} />
        )}
        {loading ? 'Saving...' : isSold ? 'Mark Available' : 'Mark Sold'}
      </button>
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  )
}