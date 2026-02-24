import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import JerseyDetails from '@/components/jersey/JerseyDetails';

interface PageProps {
  params: Promise<{ id: string }>; // ✅ Next.js 15: params is a Promise
}

export default async function JerseyPage({ params }: PageProps) {
  const { id } = await params; // ✅ must be awaited

  const supabase = await createClient();

  const { data: jersey, error } = await supabase
    .from('jerseys')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !jersey) {
    notFound();
  }

  const whatsappMessage = encodeURIComponent(
    `Hi! I'm interested in ${jersey.name || 'this jersey'} - ${jersey.team || 'Unknown team'} (Size: ${jersey.size}) for GHS ${jersey.price}`
  );
  const whatsappUrl = `https://wa.me/233597705146?text=${whatsappMessage}`;

  return (
    <div className="min-h-screen bg-[#0a0a0c] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm mb-8">
          <Link href="/" className="text-zinc-400 hover:text-white transition-colors">
            Home
          </Link>
          <span className="text-zinc-600">/</span>
          <Link href="/" className="text-zinc-400 hover:text-white transition-colors">
            Shop
          </Link>
          <span className="text-zinc-600">/</span>
          <span className="text-white font-semibold">{jersey.name || 'Jersey'}</span>
        </nav>

        {/* Back Button */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white/5 border border-white/10 
                     text-white hover:bg-white/10 transition-all duration-300 mb-8 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Shop
        </Link>

        {/* ✅ FIXED: Single centered column — no more duplicate left image */}
        <div className="max-w-2xl mx-auto">
          <JerseyDetails jersey={jersey} whatsappUrl={whatsappUrl} />
        </div>
      </div>
    </div>
  );
}