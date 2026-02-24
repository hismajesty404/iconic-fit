import { createClient } from '@/lib/supabase/server'
import JerseyCard from '@/components/JerseyCard'
import ShopGrid from '@/components/shop/ShopGrid'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const supabase = await createClient()

  const { data: jerseys, error } = await supabase
    .from('jerseys')
    .select('*')
    .eq('status', 'available')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching jerseys:', error)
  }

  return <ShopGrid initialJerseys={jerseys ?? []} />
}