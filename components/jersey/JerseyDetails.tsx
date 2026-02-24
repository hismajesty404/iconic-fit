'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, MessageCircle, Package, Award, Calendar, ChevronLeft, ChevronRight, Ruler } from 'lucide-react';

interface Jersey {
  id: string;
  name: string;
  team: string;
  price: number;
  size: string;
  image_url: string;
  images?: string[];
  sport?: string;
  condition?: string;
  status?: string;
  created_at?: string;
}

interface JerseyDetailsProps {
  jersey: Jersey;
  whatsappUrl: string;
}

export default function JerseyDetails({ jersey, whatsappUrl }: JerseyDetailsProps) {
  // Build the gallery: prefer images[] array, fall back to image_url
  const gallery: string[] = (jersey.images && jersey.images.length > 0)
    ? jersey.images
    : [jersey.image_url].filter(Boolean)

  const [activeIndex, setActiveIndex] = useState(0)

  const prev = () => setActiveIndex((i) => (i - 1 + gallery.length) % gallery.length)
  const next = () => setActiveIndex((i) => (i + 1) % gallery.length)

  const formattedDate = jersey.created_at
    ? new Date(jersey.created_at).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric',
      })
    : null

  const jerseyName = jersey.name || 'Unnamed Jersey'
  const jerseyTeam = jersey.team || 'Unknown Team'
  const jerseyPrice = jersey.price || 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="flex flex-col gap-8"
    >
      {/* ── IMAGE GALLERY ── */}
      {gallery.length > 0 && (
        <div className="space-y-3">
          {/* Main image */}
          <div className="relative w-full aspect-square rounded-[2rem] overflow-hidden bg-white/5 border border-white/10">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeIndex}
                src={gallery[activeIndex]}
                alt={`${jerseyName} — photo ${activeIndex + 1}`}
                className="w-full h-full object-contain p-4"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25 }}
              />
            </AnimatePresence>

            {/* Prev / Next arrows — only if multiple images */}
            {gallery.length > 1 && (
              <>
                <button
                  onClick={prev}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 backdrop-blur border border-white/10 flex items-center justify-center text-white hover:bg-black/70 transition-all"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={next}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 backdrop-blur border border-white/10 flex items-center justify-center text-white hover:bg-black/70 transition-all"
                >
                  <ChevronRight size={18} />
                </button>

                {/* Dot indicators */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {gallery.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveIndex(i)}
                      className={`w-2 h-2 rounded-full transition-all ${
                        i === activeIndex ? 'bg-blue-400 w-4' : 'bg-white/30'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Thumbnail strip — only if 2+ images */}
          {gallery.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {gallery.map((url, i) => (
                <button
                  key={i}
                  onClick={() => setActiveIndex(i)}
                  className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                    i === activeIndex
                      ? 'border-blue-500 opacity-100'
                      : 'border-white/10 opacity-50 hover:opacity-80'
                  }`}
                >
                  <img src={url} alt={`Thumb ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── HEADER ── */}
      <div className="space-y-4">
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight"
        >
          {jerseyName}
        </motion.h1>
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="text-2xl md:text-3xl font-bold text-zinc-400"
        >
          {jerseyTeam}
        </motion.h2>
      </div>

      {/* ── PRICE ── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="p-8 rounded-[2rem] bg-gradient-to-br from-blue-600 to-blue-400 shadow-2xl shadow-blue-500/20 border border-blue-400/30"
      >
        <div className="flex items-baseline gap-2">
          <span className="text-white/80 text-lg font-bold">GHS</span>
          <span className="text-5xl md:text-6xl font-black text-white">{jerseyPrice}</span>
        </div>
      </motion.div>

      {/* ── DETAILS ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="p-8 rounded-[2rem] bg-white/5 border border-white/10 backdrop-blur-2xl space-y-6"
      >
        <h3 className="text-xl font-black text-white uppercase tracking-tight">Product Details</h3>
        <div className="space-y-4">
          {jersey.sport && (
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-400/30 flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wide">Sport</p>
                <p className="text-lg font-bold text-white">{jersey.sport}</p>
              </div>
            </div>
          )}

          {/* ✅ ADDED: Size row */}
          {jersey.size && (
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-yellow-600/20 border border-yellow-400/30 flex items-center justify-center">
                <Ruler className="w-6 h-6 text-yellow-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wide">Size</p>
                <p className="text-lg font-bold text-white">{jersey.size}</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-600/20 border border-green-400/30 flex items-center justify-center">
              <Award className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-wide">Condition</p>
              <p className="text-lg font-bold text-white">{jersey.condition || 'Excellent'}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-600/20 border border-purple-400/30 flex items-center justify-center">
              <Package className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-wide">Status</p>
              <p className="text-lg font-bold text-white capitalize">{jersey.status || 'Available'}</p>
            </div>
          </div>
          {formattedDate && (
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-zinc-600/20 border border-zinc-400/30 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-zinc-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wide">Added</p>
                <p className="text-lg font-bold text-white">{formattedDate}</p>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* ── WHATSAPP ── */}
      <motion.a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.7 }}
        whileHover={{ scale: 1.02, y: -4 }}
        whileTap={{ scale: 0.98 }}
        className="flex items-center justify-center gap-3 px-8 py-6 rounded-[2rem] bg-gradient-to-r from-green-600 to-green-400 text-white font-black text-lg shadow-2xl shadow-green-500/20 border border-green-400/30 hover:shadow-green-500/40 transition-all duration-300 group"
      >
        <MessageCircle className="w-6 h-6 group-hover:rotate-12 transition-transform" />
        Buy via WhatsApp
      </motion.a>

      {/* Info Note */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="p-6 rounded-2xl bg-blue-600/10 border border-blue-400/20 backdrop-blur-xl"
      >
        <p className="text-sm text-zinc-400 leading-relaxed">
          <span className="font-bold text-blue-400">💬 Quick Purchase:</span> Click the WhatsApp button
          to send us a pre-filled message. We'll respond quickly to complete your order!
        </p>
      </motion.div>
    </motion.div>
  )
}