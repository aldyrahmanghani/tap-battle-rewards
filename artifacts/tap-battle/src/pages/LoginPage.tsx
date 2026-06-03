import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

const FEATURES = [
  { emoji: "⚔️", label: "Tap to Fight", desc: "Lawan 150+ monster" },
  { emoji: "💰", label: "Koin Nyata",   desc: "Tarik ke Dana/OVO" },
  { emoji: "🏆", label: "Leaderboard",  desc: "Saingi pemain dunia" },
];

export default function LoginPage() {
  const { signInWithGoogle, loading } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0618] relative overflow-hidden px-6">
      {/* Animated background stars */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: 1 + (i % 3),
              height: 1 + (i % 3),
              left: `${(i * 3.3 + 5) % 95}%`,
              top: `${(i * 7.1 + 5) % 90}%`,
              opacity: 0.1 + (i % 5) * 0.06,
            }}
            animate={{
              opacity: [0.05, 0.3 + (i % 4) * 0.1, 0.05],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              repeat: Infinity,
              duration: 2.5 + (i % 5) * 0.8,
              delay: (i * 0.17) % 3,
            }}
          />
        ))}

        {/* Shooting stars */}
        {[0, 1, 2].map((i) => (
          <motion.div
            key={`shoot-${i}`}
            className="absolute h-px bg-gradient-to-r from-purple-400/60 to-transparent"
            style={{ width: 80 + i * 40, top: `${15 + i * 25}%`, left: "-10%" }}
            animate={{ x: ["0vw", "120vw"], opacity: [0, 0.8, 0] }}
            transition={{
              repeat: Infinity,
              duration: 1.8,
              delay: i * 2.5 + 1,
              repeatDelay: 5 + i * 3,
              ease: "easeOut",
            }}
          />
        ))}

        {/* Radial glow orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-purple-600/8 blur-3xl" />
        <div className="absolute bottom-1/4 left-1/3 w-48 h-48 rounded-full bg-violet-600/6 blur-3xl" />
      </div>

      {/* Logo / Title */}
      <motion.div
        initial={{ opacity: 0, y: -40, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, type: "spring", bounce: 0.3 }}
        className="text-center mb-10 z-10"
      >
        <motion.div
          className="text-8xl mb-5 leading-none"
          animate={{
            rotate: [0, -6, 6, -3, 0],
            scale: [1, 1.08, 1],
            filter: [
              "drop-shadow(0 0 10px rgba(168,85,247,0.4))",
              "drop-shadow(0 0 30px rgba(168,85,247,0.7))",
              "drop-shadow(0 0 10px rgba(168,85,247,0.4))",
            ],
          }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
        >
          ⚔️
        </motion.div>

        <motion.h1
          initial={{ letterSpacing: "0.5em", opacity: 0 }}
          animate={{ letterSpacing: "0.05em", opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.7 }}
          className="text-4xl font-black text-white tracking-tight"
          style={{ textShadow: "0 0 40px rgba(168,85,247,0.5)" }}
        >
          TAP BATTLE
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-yellow-400 font-black text-lg tracking-[0.3em] mt-1"
        >
          REWARDS
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-white/40 text-sm mt-3 max-w-xs mx-auto leading-relaxed"
        >
          Lawan monster, tonton iklan, tarik uang nyata
        </motion.p>
      </motion.div>

      {/* Feature cards */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="w-full max-w-sm z-10 mb-6"
      >
        <div className="grid grid-cols-3 gap-2.5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="flex flex-col items-center gap-1.5 p-3.5 rounded-2xl border border-purple-700/30 bg-purple-900/10 hover:border-purple-500/50 transition-colors"
            >
              <motion.span
                className="text-3xl"
                animate={{ y: [0, -4, 0] }}
                transition={{ repeat: Infinity, duration: 2.5, delay: i * 0.3, ease: "easeInOut" }}
              >
                {f.emoji}
              </motion.span>
              <span className="text-[11px] text-white font-black text-center leading-tight">{f.label}</span>
              <span className="text-[9px] text-white/35 text-center leading-tight">{f.desc}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Sign in button */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65, duration: 0.5 }}
        className="w-full max-w-sm z-10 space-y-3"
      >
        <motion.button
          whileTap={{ scale: 0.97 }}
          whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(168,85,247,0.25)" }}
          onClick={signInWithGoogle}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-black text-base bg-white text-gray-800 shadow-2xl shadow-purple-900/40 disabled:opacity-60 transition-all"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          {loading ? "Masuk..." : "Masuk dengan Google"}
        </motion.button>

        <p className="text-center text-[11px] text-white/25 leading-relaxed">
          Progress tersimpan otomatis · Aman & gratis
        </p>
      </motion.div>
    </div>
  );
}
