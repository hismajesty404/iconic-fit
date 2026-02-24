'use client';

import Link from 'next/link';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center space-y-8">
        {/* 404 Visual */}
        <div className="relative">
          <h1 className="text-9xl font-black text-white/5 select-none">404</h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="p-12 rounded-[3rem] bg-white/5 border border-white/10 backdrop-blur-2xl">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-600 to-blue-400 
                              flex items-center justify-center animate-pulse">
                <span className="text-4xl">🏀</span>
              </div>
            </div>
          </div>
        </div>

        {/* Message */}
        <div className="space-y-4">
          <h2 className="text-4xl font-black text-white tracking-tight">
            Jersey Not Found
          </h2>
          <p className="text-lg text-zinc-400 max-w-md mx-auto">
            Sorry, this jersey doesn't exist in our collection or may have been sold already.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-[2rem] 
                       bg-gradient-to-r from-blue-600 to-blue-400 text-white font-bold text-lg
                       shadow-2xl shadow-blue-500/20 border border-blue-400/30 
                       hover:shadow-blue-500/40 hover:scale-105 transition-all duration-300"
          >
            <Home className="w-5 h-5" />
            Back to Shop
          </Link>
        </div>

        {/* Help Text */}
        <div className="pt-8">
          <p className="text-sm text-zinc-500">
            Browse our full collection of vintage sports jerseys
          </p>
        </div>
      </div>
    </div>
  );
}