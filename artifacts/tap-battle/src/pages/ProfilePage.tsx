import { useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useGame } from "../context/GameContext";
import { formatNumber } from "../utils/gameFormulas";
import { Link } from "wouter";

export default function ProfilePage() {
  const { user, playerStats, signOut } = useAuth();
  const { state } = useGame();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    await signOut();
  }

  const stats = playerStats ?? state.player;

  const statItems = [
    { emoji: "🏆", label: "Score", value: formatNumber(stats.score) },
    { emoji: "⚡", label: "Level", value: stats.level },
    { emoji: "⚔️", label: "Monsters", value: formatNumber(stats.monstersDefeated) },
    { emoji: "👹", label: "Bosses", value: stats.bossesDefeated },
    { emoji: "📦", label: "Chests", value: stats.chestsOpened },
    { emoji: "🔥", label: "Streak", value: `${stats.loginStreak}d` },
    { emoji: "💰", label: "Coins", value: stats.coins },
    { emoji: "⏱️", label: "Play Time", value: `${Math.floor((stats.totalPlayTime ?? 0) / 60)}m` },
  ];

  return (
    <div className="flex flex-col flex-1 overflow-y-auto bg-[#0a0618]">
      <div className="flex flex-col items-center pt-8 pb-6 px-4 border-b border-purple-900/30">
        {stats.photoURL ? (
          <img
            src={stats.photoURL}
            alt="profile"
            className="w-20 h-20 rounded-full border-2 border-purple-500 object-cover mb-3"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-purple-800 flex items-center justify-center text-3xl mb-3">
            👤
          </div>
        )}
        <h2 className="text-xl font-black text-white">{stats.displayName}</h2>
        <div className="text-white/50 text-sm">{stats.email}</div>
        <div className="mt-2 flex items-center gap-2">
          <span className="bg-purple-600/30 border border-purple-500/40 text-purple-300 text-xs px-2 py-0.5 rounded-full font-semibold">
            Level {stats.level}
          </span>
          {stats.loginStreak >= 7 && (
            <span className="bg-yellow-600/30 border border-yellow-500/40 text-yellow-300 text-xs px-2 py-0.5 rounded-full font-semibold">
              🔥 {stats.loginStreak}d streak
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 p-4">
        {statItems.map((item) => (
          <motion.div
            key={item.label}
            whileTap={{ scale: 0.95 }}
            className="flex flex-col items-center p-3 rounded-xl bg-white/4 border border-white/8"
            style={{ background: "rgba(30,10,60,0.4)" }}
          >
            <span className="text-2xl mb-1">{item.emoji}</span>
            <span className="text-white font-bold text-sm leading-tight">{item.value}</span>
            <span className="text-white/40 text-[10px] mt-0.5">{item.label}</span>
          </motion.div>
        ))}
      </div>

      <div className="px-4 space-y-3 pb-6">
        <Link href="/withdraw">
          <motion.button
            whileTap={{ scale: 0.97 }}
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-green-800/40 to-emerald-900/40 border border-green-700/40"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">💸</span>
              <div className="text-left">
                <div className="text-white font-bold text-sm">Withdraw Coins</div>
                <div className="text-white/50 text-xs">Transfer coins to e-wallet</div>
              </div>
            </div>
            <span className="text-white/40 text-lg">›</span>
          </motion.button>
        </Link>

        {stats.isAdmin && (
          <Link href="/admin">
            <motion.button
              whileTap={{ scale: 0.97 }}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-red-900/40 to-rose-900/40 border border-red-700/40"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">⚙️</span>
                <div className="text-left">
                  <div className="text-white font-bold text-sm">Admin Panel</div>
                  <div className="text-white/50 text-xs">Manage withdrawals & users</div>
                </div>
              </div>
              <span className="text-white/40 text-lg">›</span>
            </motion.button>
          </Link>
        )}

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSignOut}
          disabled={signingOut}
          className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl border border-red-700/40 text-red-400 font-bold text-sm disabled:opacity-60 hover:bg-red-900/20 transition"
        >
          {signingOut ? "Signing out..." : "🚪 Sign Out"}
        </motion.button>
      </div>
    </div>
  );
}
