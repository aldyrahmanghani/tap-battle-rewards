import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";

const NAV_ITEMS = [
  { path: "/", label: "Battle", icon: "⚔️" },
  { path: "/shop", label: "Shop", icon: "🛒" },
  { path: "/missions", label: "Missions", icon: "📋" },
  { path: "/leaderboard", label: "Ranks", icon: "🏆" },
  { path: "/profile", label: "Profile", icon: "👤" },
];

export default function BottomNav() {
  const [location] = useLocation();

  return (
    <nav className="flex items-center justify-around bg-[#0d0720]/95 border-t border-purple-900/40 py-1 pb-safe backdrop-blur-md">
      {NAV_ITEMS.map((item) => {
        const active = location === item.path;
        return (
          <Link key={item.path} href={item.path}>
            <motion.div
              whileTap={{ scale: 0.85 }}
              className={`flex flex-col items-center px-3 py-1.5 rounded-xl transition-colors min-w-[56px] ${
                active ? "text-purple-300" : "text-white/40"
              }`}
            >
              <div className={`text-xl mb-0.5 ${active ? "drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]" : ""}`}>
                {item.icon}
              </div>
              <span className={`text-[10px] font-semibold ${active ? "text-purple-300" : "text-white/40"}`}>
                {item.label}
              </span>
              {active && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute bottom-0 w-8 h-0.5 bg-purple-400 rounded-full"
                />
              )}
            </motion.div>
          </Link>
        );
      })}
    </nav>
  );
}
