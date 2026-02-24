'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'

export type FilterState = {
  query: string
  sport: string
  size: string
  condition: string
  sortBy: string
}

type SearchFilterProps = {
  onFilterChange: (filters: FilterState) => void
  totalResults: number
  totalStock: number
}

const SPORTS = ['Football', 'Basketball', 'Baseball', 'Hockey', 'Soccer']
const SIZES = ['S', 'M', 'L', 'XL', 'XXL']
const CONDITIONS = ['Excellent', 'Good', 'Fair']
const SORT_OPTIONS = [
  { label: 'Newest First', value: 'newest' },
  { label: 'Oldest First', value: 'oldest' },
  { label: 'Price: Low → High', value: 'price_asc' },
  { label: 'Price: High → Low', value: 'price_desc' },
  { label: 'Name A–Z', value: 'name_asc' },
]

export const DEFAULT_FILTERS: FilterState = {
  query: '',
  sport: '',
  size: '',
  condition: '',
  sortBy: 'newest',
}

export default function SearchFilter({ onFilterChange, totalResults, totalStock }: SearchFilterProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [sport, setSport] = useState('')
  const [size, setSize] = useState('')
  const [condition, setCondition] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const mountedRef = useRef(false)

  const buildFilters = useCallback(
    (query: string, sp: string, sz: string, cond: string, sort: string): FilterState => ({
      query, sport: sp, size: sz, condition: cond, sortBy: sort,
    }),
    []
  )

  // Skip all effects on first mount — only fire when values change after mount
  useEffect(() => {
    mountedRef.current = true
  }, [])

  // Debounced text search
  useEffect(() => {
    if (!mountedRef.current) return
    const timer = setTimeout(() => {
      onFilterChange(buildFilters(inputValue, sport, size, condition, sortBy))
    }, 300)
    return () => clearTimeout(timer)
  }, [inputValue]) // eslint-disable-line react-hooks/exhaustive-deps

  // Instant update for chip toggles
  useEffect(() => {
    if (!mountedRef.current) return
    onFilterChange(buildFilters(inputValue, sport, size, condition, sortBy))
  }, [sport, size, condition, sortBy]) // eslint-disable-line react-hooks/exhaustive-deps

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Focus input when opened
  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 150)
  }, [isOpen])

  const clearAll = () => {
    setInputValue('')
    setSport('')
    setSize('')
    setCondition('')
    setSortBy('newest')
    onFilterChange(DEFAULT_FILTERS)
  }

  const activeFilterCount = [sport, size, condition, sortBy !== 'newest' ? sortBy : ''].filter(Boolean).length
  const isFiltering = activeFilterCount > 0 || inputValue.trim().length > 0

  return (
    <div className="flex flex-col items-center w-full" ref={containerRef}>
      <div
        className={`
          relative transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]
          ${isOpen ? 'w-full max-w-xl' : 'w-64'}
        `}
      >
        {/* Collapsed pill */}
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="
              w-full flex items-center gap-3 px-5 py-3 rounded-full
              bg-white/8 border border-white/15
              backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.4)]
              text-white/50 hover:text-white/80
              transition-all duration-300 hover:border-white/25 hover:bg-white/12
              group
            "
          >
            <Search size={15} className="text-blue-400/70 group-hover:text-blue-400 transition-colors shrink-0" />
            <span className="text-sm flex-1 text-left truncate">
              {isFiltering ? (
                <span className="text-white/70">
                  {totalResults} result{totalResults !== 1 ? 's' : ''}
                  {activeFilterCount > 0 && (
                    <span className="ml-1.5 text-blue-400 text-xs">
                      · {activeFilterCount} filter{activeFilterCount !== 1 ? 's' : ''}
                    </span>
                  )}
                </span>
              ) : (
                'Search jerseys...'
              )}
            </span>
            <SlidersHorizontal size={13} className="opacity-40 group-hover:opacity-70 transition-opacity shrink-0" />
          </button>
        )}

        {/* Expanded island */}
        {isOpen && (
          <div
            className="
              w-full rounded-2xl overflow-hidden
              bg-gray-900/95 border border-white/12
              backdrop-blur-xl shadow-[0_24px_64px_rgba(0,0,0,0.6)]
            "
            style={{ animation: 'islandExpand 0.3s cubic-bezier(0.34,1.56,0.64,1)' }}
          >
            {/* Search input row */}
            <div className="flex items-center gap-2 px-4 pt-4 pb-3">
              <Search size={15} className="text-blue-400/80 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                placeholder="Search jerseys, teams, sports..."
                className="
                  flex-1 bg-transparent text-sm text-white placeholder-white/25
                  focus:outline-none
                "
              />
              <div className="flex items-center gap-1">
                {isFiltering && (
                  <button
                    onClick={clearAll}
                    className="text-xs text-white/35 hover:text-white/60 transition-colors px-2 py-1 rounded-full hover:bg-white/8"
                  >
                    Clear
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white/30 hover:text-white/60 transition-colors p-1.5 rounded-full hover:bg-white/8"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <div className="h-px bg-white/8 mx-4" />

            {/* Filter chip rows */}
            <div className="px-4 py-3 space-y-3">
              <FilterRow label="Sport">
                {SPORTS.map(s => (
                  <Chip key={s} label={s} active={sport === s} onClick={() => setSport(p => p === s ? '' : s)} />
                ))}
              </FilterRow>

              <FilterRow label="Size">
                {SIZES.map(s => (
                  <Chip key={s} label={s} active={size === s} onClick={() => setSize(p => p === s ? '' : s)} />
                ))}
              </FilterRow>

              <FilterRow label="Condition">
                {CONDITIONS.map(c => (
                  <Chip key={c} label={c} active={condition === c} onClick={() => setCondition(p => p === c ? '' : c)} />
                ))}
              </FilterRow>

              <FilterRow label="Sort">
                {SORT_OPTIONS.map(opt => (
                  <Chip key={opt.value} label={opt.label} active={sortBy === opt.value} onClick={() => setSortBy(opt.value)} />
                ))}
              </FilterRow>
            </div>

            {/* Footer */}
            <div className="px-4 py-3 border-t border-white/8 flex items-center justify-between">
              <span className="text-xs text-white/30">
                {totalResults} of {totalStock} jersey{totalStock !== 1 ? 's' : ''}
              </span>
              <button
                onClick={() => setIsOpen(false)}
                className="text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes islandExpand {
          from { opacity: 0; transform: scale(0.96) translateY(-6px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  )
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-xs text-white/30 w-16 pt-1.5 shrink-0 uppercase tracking-wider font-medium">
        {label}
      </span>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  )
}

function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`
        px-3 py-1 rounded-full text-xs font-medium transition-all duration-200
        ${active
          ? 'bg-blue-500/25 border border-blue-400/50 text-blue-300'
          : 'bg-white/6 border border-white/10 text-white/45 hover:text-white/70 hover:border-white/20 hover:bg-white/10'
        }
      `}
    >
      {label}
    </button>
  )
}