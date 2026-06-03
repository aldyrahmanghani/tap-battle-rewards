import { useEffect, useState } from "react";
import { collection, query, orderBy, limit, getDocs, where } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import { formatNumber } from "../utils/gameFormulas";
import type { LeaderboardEntry } from "../types";
import { motion, AnimatePresence } from "framer-motion";

type SortKey = "score" | "level" | "monstersDefeated";
type TimeFilter = "alltime" | "week";

const SORT_LABELS: Record<SortKey, string> = { score: "🏆 Score", level: "⚡ Level", monstersDefeated: "⚔️ Kills" };
const PODIUM_COLORS = ["text-yellow-400", "text-slate-300", "text-amber-600"];
const PODIUM_BG = [
  "from-yellow-900/40 to-amber-900/20 border-yellow-600/40",
  "from-slate-800/40 to-slate-900/20 border-slate-500/40",
  "from-amber-900/40 to-orange-900/20 border-amber-700/40",
];
const MEDALS = ["🥇", "🥈", "🥉"];

function getSevenDaysAgo(): string {
  const d = new Date();
  d.setDate(d.getDate() - 7);
  return d.toISOString().split("T")[0];
}

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("alltime");
  const [myRank, setMyRank] = useState<number | null>(null);

  useEffect(() => {
    async function fetch() {
      setLoading(true);
      try {
        let q = query(collection(db, "players"), orderBy(sortKey, "desc"), limit(50));
        if (timeFilter === "week") {
          q = query(
            collection(db, "players"),
            where("lastLoginDate", ">=", getSevenDaysAgo()),
            orderBy("lastLoginDate", "desc"),
            limit(50)
          );
        }
        const snap = await getDocs(q);
        const data: LeaderboardEntry[] = snap.docs.map((d, i) => ({
          uid: d.id,
          displayName: d.data().displayName ?? "Player",
          photoURL: d.data().photoURL ?? null,
          level: d.data().level ?? 1,
          score: d.data().score ?? 0,
          monstersDefeated: d.data().monstersDefeated ?? 0,
          rank: i + 1,
        }));

        if (timeFilter === "alltime") {
          data.sort((a, b) => (b[sortKey] ?? 0) - (a[sortKey] ?? 0));
          data.forEach((e, i) => { e.rank = i + 1; });
        }

        setEntries(data);
        const me = data.find((e) => e.uid === user?.uid);
        setMyRank(me?.rank ?? null);
      } catch {
        setEntries([]);
      }
      setLoading(false);
    }
    fetch();
  }, [sortKey, timeFilter]);

  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <div className="flex flex-col flex-1 overflow-hidden bg-[#0a0618]">
      {/* Header */}
      <div className="relative px-4 pt-4 pb-3 border-b border-purple-900/30 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/10 to-transparent pointer-events-none" />
        <h1 className="text-xl font-black text-white relative z-10">🏆 Leaderboard</h1>
        {myRank && (
          <div className="text-xs text-purple-400 mt-0.5 relative z-10 font-semibold">
            Posisimu: #{myRank}
          </div>
        )}

        {/* Time filter */}
        <div className="flex gap-2 mt-3">
          {(["alltime", "week"] as TimeFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setTimeFilter(f)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                timeFilter === f ? "bg-purple-600 text-white" : "bg-white/5 text-white/40 border border-white/10"
              }`}
            >
              {f === "alltime" ? "🌐 All Time" : "📅 Minggu Ini"}
            </button>
          ))}
        </div>

        {/* Sort tabs */}
        <div className="flex gap-2 mt-2">
          {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
            <button
              key={k}
              onClick={() => setSortKey(k)}
              className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${
                sortKey === k
                  ? "bg-white/15 text-white border border-white/20"
                  : "text-white/30 hover:text-white/60"
              }`}
            >
              {SORT_LABELS[k]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-40 gap-3">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              className="text-3xl"
            >
              🏆
            </motion.div>
            <div className="text-white/40 text-sm">Memuat ranking...</div>
          </div>
        ) : entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-white/40 text-sm gap-3">
            <div className="text-4xl">🏆</div>
            <div>Belum ada ranking — jadilah yang pertama!</div>
          </div>
        ) : (
          <div className="pb-4">
            {/* Top 3 Podium */}
            {top3.length >= 3 && (
              <div className="px-4 pt-4 pb-2">
                <div className="flex items-end justify-center gap-2 h-36">
                  {/* 2nd place */}
                  {top3[1] && (
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className={`flex-1 flex flex-col items-center p-2 rounded-2xl border bg-gradient-to-b ${PODIUM_BG[1]} h-28`}
                    >
                      {top3[1].photoURL ? (
                        <img src={top3[1].photoURL} className="w-9 h-9 rounded-full border border-white/20 object-cover mb-1" />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-base mb-1">👤</div>
                      )}
                      <div className="text-lg">🥈</div>
                      <div className="text-[10px] text-slate-300 font-bold truncate w-full text-center px-1">
                        {top3[1].displayName.split(" ")[0]}
                      </div>
                      <div className="text-[10px] text-white/40">{formatNumber(top3[1][sortKey] ?? 0)}</div>
                    </motion.div>
                  )}
                  {/* 1st place */}
                  {top3[0] && (
                    <motion.div
                      initial={{ opacity: 0, y: 40 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0 }}
                      className={`flex-1 flex flex-col items-center p-2 rounded-2xl border bg-gradient-to-b ${PODIUM_BG[0]} h-36`}
                    >
                      <motion.div
                        animate={{ y: [-2, 2, -2] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                      >
                        {top3[0].photoURL ? (
                          <img src={top3[0].photoURL} className="w-11 h-11 rounded-full border-2 border-yellow-400 object-cover mb-1" />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-yellow-800 flex items-center justify-center text-xl mb-1">👤</div>
                        )}
                      </motion.div>
                      <div className="text-xl">🥇</div>
                      <div className="text-[10px] text-yellow-300 font-black truncate w-full text-center px-1">
                        {top3[0].displayName.split(" ")[0]}
                      </div>
                      <div className="text-[10px] text-yellow-400 font-bold">{formatNumber(top3[0][sortKey] ?? 0)}</div>
                    </motion.div>
                  )}
                  {/* 3rd place */}
                  {top3[2] && (
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className={`flex-1 flex flex-col items-center p-2 rounded-2xl border bg-gradient-to-b ${PODIUM_BG[2]} h-24`}
                    >
                      {top3[2].photoURL ? (
                        <img src={top3[2].photoURL} className="w-9 h-9 rounded-full border border-white/20 object-cover mb-1" />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-amber-900 flex items-center justify-center text-base mb-1">👤</div>
                      )}
                      <div className="text-lg">🥉</div>
                      <div className="text-[10px] text-amber-400 font-bold truncate w-full text-center px-1">
                        {top3[2].displayName.split(" ")[0]}
                      </div>
                      <div className="text-[10px] text-white/40">{formatNumber(top3[2][sortKey] ?? 0)}</div>
                    </motion.div>
                  )}
                </div>
              </div>
            )}

            {/* Rest of rankings */}
            <div className="px-4 space-y-1.5 pt-2">
              {rest.map((e, i) => {
                const isMe = e.uid === user?.uid;
                return (
                  <motion.div
                    key={e.uid}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.025 }}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all ${
                      isMe
                        ? "border-purple-500/60 bg-purple-900/25 shadow-lg shadow-purple-900/20"
                        : "border-white/6 bg-white/3 hover:bg-white/5"
                    }`}
                  >
                    <div className="w-7 text-center font-black text-sm text-white/40">
                      #{e.rank}
                    </div>
                    {e.photoURL ? (
                      <img src={e.photoURL} alt="" className="w-8 h-8 rounded-full object-cover border border-white/15 shrink-0" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-purple-900/60 flex items-center justify-center text-sm shrink-0">👤</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className={`font-bold text-sm truncate ${isMe ? "text-purple-300" : "text-white/90"}`}>
                        {e.displayName}
                        {isMe && <span className="ml-1 text-[10px] text-purple-400 font-semibold">(Kamu)</span>}
                      </div>
                      <div className="text-white/35 text-[10px]">Lv.{e.level} · {formatNumber(e.monstersDefeated)} kills</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className={`font-black text-sm font-mono ${isMe ? "text-purple-300" : "text-white/80"}`}>
                        {formatNumber(e[sortKey] ?? 0)}
                      </div>
                      <div className="text-white/30 text-[9px] uppercase">{sortKey === "monstersDefeated" ? "kills" : sortKey}</div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
