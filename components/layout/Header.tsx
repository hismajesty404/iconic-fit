'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Home, Shield } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function Header() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/admin', label: 'Admin', icon: Shield },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="sticky top-0 z-50 w-full"
    >
      {/* Glass Background */}
      <div className="relative border-b border-white/10 bg-black/40 backdrop-blur-2xl">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-600/5 to-transparent" />
        
        {/* Content Container */}
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            
            {/* Logo Section */}
            <Link href="/" className="group flex items-center gap-3">
              <motion.div
                whileHover={{ scale: 1.05, rotate: 5 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                className="relative h-14 w-14 overflow-hidden rounded-full border-2 border-blue-500/30 bg-white p-1.5 shadow-lg shadow-blue-500/20"
              >
                <Image
                  src="/logo.png"
                  alt="ICONIC FIT Logo"
                  width={56}
                  height={56}
                  className="h-full w-full object-contain"
                  priority
                />
              </motion.div>
              
              <div className="hidden sm:block">
                <h1 className="font-black text-xl tracking-tighter text-white">
                  ICONIC FIT
                </h1>
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
                  Vintage Sportswear
                </p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.href);
                
                return (
                  <Link key={link.href} href={link.href}>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`
                        flex items-center gap-2 rounded-2xl px-6 py-2.5 font-bold transition-all duration-300
                        ${active 
                          ? 'bg-gradient-to-r from-blue-600 to-blue-400 text-white shadow-lg shadow-blue-500/50' 
                          : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                        }
                      `}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="text-sm">{link.label}</span>
                    </motion.div>
                  </Link>
                );
              })}
            </nav>

            {/* Mobile Navigation (Simple for now - will enhance later) */}
            <div className="flex md:hidden gap-2">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.href);
                
                return (
                  <Link key={link.href} href={link.href}>
                    <motion.div
                      whileTap={{ scale: 0.9 }}
                      className={`
                        rounded-xl p-2.5 transition-all duration-300
                        ${active 
                          ? 'bg-gradient-to-r from-blue-600 to-blue-400 text-white shadow-lg shadow-blue-500/50' 
                          : 'bg-white/5 text-zinc-400 hover:text-white'
                        }
                      `}
                    >
                      <Icon className="h-5 w-5" />
                    </motion.div>
                  </Link>
                );
              })}
            </div>

          </div>
        </div>
      </div>

      {/* Bottom Glow Effect */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
    </motion.header>
  );
}