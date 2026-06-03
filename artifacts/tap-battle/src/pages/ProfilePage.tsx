import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useGame } from "../context/GameContext";
import { formatNumber } from "../utils/gameFormulas";
import { Link } from "wouter";

function StatCard({ emoji, label, value, color = "text-white" }: { emoji: string; label: string; value: string | number; color?: string }) {
  return (
    <motion.div
      whileTap={{ scale: 0.93 }}
      className="flex flex-col items-center p-3 rounded-2xl border border-white/8 bg-white/3"
      style={{ background: "rgba(25,12,50,0.5)" }}
    >
      <span className="text-2xl mb-1.5">{emoji}</span>
      <span className={`font-black text-sm leading-tight ${color}`}>{value}</span>
      <span className="text-white/35 text-[9px] mt-0.5 font-semibold uppercase tracking-wide">{label}</span>
    </motion.div>
  );
}

function getRankTitle(level: number): { title: string; color: string } {
  if (level >= 100) return { title: "Legenda ⚡", color: "text-yellow-400" };
  if (level >= 50)  return { title: "Ahli 🔥",    color: "text-orange-400" };
  if (level >= 25)  return { title: "Veteran ⚔️",  color: "text-purple-400" };
  if (level >= 10)  return { title: "Petarung 🛡️", color: "text-blue-400" };
  return              { title: "Pemula 🌱",         color: "text-emerald-400" };
}

