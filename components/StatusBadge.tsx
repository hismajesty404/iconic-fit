type StatusBadgeProps = {
  status: string
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  if (status === 'available') return null

  return (
    <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
      {/* Dim overlay */}
      <div className="absolute inset-0 bg-gray-950/60" />
      {/* SOLD label */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="
          px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase
          bg-gray-950/80 border border-white/20 text-white/70
          backdrop-blur-sm
        ">
          Sold
        </span>
      </div>
    </div>
  )
}