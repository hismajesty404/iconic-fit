'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Loader2, Plus, Trash2 } from 'lucide-react';
import { updateJersey, type Jersey } from '@/lib/actions/jerseys';
import { createClient } from '@/lib/supabase/client';

type Props = {
  jersey: Jersey;
  onClose: () => void;
  onSuccess: () => void;
};

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const SPORTS = ['Football', 'Basketball', 'Baseball', 'Soccer', 'Hockey', 'Other'];
const CONDITIONS = ['Excellent', 'Good', 'Fair'];
const STATUSES = ['available', 'sold', 'reserved'];
const MAX_IMAGES = 5;

export default function EditJerseyModal({ jersey, onClose, onSuccess }: Props) {
  const [form, setForm] = useState({
    name: jersey.name ?? '',
    team: jersey.team ?? '',
    price: String(jersey.price ?? ''),
    size: jersey.size ?? 'M',
    sport: jersey.sport ?? 'Football',
    condition: jersey.condition ?? 'Excellent',
    status: jersey.status ?? 'available',
  });

  // Build initial gallery from jersey data
  const buildInitialGallery = (): string[] => {
    if (jersey.images && jersey.images.length > 0) return jersey.images;
    if (jersey.image_url) return [jersey.image_url];
    return [];
  };

  const [existingImages, setExistingImages] = useState<string[]>(buildInitialGallery());
  const [newFiles, setNewFiles] = useState<{ file: File; previewUrl: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const supabase = createClient();

  const totalImages = existingImages.length + newFiles.length;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleAddImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    const canAdd = MAX_IMAGES - totalImages;
    if (canAdd <= 0) {
      setError(`Max ${MAX_IMAGES} images allowed`);
      e.target.value = '';
      return;
    }

    const toAdd = files.slice(0, canAdd).filter((f) => {
      if (!f.type.startsWith('image/')) return false;
      if (f.size > 5 * 1024 * 1024) return false;
      return true;
    });

    setNewFiles((prev) => [
      ...prev,
      ...toAdd.map((f) => ({ file: f, previewUrl: URL.createObjectURL(f) })),
    ]);
    e.target.value = '';
    setError('');
  };

  const removeExisting = (index: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeNew = (index: number) => {
    setNewFiles((prev) => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].previewUrl);
      updated.splice(index, 1);
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name || !form.team || !form.price) {
      setError('Name, team, and price are required.');
      return;
    }
    if (isNaN(Number(form.price)) || Number(form.price) <= 0) {
      setError('Price must be a positive number.');
      return;
    }
    if (existingImages.length + newFiles.length === 0) {
      setError('At least one image is required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Upload new files
      const uploadedUrls: string[] = [];

      for (const { file } of newFiles) {
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}-${file.name}`;
        const { error: storageError } = await supabase.storage
          .from('jersey-photos')
          .upload(fileName, file);
        if (storageError) throw storageError;

        const { data: { publicUrl } } = supabase.storage
          .from('jersey-photos')
          .getPublicUrl(fileName);

        uploadedUrls.push(publicUrl);
      }

      // Final gallery = kept existing + newly uploaded
      const finalImages = [...existingImages, ...uploadedUrls];
      const primaryUrl = finalImages[0];

      await updateJersey(jersey.id, {
        ...form,
        price: Number(form.price),
        image_url: primaryUrl,
        images: finalImages,
      });

      onSuccess();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Update failed.');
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
        <motion.div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

        {/* Modal */}
        <motion.div
          className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-white/5 backdrop-blur-2xl shadow-2xl overflow-hidden"
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/10">
            <h2 className="text-xl font-bold text-white">Edit Jersey</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-all"
            >
              <X size={20} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
            {error && (
              <div className="rounded-xl bg-red-500/20 border border-red-500/30 p-3 text-red-300 text-sm">
                {error}
              </div>
            )}

            {/* Name */}
            <div>
              <label className="block text-sm text-white/60 mb-1">Jersey Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full rounded-xl bg-white/10 border border-white/10 px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-blue-500/60 transition-colors"
              />
            </div>

            {/* Team */}
            <div>
              <label className="block text-sm text-white/60 mb-1">Team *</label>
              <input
                name="team"
                value={form.team}
                onChange={handleChange}
                className="w-full rounded-xl bg-white/10 border border-white/10 px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-blue-500/60 transition-colors"
              />
            </div>

            {/* Price + Size */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-white/60 mb-1">Price (GHS) *</label>
                <input
                  name="price"
                  type="number"
                  value={form.price}
                  onChange={handleChange}
                  min="1"
                  className="w-full rounded-xl bg-white/10 border border-white/10 px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-blue-500/60 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">Size</label>
                <select
                  name="size"
                  value={form.size}
                  onChange={handleChange}
                  className="w-full rounded-xl bg-[#1a1a2e] border border-white/10 px-4 py-2.5 text-white focus:outline-none focus:border-blue-500/60 transition-colors"
                >
                  {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            {/* Sport + Condition */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-white/60 mb-1">Sport</label>
                <select
                  name="sport"
                  value={form.sport}
                  onChange={handleChange}
                  className="w-full rounded-xl bg-[#1a1a2e] border border-white/10 px-4 py-2.5 text-white focus:outline-none focus:border-blue-500/60 transition-colors"
                >
                  {SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">Condition</label>
                <select
                  name="condition"
                  value={form.condition}
                  onChange={handleChange}
                  className="w-full rounded-xl bg-[#1a1a2e] border border-white/10 px-4 py-2.5 text-white focus:outline-none focus:border-blue-500/60 transition-colors"
                >
                  {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm text-white/60 mb-1">Status</label>
              <div className="flex gap-3">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, status: s }))}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all ${
                      form.status === s
                        ? s === 'available'
                          ? 'bg-green-500/30 border border-green-500/60 text-green-300'
                          : s === 'sold'
                          ? 'bg-red-500/30 border border-red-500/60 text-red-300'
                          : 'bg-yellow-500/30 border border-yellow-500/60 text-yellow-300'
                        : 'bg-white/5 border border-white/10 text-white/40 hover:bg-white/10'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* ── IMAGE MANAGEMENT ── */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-sm text-white/60">Images</label>
                <span className="text-xs text-zinc-500">{totalImages}/{MAX_IMAGES}</span>
              </div>

              {/* Existing images */}
              {(existingImages.length > 0 || newFiles.length > 0) && (
                <div className="grid grid-cols-5 gap-2">
                  {existingImages.map((url, i) => (
                    <div key={url} className="relative group aspect-square rounded-xl overflow-hidden border border-white/10">
                      <img src={url} alt={`Image ${i + 1}`} className="w-full h-full object-cover" />
                      {i === 0 && (
                        <div className="absolute bottom-0 left-0 right-0 bg-blue-600/80 text-white text-[9px] font-bold text-center py-0.5 uppercase">
                          Main
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeExisting(i)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}

                  {newFiles.map((f, i) => (
                    <div key={f.previewUrl} className="relative group aspect-square rounded-xl overflow-hidden border border-blue-500/40">
                      <img src={f.previewUrl} alt={`New ${i + 1}`} className="w-full h-full object-cover" />
                      <div className="absolute bottom-0 left-0 right-0 bg-blue-600/80 text-white text-[9px] font-bold text-center py-0.5 uppercase">
                        New
                      </div>
                      <button
                        type="button"
                        onClick={() => removeNew(i)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add more */}
              {totalImages < MAX_IMAGES && (
                <label className="flex items-center justify-center gap-2 w-full h-14 border border-dashed border-white/20 rounded-xl cursor-pointer hover:bg-white/5 transition-all">
                  <Plus size={16} className="text-zinc-500" />
                  <span className="text-xs text-zinc-500 font-semibold">Add images</span>
                  <input type="file" className="hidden" accept="image/*" multiple onChange={handleAddImages} />
                </label>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 rounded-xl border border-white/10 text-white/60 hover:bg-white/10 hover:text-white transition-all font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-400 text-white font-semibold flex items-center justify-center gap-2 hover:from-blue-500 hover:to-blue-300 transition-all shadow-lg shadow-blue-500/30 disabled:opacity-50"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}