'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, Loader2, AlertTriangle } from 'lucide-react';
import { deleteJersey, type Jersey } from '@/lib/actions/jerseys';

type Props = {
  jersey: Jersey;
  onClose: () => void;
  onSuccess: () => void;
};

export default function DeleteConfirmModal({ jersey, onClose, onSuccess }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    setLoading(true);
    try {
      await deleteJersey(jersey.id);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-white/5 backdrop-blur-2xl shadow-2xl overflow-hidden"
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          {/* Red glow top */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-red-600 to-red-400 rounded-b-full" />

          <div className="p-6 text-center">
            {/* Icon */}
            <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-red-500/20 border border-red-500/30 flex items-center justify-center">
              <AlertTriangle size={32} className="text-red-400" />
            </div>

            <h2 className="text-xl font-bold text-white mb-2">Delete Jersey?</h2>
            <p className="text-white/60 text-sm mb-1">
              You&apos;re about to permanently delete:
            </p>
            <p className="text-white font-semibold mb-1">{jersey.name}</p>
            <p className="text-white/40 text-xs mb-6">{jersey.team}</p>

            {error && (
              <div className="mb-4 rounded-xl bg-red-500/20 border border-red-500/30 p-3 text-red-300 text-sm">
                {error}
              </div>
            )}

            <p className="text-red-400/80 text-xs mb-6">
              ⚠️ This action cannot be undone. The jersey and its image will be permanently removed.
            </p>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 rounded-xl border border-white/10 text-white/60 hover:bg-white/10 hover:text-white transition-all font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={loading}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-400 text-white font-semibold flex items-center justify-center gap-2 hover:from-red-500 hover:to-red-300 transition-all shadow-lg shadow-red-500/30 disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Trash2 size={18} />
                )}
                {loading ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}