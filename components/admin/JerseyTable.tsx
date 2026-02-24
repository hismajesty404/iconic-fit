'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { Pencil, Trash2, ShoppingBag } from 'lucide-react';
import EditJerseyModal from './EditJerseyModal';
import DeleteConfirmModal from './DeleteConfirmModal';
import { type Jersey } from '@/lib/actions/jerseys';
import SoldToggleButton from '@/components/admin/SoldToggleButton';


type Props = {
  jerseys: Jersey[];
  onRefresh: () => void;
};

const statusColors: Record<string, string> = {
  available: 'bg-green-500/20 border-green-500/40 text-green-300',
  sold: 'bg-red-500/20 border-red-500/40 text-red-300',
  reserved: 'bg-yellow-500/20 border-yellow-500/40 text-yellow-300',
};

export default function JerseyTable({ jerseys, onRefresh }: Props) {
  const [editJersey, setEditJersey] = useState<Jersey | null>(null);
  const [deleteJersey, setDeleteJersey] = useState<Jersey | null>(null);

  if (jerseys.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-16 text-center">
        <ShoppingBag size={48} className="mx-auto mb-4 text-white/20" />
        <p className="text-white/40 text-lg">No jerseys found</p>
        <p className="text-white/20 text-sm mt-1">Add your first jersey using the form above</p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/10">
              {['Jersey', 'Team', 'Sport', 'Size', 'Condition', 'Price', 'Status', 'Actions'].map((h) => (
                <th key={h} className="px-4 py-4 text-left text-xs font-semibold text-white/40 uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {jerseys.map((jersey, i) => (
              <motion.tr
                key={jersey.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="hover:bg-white/5 transition-colors group"
              >
                {/* Image + Name */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-white/10 flex-shrink-0">
                      {jersey.image_url ? (
                        <Image
                          src={jersey.image_url}
                          alt={jersey.name}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/20">
                          <ShoppingBag size={20} />
                        </div>
                      )}
                    </div>
                    <span className="text-white font-medium text-sm line-clamp-2 max-w-[180px]">
                      {jersey.name}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-white/60 text-sm">{jersey.team}</td>
                <td className="px-4 py-3 text-white/60 text-sm">{jersey.sport}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 rounded-lg bg-white/10 text-white/60 text-xs font-mono">
                    {jersey.size}
                  </span>
                </td>
                <td className="px-4 py-3 text-white/60 text-sm">{jersey.condition}</td>
                <td className="px-4 py-3 text-white font-semibold text-sm">
                  GHS {Number(jersey.price).toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2.5 py-1 rounded-full border text-xs font-medium capitalize ${statusColors[jersey.status] ?? 'bg-white/10 text-white/40 border-white/10'}`}>
                    {jersey.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setEditJersey(jersey)}
                      className="p-2 rounded-lg bg-blue-500/20 border border-blue-500/30 text-blue-300 hover:bg-blue-500/30 transition-all"
                      title="Edit"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => setDeleteJersey(jersey)}
                      className="p-2 rounded-lg bg-red-500/20 border border-red-500/30 text-red-300 hover:bg-red-500/30 transition-all"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {jerseys.map((jersey, i) => (
          <motion.div
            key={jersey.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl overflow-hidden"
          >
            <div className="flex gap-4 p-4">
              <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-white/10 flex-shrink-0">
                {jersey.image_url ? (
                  <Image src={jersey.image_url} alt={jersey.name} fill className="object-cover" sizes="80px" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/20">
                    <ShoppingBag size={28} />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm leading-tight">{jersey.name}</p>
                <p className="text-white/40 text-xs mt-0.5">{jersey.team}</p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-lg bg-white/10 text-white/60 text-xs">{jersey.size}</span>
                  <span className="px-2 py-0.5 rounded-lg bg-white/10 text-white/60 text-xs">{jersey.sport}</span>
                  <span className={`px-2 py-0.5 rounded-full border text-xs capitalize ${statusColors[jersey.status] ?? 'bg-white/10 text-white/40 border-white/10'}`}>
                    {jersey.status}
                  </span>
                </div>
                <p className="text-white font-bold mt-2">GHS {Number(jersey.price).toLocaleString()}</p>
              </div>
            </div>
            <div className="flex border-t border-white/10">
              <button
                onClick={() => setEditJersey(jersey)}
                className="flex-1 py-3 flex items-center justify-center gap-2 text-blue-300 hover:bg-blue-500/10 transition-colors text-sm"
              >
                <Pencil size={14} /> Edit
              </button>
              <div className="w-px bg-white/10" />
              <button
                onClick={() => setDeleteJersey(jersey)}
                className="flex-1 py-3 flex items-center justify-center gap-2 text-red-300 hover:bg-red-500/10 transition-colors text-sm"
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Modals */}
      {editJersey && (
        <EditJerseyModal
          jersey={editJersey}
          onClose={() => setEditJersey(null)}
          onSuccess={onRefresh}
        />
      )}
      {deleteJersey && (
        <DeleteConfirmModal
          jersey={deleteJersey}
          onClose={() => setDeleteJersey(null)}
          onSuccess={onRefresh}
        />
      )}
    </>
  );
}