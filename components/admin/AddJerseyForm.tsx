'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { Camera, Loader2, CheckCircle2, AlertCircle, Sparkles, X, Plus } from 'lucide-react'

const MAX_IMAGES = 5
const MAX_SIZE_MB = 5

export default function AddJerseyForm() {
  const [loading, setLoading] = useState(false)
  const [previews, setPreviews] = useState<{ file: File; url: string }[]>([])
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const supabase = createClient()

  const validateFile = (file: File): string | null => {
    if (!file.type.startsWith('image/')) return 'Only image files are allowed (JPG, PNG, WEBP)'
    if (file.size > MAX_SIZE_MB * 1024 * 1024) return `Image must be under ${MAX_SIZE_MB}MB`
    return null
  }

  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (!files.length) return

    const remaining = MAX_IMAGES - previews.length
    if (remaining <= 0) {
      setMessage({ type: 'error', text: `Maximum ${MAX_IMAGES} images allowed` })
      e.target.value = ''
      return
    }

    const toAdd = files.slice(0, remaining)
    const errors: string[] = []
    const valid: { file: File; url: string }[] = []

    for (const file of toAdd) {
      const err = validateFile(file)
      if (err) { errors.push(err); continue }
      valid.push({ file, url: URL.createObjectURL(file) })
    }

    if (errors.length) {
      setMessage({ type: 'error', text: errors[0] })
    } else {
      setMessage(null)
    }

    if (valid.length) {
      setPreviews((prev) => [...prev, ...valid])
    }

    e.target.value = ''
  }

  const removeImage = (index: number) => {
    setPreviews((prev) => {
      const updated = [...prev]
      URL.revokeObjectURL(updated[index].url)
      updated.splice(index, 1)
      return updated
    })
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (previews.length === 0) {
      setMessage({ type: 'error', text: 'Please add at least one image' })
      return
    }

    setLoading(true)
    setMessage(null)

    const form = e.currentTarget
    const formData = new FormData(form)

    try {
      // Upload all images to Supabase Storage
      const uploadedUrls: string[] = []

      for (const { file } of previews) {
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}-${file.name}`
        const { error: storageError } = await supabase.storage
          .from('jersey-photos')
          .upload(fileName, file)

        if (storageError) throw storageError

        const { data: { publicUrl } } = supabase.storage
          .from('jersey-photos')
          .getPublicUrl(fileName)

        uploadedUrls.push(publicUrl)
      }

      // First URL = primary image_url (for backward compatibility)
      const [primaryUrl, ...extraUrls] = uploadedUrls

      const { error: dbError } = await supabase.from('jerseys').insert({
        name: formData.get('name'),
        team: formData.get('team'),
        price: parseFloat(formData.get('price') as string),
        size: formData.get('size'),
        image_url: primaryUrl,
        images: uploadedUrls,     // all images including primary
        condition: 'Excellent',
        sport: 'Football',
      })

      if (dbError) throw dbError

      setMessage({ type: 'success', text: 'Drop synchronized successfully!' })
      setPreviews([])
      form.reset()

    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Sync failed' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto mt-10 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-[#0a0a0c]/60 backdrop-blur-2xl shadow-2xl"
      >
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-blue-600/20 blur-[100px]" />

        <form onSubmit={handleSubmit} className="relative p-8 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 mb-2">
              <Sparkles className="text-blue-400 w-6 h-6" />
            </div>
            <h2 className="text-3xl font-black text-white tracking-tight">New Inventory Drop</h2>
            <p className="text-zinc-500 text-sm font-medium uppercase tracking-widest">System Sync / Add Kit</p>
          </div>

          {/* Message */}
          <AnimatePresence mode="wait">
            {message && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className={`p-4 rounded-2xl flex items-center gap-3 border ${
                  message.type === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                    : 'bg-red-500/10 border-red-500/20 text-red-400'
                }`}
              >
                {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                <span className="text-sm font-semibold">{message.text}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Fields */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-2">
              <label className="text-xs font-bold text-zinc-400 uppercase ml-1">Jersey Nomenclature</label>
              <input
                name="name"
                placeholder="e.g. Real Madrid 02/03"
                className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-zinc-600 focus:ring-2 focus:ring-blue-500/50 outline-none transition-all"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-400 uppercase ml-1">Team Entity</label>
              <input
                name="team"
                placeholder="Club/Country"
                className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-zinc-600 focus:ring-2 focus:ring-blue-500/50 outline-none transition-all"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-400 uppercase ml-1">Standard Size</label>
              <select name="size" className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white focus:ring-2 focus:ring-blue-500/50 outline-none appearance-none transition-all">
                {['S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                  <option key={s} className="bg-[#0a0a0c]">{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase ml-1">Valuation (GHS)</label>
            <input
              name="price"
              type="number"
              placeholder="0.00"
              className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-zinc-600 focus:ring-2 focus:ring-blue-500/50 outline-none transition-all"
              required
            />
          </div>

          {/* ── IMAGE UPLOAD ZONE ── */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-400 uppercase ml-1">
                Visual Assets
              </label>
              <span className="text-xs text-zinc-600 font-medium">
                {previews.length}/{MAX_IMAGES} images
              </span>
            </div>

            {/* Thumbnail grid */}
            {previews.length > 0 && (
              <div className="grid grid-cols-5 gap-2">
                <AnimatePresence>
                  {previews.map((p, i) => (
                    <motion.div
                      key={p.url}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="relative group aspect-square rounded-xl overflow-hidden border border-white/10"
                    >
                      <img src={p.url} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                      {/* Primary badge */}
                      {i === 0 && (
                        <div className="absolute bottom-0 left-0 right-0 bg-blue-600/80 text-white text-[9px] font-bold text-center py-0.5 uppercase tracking-wide">
                          Main
                        </div>
                      )}
                      {/* Remove button */}
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={10} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}

            {/* Add more / empty state */}
            {previews.length < MAX_IMAGES && (
              <label className={`flex flex-col items-center justify-center w-full border-2 border-dashed rounded-[2rem] cursor-pointer transition-all duration-300 hover:bg-white/[0.08] hover:border-white/20 ${
                previews.length === 0 ? 'h-48 border-white/10 bg-white/5' : 'h-20 border-white/10 bg-white/5'
              }`}>
                <div className="flex flex-col items-center gap-2">
                  {previews.length === 0 ? (
                    <>
                      <div className="p-4 rounded-full bg-white/5">
                        <Camera className="w-8 h-8 text-zinc-400" />
                      </div>
                      <p className="text-xs text-zinc-500 font-bold uppercase tracking-tighter">
                        Add up to {MAX_IMAGES} images
                      </p>
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5 text-zinc-500" />
                      <p className="text-xs text-zinc-500 font-semibold">Add more</p>
                    </>
                  )}
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  multiple
                  onChange={handleImagesChange}
                />
              </label>
            )}
          </div>

          {/* Submit */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
            className="group relative w-full py-5 rounded-[2rem] font-black uppercase tracking-widest overflow-hidden transition-all"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-400 transition-all group-hover:opacity-90" />
            <div className="relative flex items-center justify-center gap-2 text-white">
              {loading ? <Loader2 className="animate-spin" /> : 'Initiate Listing'}
            </div>
          </motion.button>
        </form>
      </motion.div>
    </div>
  )
}