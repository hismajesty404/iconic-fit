'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function TestPage() {
  const [status, setStatus] = useState("Testing connection...")
  const supabase = createClient()

  useEffect(() => {
    async function testDB() {
      // We try to select something from your 'jerseys' table
      const { data, error } = await supabase.from('jerseys').select('*').limit(1)
      
      if (error) {
        setStatus(`❌ Connection Error: ${error.message}`)
      } else {
        setStatus("✅ Database Connected Successfully! ICONIC FIT is live.")
      }
    }
    testDB()
  }, [])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen font-sans">
      <h1 className="text-2xl font-bold mb-4">Supabase Connectivity Test</h1>
      <p className={`p-4 rounded-lg ${status.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-yellow-100'}`}>
        {status}
      </p>
    </div>
  )
}