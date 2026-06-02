import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { signInWithGoogle, loading } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0618] relative overflow-hidden px-6">
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-purple-500/10"
            style={{ width: 4 + (i % 5) * 4, height: 4 + (i % 5) * 4, left: `${5 + i * 4.7}%`, top: `${10 + (i * 19) % 80}%` }}
            animate={{ y: [-10, 10, -10], opacity: [0.2, 0.6, 0.2] }}
            transition={{ repeat: Infinity, duration: 3 + i * 0.3, delay: i * 0.2 }}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="text-center mb-10 z-10"
      >
        <motion.div
          className="text-7xl mb-4"
          animate={{ rotate: [0, -5, 5, -5, 0], scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
        >
          ⚔️
        </motion.div>
        <h1 className="text-4xl font-black text-white mb-1 tracking-tight">
          TAP BATTLE
        </h1>
        <div className="text-yellow-400 font-bold text-lg tracking-widest">REWARDS</div>
        <p className="text-white/50 text-sm mt-3 max-w-xs">
          Fight monsters, earn rewards, climb the leaderboard
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="w-full max-w-sm z-10 space-y-4"
      >
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { emoji: "⚔️", label: "Tap to Fight" },
            { emoji: "💰", label: "Earn Coins" },
            { emoji: "🏆", label: "Climb Ranks" },
          ].map((f) => (
            <div key={f.label} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white/5 border border-white/10">
              <span className="text-2xl">{f.emoji}</span>
              <span className="text-[11px] text-white/60 font-semibold text-center">{f.label}</span>
            </div>
          ))}
        </div>

        <motion.button
          whileTap={{ scale: 0.96 }}
          whileHover={{ scale: 1.02 }}
          onClick={signInWithGoogle}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-black text-base bg-white text-gray-800 shadow-xl shadow-purple-900/30 disabled:opacity-60 transition"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          {loading ? "Signing in..." : "Sign in with Google"}
        </motion.button>

        <p className="text-center text-xs text-white/30 px-4">
          By signing in, your progress will be saved to the cloud and you can compete on the leaderboard.
        </p>
      </motion.div>
    </div>
  );
}
