'use client'

import { useState, useMemo, useCallback } from 'react'
import JerseyCard from '@/components/JerseyCard'
import SearchFilter, { FilterState, DEFAULT_FILTERS } from '@/components/shop/SearchFilter'
import { ShoppingBag } from 'lucide-react'

type Jersey = {
  id: string
  name: string
  team: string
  price: number
  size: string
  image_url: string
  sport: string
  condition: string
  status: string
  created_at: string
}

type ShopGridProps = {
  initialJerseys: Jersey[]
}

export default function ShopGrid({ initialJerseys }: ShopGridProps) {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)

  const handleFilterChange = useCallback((newFilters: FilterState) => {
    setFilters(newFilters)
  }, [])

  const filteredJerseys = useMemo(() => {
    let results = [...initialJerseys]

    if (filters.query.trim()) {
      const q = filters.query.toLowerCase()
      results = results.filter(
        j =>
          j.name?.toLowerCase().includes(q) ||
          j.team?.toLowerCase().includes(q) ||
          j.sport?.toLowerCase().includes(q)
      )
    }

    if (filters.sport) results = results.filter(j => j.sport === filters.sport)
    if (filters.size) results = results.filter(j => j.size === filters.size)
    if (filters.condition) results = results.filter(j => j.condition === filters.condition)

    switch (filters.sortBy) {
      case 'newest':
        results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        break
      case 'oldest':
        results.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
        break
      case 'price_asc':
        results.sort((a, b) => a.price - b.price)
        break
      case 'price_desc':
        results.sort((a, b) => b.price - a.price)
        break
      case 'name_asc':
        results.sort((a, b) => a.name.localeCompare(b.name))
        break
    }

    return results
  }, [initialJerseys, filters])

  const isFiltering =
    filters.query || filters.sport || filters.size || filters.condition || filters.sortBy !== 'newest'

  return (
    <main className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Page Header + centered search island */}
        <div className="flex flex-col items-center text-center mb-12 gap-6">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">ICONIC FIT</h1>
            <p className="text-white/35 mt-1 text-sm">Vintage sports jerseys</p>
          </div>

          <SearchFilter
            onFilterChange={handleFilterChange}
            totalResults={filteredJerseys.length}
            totalStock={initialJerseys.length}
          />
        </div>

        {/* Jersey Grid */}
        {filteredJerseys.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredJerseys.map(jersey => (
              <JerseyCard key={jersey.id} jersey={jersey} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
              <ShoppingBag size={24} className="text-white/20" />
            </div>
            <p className="text-white/50 text-base font-medium">
              {isFiltering ? 'No jerseys match your filters' : 'No jerseys available right now'}
            </p>
            {isFiltering && (
              <p className="text-white/25 text-sm mt-1">Try adjusting your search or clearing filters</p>
            )}
          </div>
        )}
      </div>
    </main>
  )
}