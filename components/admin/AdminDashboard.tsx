'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  ShoppingBag,
  TrendingUp,
  Tag,
  Activity,
  Plus,
  Loader2,
  RefreshCw,
  LogOut,
} from 'lucide-react'
import {
  getAllJerseys,
  getJerseyStats,
  type Jersey,
  type JerseyStats,
} from '@/lib/actions/jerseys'
import JerseyTable from '@/components/admin/JerseyTable'
import { signOut } from '@/app/admin/login/actions'

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType
  label: string
  value: string | number
  color: string
}) {
  return (
    <motion.div
      className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-5"
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
        <Icon size={20} className="text-white" />
      </div>
      <p className="text-white/50 text-sm">{label}</p>
      <p className="text-white text-2xl font-bold mt-0.5">{value}</p>
    </motion.div>
  )
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [jerseys, setJerseys] = useState<Jersey[]>([])
  const [stats, setStats] = useState<JerseyStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const loadData = useCallback(async () => {
    try {
      const [j, s] = await Promise.all([getAllJerseys(), getJerseyStats()])
      setJerseys(j)
      setStats(s)
    } catch (err) {
      console.error('Failed to load data:', err)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleRefresh = () => {
    setRefreshing(true)
    loadData()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a1a]">
        <div className="text-center">
          <Loader2 size={40} className="animate-spin text-blue-400 mx-auto mb-4" />
          <p className="text-white/40">Loading admin panel...</p>
        </div>
      </div>
    )
  }

  const avgPriceDisplay = stats ? 'GHS ' + stats.avgPrice.toLocaleString() : 'GHS 0'

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white">

      {/* Background glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-600/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 py-8 space-y-8">

        {/* Header */}
        <motion.div
          className="flex items-center justify-between"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
            <p className="text-white/40 mt-1">ICONIC FIT — Manage your jerseys</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2.5 rounded-xl border border-white/10 text-white/60 hover:bg-white/10 hover:text-white transition-all"
              title="Refresh"
            >
              <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
            </button>
            <form action={signOut}>
              <button
                type="submit"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-white/60 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-300 transition-all text-sm"
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </form>
          </div>
        </motion.div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              icon={ShoppingBag}
              label="Total Jerseys"
              value={stats.total}
              color="bg-gradient-to-br from-blue-600 to-blue-500"
            />
            <StatCard
              icon={Activity}
              label="Available"
              value={stats.available}
              color="bg-gradient-to-br from-green-600 to-green-500"
            />
            <StatCard
              icon={Tag}
              label="Sold"
              value={stats.sold}
              color="bg-gradient-to-br from-red-600 to-red-500"
            />
            <StatCard
              icon={TrendingUp}
              label="Avg Price"
              value={avgPriceDisplay}
              color="bg-gradient-to-br from-purple-600 to-purple-500"
            />
          </div>
        )}

        {/* Sport Breakdown */}
        {stats && Object.keys(stats.bySport).length > 0 && (
          <motion.div
            className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-5"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-4">
              By Sport
            </h2>
            <div className="flex flex-wrap gap-3">
              {Object.entries(stats.bySport).map(([sport, count]) => (
                <div
                  key={sport}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 border border-white/10"
                >
                  <span className="text-white font-medium text-sm">{sport}</span>
                  <span className="w-6 h-6 rounded-full bg-blue-500/30 text-blue-300 text-xs flex items-center justify-center font-bold">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Add Jersey Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <a
            href="/admin/add"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-400 text-white font-semibold hover:from-blue-500 hover:to-blue-300 transition-all shadow-lg shadow-blue-500/20 text-sm"
          >
            <Plus size={18} />
            Add New Jersey
          </a>
        </motion.div>

        {/* Jersey Table */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white">
              All Jerseys{' '}
              <span className="text-white/40 font-normal text-base">
                ({jerseys.length})
              </span>
            </h2>
          </div>
          <JerseyTable jerseys={jerseys} onRefresh={loadData} />
        </motion.div>

      </div>
    </div>
  )
}