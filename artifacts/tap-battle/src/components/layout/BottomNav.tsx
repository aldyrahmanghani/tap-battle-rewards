import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../../context/GameContext";

const NAV_ITEMS = [
  { path: "/", label: "Battle", icon: "⚔️" },
  { path: "/shop", label: "Shop", icon: "🛒" },
  { path: "/missions", label: "Misi", icon: "📋" },
  { path: "/leaderboard", label: "Rank", icon: "🏆" },
  { path: "/profile", label: "Profil", icon: "👤" },
];

const ICON_GLOW: Record<string, string> = {
  "/": "rgba(168,85,247,0.9)",
  "/shop": "rgba(251,191,36,0.9)",
  "/missions": "rgba(52,211,153,0.9)",
  "/leaderboard": "rgba(251,191,36,0.9)",
  "/profile": "rgba(147,197,253,0.9)",
};

const ACTIVE_BG: Record<string, string> = {
  "/": "from-purple-600/30 to-violet-700/30",
  "/shop": "from-yellow-600/20 to-amber-700/20",
  "/missions": "from-emerald-600/20 to-teal-700/20",
  "/leaderboard": "from-yellow-600/20 to-orange-700/20",
  "/profile": "from-blue-600/20 to-sky-700/20",
};

export default function BottomNav() {
  const [location] = useLocation();
  const { state } = useGame();
  const unclaimedMissions = state.dailyMissions.filter((m) => m.completed && !m.claimed).length;

  return (
    <nav className="relative flex items-center justify-around bg-[#0d0720]/98 border-t border-purple-900/30 pt-1 pb-2 backdrop-blur-xl">
      {/* Top border glow */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />

      {NAV_ITEMS.map((item) => {
        const active = location === item.path;
        const glow = ICON_GLOW[item.path];
        const activeBg = ACTIVE_BG[item.path];
        const badge = item.path === "/missions" ? unclaimedMissions : 0;

        return (
          <Link key={item.path} href={item.path}>
            <motion.div
              whileTap={{ scale: 0.82 }}
              className={`relative flex flex-col items-center px-3 py-1 rounded-2xl min-w-[56px] transition-all duration-200 ${
                active ? `bg-gradient-to-b ${activeBg} border border-white/8` : ""
              }`}
            >
              {/* Active pill indicator */}
              <AnimatePresence>
                {active && (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute -top-1 w-6 h-0.5 rounded-full bg-purple-400"
                    initial={{ opacity: 0, scaleX: 0 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    exit={{ opacity: 0, scaleX: 0 }}
                    transition={{ type: "spring", bounce: 0.3, duration: 0.3 }}
                  />
                )}
              </AnimatePresence>

              {/* Icon */}
              <div className="relative">
                <motion.div
                  animate={active ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                  transition={active ? { duration: 0.3 } : {}}
                  className="text-xl mb-0.5"
                  style={active ? { filter: `drop-shadow(0 0 8px ${glow})` } : undefined}
                >
                  {item.icon}
                </motion.div>

                {/* Badge */}
                {badge > 0 && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 min-w-[14px] h-3.5 rounded-full bg-red-500 border border-[#0d0720] flex items-center justify-center px-0.5"
                  >
                    <span className="text-white font-black text-[8px] leading-none">{badge}</span>
                  </motion.div>
                )}
              </div>

              {/* Label */}
              <span
                className={`text-[9px] font-bold transition-colors ${
                  active ? "text-white" : "text-white/35"
                }`}
              >
                {item.label}
              </span>
            </motion.div>
          </Link>
        );
      })}
    </nav>
  );
}
