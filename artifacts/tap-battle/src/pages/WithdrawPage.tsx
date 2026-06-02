import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { collection, addDoc, query, where, orderBy, getDocs, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import { useGame } from "../context/GameContext";
import type { WithdrawRequest, WithdrawMethod, WithdrawStatus } from "../types";
import { getTodayDateString } from "../data/missions";

const METHODS: { id: WithdrawMethod; label: string; emoji: string }[] = [
  { id: "dana", label: "DANA", emoji: "💙" },
  { id: "ovo", label: "OVO", emoji: "💜" },
  { id: "gopay", label: "GoPay", emoji: "💚" },
  { id: "shopeepay", label: "ShopeePay", emoji: "🧡" },
];

const STATUS_COLORS: Record<WithdrawStatus, string> = {
  pending: "text-yellow-400",
  approved: "text-blue-400",
  rejected: "text-red-400",
  paid: "text-green-400",
};

const DAILY_COIN_CAP = 50;
const MIN_LEVEL = 20;
const MIN_COINS = 100;
const COOLDOWN_DAYS = 7;

export default function WithdrawPage() {
  const { playerStats, updatePlayerStats } = useAuth();
  const { state } = useGame();
  const [tab, setTab] = useState<"request" | "history">("request");
  const [form, setForm] = useState({ fullName: "", walletNumber: "", method: "dana" as WithdrawMethod, coinAmount: 100 });
  const [submitting, setSubmitting] = useState(false);
  const [history, setHistory] = useState<WithdrawRequest[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (tab === "history" && playerStats) loadHistory();
  }, [tab, playerStats]);

  async function loadHistory() {
    if (!playerStats) return;
    try {
      const q = query(
        collection(db, "withdrawals"),
        where("uid", "==", playerStats.uid),
        orderBy("requestedAt", "desc")
      );
      const snap = await getDocs(q);
      setHistory(snap.docs.map((d) => ({ id: d.id, ...d.data() } as WithdrawRequest)));
    } catch {
      setHistory([]);
    }
  }

  function validateRequest(): string | null {
    const p = playerStats;
    if (!p) return "Not signed in.";
    if (p.level < MIN_LEVEL) return `Minimum level ${MIN_LEVEL} required (you are level ${p.level}).`;
    if (p.coins < MIN_COINS) return `Minimum ${MIN_COINS} coins required (you have ${p.coins}).`;
    if (form.coinAmount < MIN_COINS) return `Minimum withdrawal is ${MIN_COINS} coins.`;
    if (form.coinAmount > p.coins) return `You only have ${p.coins} coins.`;
    const today = getTodayDateString();
    if (p.dailyCoinDate === today && (p.dailyCoinsEarned ?? 0) < 10) return "Daily coin activity requirement not met.";
    if (p.lastWithdrawDate) {
      const diff = (Date.now() - new Date(p.lastWithdrawDate).getTime()) / (1000 * 60 * 60 * 24);
      if (diff < COOLDOWN_DAYS) return `Cooldown: ${Math.ceil(COOLDOWN_DAYS - diff)} days remaining.`;
    }
    if (!form.fullName.trim()) return "Full name is required.";
    if (!form.walletNumber.trim()) return "Wallet number is required.";
    return null;
  }

  async function handleSubmit() {
    const err = validateRequest();
    if (err) { setError(err); return; }
    if (!playerStats) return;
    setSubmitting(true);
    setError("");
    try {
      const req: Omit<WithdrawRequest, "id"> = {
        uid: playerStats.uid,
        displayName: playerStats.displayName,
        email: playerStats.email ?? "",
        fullName: form.fullName.trim(),
        walletNumber: form.walletNumber.trim(),
        method: form.method,
        coinAmount: form.coinAmount,
        status: "pending",
        requestedAt: Date.now(),
      };
      await addDoc(collection(db, "withdrawals"), req);
      await updatePlayerStats({
        coins: playerStats.coins - form.coinAmount,
        lastWithdrawDate: getTodayDateString(),
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      setForm({ fullName: "", walletNumber: "", method: "dana", coinAmount: 100 });
    } catch {
      setError("Failed to submit request. Please try again.");
    }
    setSubmitting(false);
  }

  const coins = playerStats?.coins ?? state.player.coins;
  const level = playerStats?.level ?? state.player.level;

  const requirements = [
    { label: "Google Account", met: !!playerStats, icon: "🔐" },
    { label: `Level ≥ ${MIN_LEVEL}`, met: level >= MIN_LEVEL, icon: "⚡" },
    { label: `≥ ${MIN_COINS} Coins`, met: coins >= MIN_COINS, icon: "💰" },
    { label: `7-day cooldown`, met: !playerStats?.lastWithdrawDate || (Date.now() - new Date(playerStats.lastWithdrawDate).getTime()) / 86400000 >= COOLDOWN_DAYS, icon: "⏱️" },
  ];

  return (
    <div className="flex flex-col flex-1 overflow-hidden bg-[#0a0618]">
      <div className="px-4 pt-4 pb-3 border-b border-purple-900/30">
        <h1 className="text-xl font-black text-white">💸 Withdrawal</h1>
        <div className="flex gap-2 mt-3">
          {(["request", "history"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all capitalize ${
                tab === t ? "bg-purple-600 text-white" : "bg-white/5 text-white/50 border border-white/10"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        {tab === "request" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {requirements.map((r) => (
                <div key={r.label} className={`flex items-center gap-2 p-2.5 rounded-xl border ${r.met ? "border-green-700/40 bg-green-900/10" : "border-red-700/40 bg-red-900/10"}`}>
                  <span>{r.icon}</span>
                  <div>
                    <div className={`text-xs font-semibold ${r.met ? "text-green-400" : "text-red-400"}`}>{r.met ? "✓" : "✗"} {r.label}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-white/4 border border-white/10 text-xs text-white/60">
              💰 Your coins: <span className="text-yellow-400 font-bold">{coins}</span>
              <span className="mx-2">·</span>
              📊 Level: <span className="text-purple-300 font-bold">{level}</span>
            </div>

            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-xl bg-green-900/30 border border-green-700/40 text-green-400 text-sm font-semibold text-center"
              >
                ✅ Withdrawal request submitted! Pending review.
              </motion.div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-red-900/30 border border-red-700/40 text-red-400 text-sm">
                ⚠️ {error}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="text-xs text-white/60 font-semibold mb-1.5 block">Full Name</label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                  placeholder="Your full name"
                  className="w-full px-3 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-purple-500/60"
                />
              </div>

              <div>
                <label className="text-xs text-white/60 font-semibold mb-1.5 block">Wallet Method</label>
                <div className="grid grid-cols-4 gap-2">
                  {METHODS.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setForm((f) => ({ ...f, method: m.id }))}
                      className={`p-2 rounded-xl border text-center transition-all ${
                        form.method === m.id
                          ? "border-purple-500 bg-purple-600/20"
                          : "border-white/10 bg-white/3"
                      }`}
                    >
                      <div className="text-xl">{m.emoji}</div>
                      <div className="text-[10px] text-white/70 font-semibold mt-0.5">{m.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-white/60 font-semibold mb-1.5 block">Wallet Number</label>
                <input
                  type="text"
                  value={form.walletNumber}
                  onChange={(e) => setForm((f) => ({ ...f, walletNumber: e.target.value }))}
                  placeholder="08xxxxxxxxxx"
                  className="w-full px-3 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-purple-500/60"
                />
              </div>

              <div>
                <label className="text-xs text-white/60 font-semibold mb-1.5 block">Coin Amount (min {MIN_COINS})</label>
                <input
                  type="number"
                  value={form.coinAmount}
                  onChange={(e) => setForm((f) => ({ ...f, coinAmount: Math.max(MIN_COINS, parseInt(e.target.value) || MIN_COINS) }))}
                  min={MIN_COINS}
                  max={coins}
                  className="w-full px-3 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500/60"
                />
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleSubmit}
              disabled={submitting || requirements.some((r) => !r.met)}
              className={`w-full py-3.5 rounded-xl font-black text-sm transition ${
                submitting || requirements.some((r) => !r.met)
                  ? "bg-white/10 text-white/30 cursor-not-allowed"
                  : "bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg"
              }`}
            >
              {submitting ? "Submitting..." : "SUBMIT REQUEST"}
            </motion.button>

            <p className="text-xs text-white/30 text-center">
              Requests are manually reviewed. Processing takes 1-5 business days.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-white/40 text-sm">
                <div className="text-4xl mb-3">📋</div>
                <div>No withdrawal requests yet</div>
              </div>
            ) : (
              history.map((req) => (
                <div key={req.id} className="p-4 rounded-2xl border border-white/8 bg-white/3">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="text-white font-bold text-sm">{req.coinAmount} Coins</div>
                      <div className="text-white/50 text-xs capitalize">{req.method} · {req.walletNumber}</div>
                    </div>
                    <span className={`text-xs font-bold capitalize ${STATUS_COLORS[req.status]}`}>
                      {req.status}
                    </span>
                  </div>
                  <div className="text-white/30 text-xs">{new Date(req.requestedAt).toLocaleDateString()}</div>
                  {req.adminNote && (
                    <div className="mt-2 text-xs text-white/50 italic">Note: {req.adminNote}</div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
