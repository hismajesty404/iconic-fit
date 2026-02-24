'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Eye, ImageOff } from 'lucide-react';

interface Jersey {
  id: string;
  name: string;
  team: string;
  price: number;
  size: string;
  image_url: string;
  sport?: string;
  condition?: string;
  status?: string;
}

interface JerseyCardProps {
  jersey: Jersey;
}

export default function JerseyCard({ jersey }: JerseyCardProps) {
  const { id, name, team, price, size, image_url, sport, condition = 'Excellent' } = jersey;

  const hasValidImage = image_url && image_url.trim() !== '';
  const hasValidName = name && name.trim() !== '';
  const hasValidTeam = team && team.trim() !== '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.3 }}
      className="group relative"
    >
      <Link href={`/jerseys/${id}`}>
        <div className="relative rounded-[2rem] overflow-hidden bg-white/5 border border-white/10 backdrop-blur-2xl 
                        hover:border-blue-500/50 transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-blue-500/20">
          {/* Image Section */}
          <div className="relative aspect-square overflow-hidden bg-zinc-900">
            {hasValidImage ? (
              <Image
                src={image_url}
                alt={hasValidName ? name : 'Jersey image'}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-900">
                <ImageOff className="w-16 h-16 text-zinc-600" />
              </div>
            )}

            {/* Condition Badge */}
            <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-xl 
                            border border-white/20 text-white text-xs font-bold">
              {condition || 'Excellent'}
            </div>

            {/* Size Badge */}
            <div className="absolute top-4 left-4 w-12 h-12 rounded-full bg-blue-600 backdrop-blur-xl 
                            border-2 border-blue-400 flex items-center justify-center">
              <span className="text-white font-black text-sm">{size || 'N/A'}</span>
            </div>

            {/* Sport Tag */}
            {sport && (
              <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-xl 
                              border border-white/20 text-white text-xs font-bold">
                {sport}
              </div>
            )}
          </div>

          {/* Info Section */}
          <div className="p-6 space-y-4">
            <div>
              <h3 className="text-xl font-black text-white tracking-tight line-clamp-1 group-hover:text-blue-400 transition-colors">
                {hasValidName ? name : 'Unnamed Jersey'}
              </h3>
              <p className="text-sm font-semibold text-zinc-400 line-clamp-1">
                {hasValidTeam ? team : 'No team specified'}
              </p>
            </div>

            {/* ✅ FIXED: stack vertically on mobile, row on sm+ */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-wide">Price</p>
                <p className="text-2xl font-black text-white">
                  GHS {price || 0}
                </p>
              </div>

              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2.5 sm:px-6 sm:py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-400 
                           text-white font-bold shadow-lg shadow-blue-500/30 
                           hover:shadow-blue-500/50 transition-all duration-300 flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4" />
                <span>View</span>
              </motion.div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}