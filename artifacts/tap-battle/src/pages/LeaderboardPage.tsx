import { useEffect, useState } from "react";
import { collection, query, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import { formatNumber } from "../utils/gameFormulas";
import type { LeaderboardEntry } from "../types";
import { motion } from "framer-motion";

type SortKey = "level" | "score" | "monstersDefeated";

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey>("score");

  useEffect(() => {
    async function fetch() {
      setLoading(true);
      try {
        const q = query(
          collection(db, "players"),
          orderBy(sortKey, "desc"),
          limit(50)
        );
        const snap = await getDocs(q);
        const data = snap.docs.map((d, i) => ({
          uid: d.id,
          displayName: d.data().displayName ?? "Player",
          photoURL: d.data().photoURL ?? null,
          level: d.data().level ?? 1,
          score: d.data().score ?? 0,
          monstersDefeated: d.data().monstersDefeated ?? 0,
          rank: i + 1,
        }));
        setEntries(data);
      } catch {
        setEntries([]);
      }
      setLoading(false);
    }
    fetch();
  }, [sortKey]);

  const RANK_MEDALS: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

  return (
    <div className="flex flex-col flex-1 overflow-hidden bg-[#0a0618]">
      <div className="px-4 pt-4 pb-3 border-b border-purple-900/30">
        <h1 className="text-xl font-black text-white mb-3">🏆 Leaderboard</h1>
        <div className="flex gap-2">
          {(["score", "level", "monstersDefeated"] as SortKey[]).map((k) => (
            <button
              key={k}
              onClick={() => setSortKey(k)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                sortKey === k
                  ? "bg-purple-600 text-white"
                  : "bg-white/5 text-white/50 border border-white/10"
              }`}
            >
              {k === "score" ? "Score" : k === "level" ? "Level" : "Kills"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="text-white/50 text-sm animate-pulse">Loading rankings...</div>
          </div>
        ) : entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-white/40 text-sm">
            <div className="text-4xl mb-3">🏆</div>
            <div>No rankings yet — be the first!</div>
          </div>
        ) : (
          <div className="p-4 space-y-2">
            {entries.map((e, i) => {
              const isMe = e.uid === user?.uid;
              return (
                <motion.div
                  key={e.uid}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.02 }}
                  className={`flex items-center gap-3 p-3 rounded-xl border ${
                    isMe
                      ? "border-purple-500/50 bg-purple-900/20"
                      : "border-white/8 bg-white/3"
                  }`}
                >
                  <div className="w-8 text-center font-black text-sm">
                    {RANK_MEDALS[e.rank ?? i + 1] ?? (
                      <span className="text-white/40">#{e.rank}</span>
                    )}
                  </div>
                  {e.photoURL ? (
                    <img src={e.photoURL} alt="" className="w-8 h-8 rounded-full object-cover border border-white/20" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-purple-800/60 flex items-center justify-center text-sm">👤</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className={`font-bold text-sm truncate ${isMe ? "text-purple-300" : "text-white"}`}>
                      {e.displayName} {isMe && <span className="text-xs text-purple-400">(You)</span>}
                    </div>
                    <div className="text-white/40 text-xs">Lv. {e.level} · {formatNumber(e.monstersDefeated)} kills</div>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-bold text-sm font-mono">{formatNumber(e.score)}</div>
                    <div className="text-white/40 text-[10px]">score</div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