export default function ProfilePage() {
  const { playerStats, signOut } = useAuth();
  const { state } = useGame();
  const [signingOut, setSigningOut] = useState(false);
  const [tab, setTab] = useState<"stats" | "achievements">("stats");

  async function handleSignOut() {
    setSigningOut(true);
    await signOut();
  }

  const stats = playerStats ?? state.player;
  const rank = getRankTitle(stats.level);
  const nextLevelScore = Math.pow(stats.level, 2) * 100;
  const currLevelScore = Math.pow(stats.level - 1, 2) * 100;
  const xpPct = Math.min(1, (stats.score - currLevelScore) / Math.max(1, nextLevelScore - currLevelScore)) * 100;

  const statItems = [
    { emoji: "🏆", label: "Score",   value: formatNumber(stats.score),         color: "text-blue-300" },
    { emoji: "⚔️", label: "Monster", value: formatNumber(stats.monstersDefeated), color: "text-red-300" },
    { emoji: "👹", label: "Boss",    value: stats.bossesDefeated,               color: "text-orange-300" },
    { emoji: "📦", label: "Peti",    value: stats.chestsOpened,                 color: "text-purple-300" },
    { emoji: "💰", label: "Koin",    value: stats.coins.toLocaleString("id-ID"), color: "text-yellow-300" },
    { emoji: "📺", label: "Iklan",   value: stats.adsWatched ?? 0,              color: "text-cyan-300" },
    { emoji: "🔥", label: "Streak",  value: `${stats.loginStreak}h`,            color: "text-emerald-300" },
    { emoji: "⏱️", label: "Menit",  value: `${Math.floor((stats.totalPlayTime ?? 0) / 60)}`, color: "text-slate-300" },
  ];

  const achievements = [
    { emoji: "⚔️", label: "Pembunuh Pertama",  met: stats.monstersDefeated >= 1,    desc: "Kalahkan 1 monster" },
    { emoji: "💀", label: "Pembantai",          met: stats.monstersDefeated >= 100,  desc: "Kalahkan 100 monster" },
    { emoji: "👹", label: "Pemburu Boss",       met: stats.bossesDefeated >= 1,      desc: "Kalahkan 1 boss" },
    { emoji: "🔥", label: "Loyal 7 Hari",       met: stats.loginStreak >= 7,         desc: "Login 7 hari berturut-turut" },
    { emoji: "💰", label: "Kaya Koin",          met: stats.coins >= 10000,           desc: "Kumpulkan 10.000 koin" },
    { emoji: "⚡", label: "Level 10",           met: stats.level >= 10,              desc: "Capai level 10" },
    { emoji: "👑", label: "Level 50",           met: stats.level >= 50,              desc: "Capai level 50" },
    { emoji: "🏆", label: "Legenda",            met: stats.level >= 100,             desc: "Capai level 100" },
  ];

  return (
    <div className="flex flex-col flex-1 overflow-y-auto bg-[#0a0618]">
      {/* Hero header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/40 via-violet-900/20 to-transparent pointer-events-none" />
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col items-center pt-8 pb-6 px-4 relative z-10">
          {/* Avatar */}
          <div className="relative mb-3">
            {stats.photoURL ? (
              <img src={stats.photoURL} alt="profile" className="w-20 h-20 rounded-full border-2 border-purple-400 object-cover shadow-lg shadow-purple-900/50" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-700 to-violet-900 flex items-center justify-center text-3xl shadow-lg">
                👤
              </div>
            )}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
              className="absolute inset-0 rounded-full border-2 border-dashed border-purple-500/30"
            />
          </div>

          <h2 className="text-xl font-black text-white">{stats.displayName}</h2>
          <div className="text-white/40 text-xs mt-0.5">{stats.email}</div>

          {/* Rank badges */}
          <div className="flex items-center gap-2 mt-2">
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full bg-purple-600/30 border border-purple-500/40 ${rank.color}`}>
              {rank.title}
            </span>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/8 border border-white/15 text-white/70">
              Lv. {stats.level}
            </span>
          </div>

          {/* XP progress */}
          <div className="w-full mt-4 px-2">
            <div className="flex justify-between text-[10px] text-white/40 mb-1">
              <span>XP ke level berikutnya</span>
              <span className="font-semibold text-purple-400">{Math.round(xpPct)}%</span>
            </div>
            <div className="h-2 bg-black/40 rounded-full overflow-hidden border border-white/6">
              <motion.div
                className="h-full bg-gradient-to-r from-purple-600 to-violet-400 rounded-full"
                animate={{ width: `${xpPct}%` }}
                transition={{ type: "tween", duration: 0.8 }}
              />
            </div>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex gap-0 mx-4 mb-0 border-b border-white/8">
          {(["stats", "achievements"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 text-xs font-bold transition-colors relative ${
                tab === t ? "text-white" : "text-white/35"
              }`}
            >
              {t === "stats" ? "📊 Statistik" : "🏅 Pencapaian"}
              {tab === t && (
                <motion.div layoutId="profile-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-400 rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {tab === "stats" ? (
          <motion.div
            key="stats"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-4 gap-2 p-4"
          >
            {statItems.map((item) => (
              <StatCard key={item.label} {...item} />
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="achievements"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 gap-2 p-4"
          >
            {achievements.map((a) => (
              <div
                key={a.label}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                  a.met
                    ? "border-yellow-700/40 bg-yellow-900/10"
                    : "border-white/6 bg-white/2 opacity-50"
                }`}
              >
                <div className={`text-2xl ${!a.met ? "grayscale" : ""}`}>{a.emoji}</div>
                <div>
                  <div className={`text-sm font-bold ${a.met ? "text-white" : "text-white/40"}`}>{a.label}</div>
                  <div className="text-white/30 text-xs">{a.desc}</div>
                </div>
                {a.met && <div className="ml-auto text-yellow-400 text-lg">✓</div>}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actions */}
      <div className="px-4 space-y-2.5 pb-6 mt-2">
        <Link href="/withdraw">
          <motion.button
            whileTap={{ scale: 0.97 }}
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-green-800/40 to-emerald-900/40 border border-green-700/40 hover:border-green-600/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-600/20 flex items-center justify-center text-xl">💸</div>
              <div className="text-left">
                <div className="text-white font-bold text-sm">Tarik Koin</div>
                <div className="text-green-400/70 text-xs">{stats.coins.toLocaleString("id-ID")} koin tersedia</div>
              </div>
            </div>
            <span className="text-white/30 text-lg">›</span>
          </motion.button>
        </Link>

        {stats.isAdmin && (
          <Link href="/admin">
            <motion.button
              whileTap={{ scale: 0.97 }}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-red-900/40 to-rose-900/40 border border-red-700/40"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-600/20 flex items-center justify-center text-xl">⚙️</div>
                <div className="text-left">
                  <div className="text-white font-bold text-sm">Admin Panel</div>
                  <div className="text-red-400/70 text-xs">Kelola penarikan & pengguna</div>
                </div>
              </div>
              <span className="text-white/30 text-lg">›</span>
            </motion.button>
          </Link>
        )}

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSignOut}
          disabled={signingOut}
          className="w-full flex items-center justify-center gap-2 p-3.5 rounded-2xl border border-red-800/40 text-red-400/80 font-bold text-sm disabled:opacity-60 hover:bg-red-900/15 transition"
        >
          {signingOut ? "Keluar..." : "🚪 Keluar"}
        </motion.button>
      </div>
    </div>
  );
}
