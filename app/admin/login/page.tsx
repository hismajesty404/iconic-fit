import { signIn } from './actions'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <main className="min-h-screen bg-black flex items-center justify-center p-4">
      <div
        className="w-full max-w-md rounded-2xl p-8 border border-white/10"
        style={{
          background: 'rgba(255,255,255,0.05)',
          backdropFilter: 'blur(20px)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        }}
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">
            ICONIC <span className="text-blue-400">FIT</span>
          </h1>
          <p className="text-white/50 mt-2 text-sm">Admin Portal</p>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
            {error}
          </div>
        )}

        <form action={signIn} className="space-y-4">
          <div>
            <label className="block text-white/70 text-sm mb-1">Email</label>
            <input
              name="email"
              type="email"
              required
              placeholder="admin@iconicfit.com"
              className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400 transition"
            />
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-1">Password</label>
            <input
              name="password"
              type="password"
              required
              placeholder="••••••••"
              className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400 transition"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-500 hover:bg-blue-400 text-white font-semibold py-3 rounded-xl transition mt-2"
          >
            Sign In
          </button>
        </form>

        <p className="text-white/30 text-xs text-center mt-6">
          Access is by invitation only
        </p>
      </div>
    </main>
  )
}