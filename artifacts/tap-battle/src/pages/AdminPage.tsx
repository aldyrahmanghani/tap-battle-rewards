import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { collection, query, orderBy, getDocs, doc, updateDoc, serverTimestamp, getDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import type { WithdrawRequest, WithdrawStatus } from "../types";
import { Link } from "wouter";

const STATUS_OPTIONS: WithdrawStatus[] = ["pending", "approved", "rejected", "paid"];
const STATUS_COLORS: Record<WithdrawStatus, string> = {
  pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/40",
  approved: "bg-blue-500/20 text-blue-400 border-blue-500/40",
  rejected: "bg-red-500/20 text-red-400 border-red-500/40",
  paid: "bg-green-500/20 text-green-400 border-green-500/40",
};

export default function AdminPage() {
  const { playerStats } = useAuth();
  const [requests, setRequests] = useState<WithdrawRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<WithdrawStatus | "all">("all");
  const [updating, setUpdating] = useState<string | null>(null);
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    loadRequests();
  }, []);

  async function loadRequests() {
    setLoading(true);
    try {
      const q = query(collection(db, "withdrawals"), orderBy("requestedAt", "desc"));
      const snap = await getDocs(q);
      setRequests(snap.docs.map((d) => ({ id: d.id, ...d.data() } as WithdrawRequest)));
    } catch {
      setRequests([]);
    }
    setLoading(false);
  }

  async function updateStatus(id: string, status: WithdrawStatus) {
    setUpdating(id);
    try {
      await updateDoc(doc(db, "withdrawals", id), {
        status,
        processedAt: Date.now(),
        adminNote: noteInputs[id] ?? "",
        updatedAt: serverTimestamp(),
      });
      setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status, adminNote: noteInputs[id] } : r)));
    } catch {}
    setUpdating(null);
  }

  if (!playerStats?.isAdmin) {
    return (
      <div className="flex flex-col flex-1 items-center justify-center bg-[#0a0618] text-white/50">
        <div className="text-4xl mb-3">🔒</div>
        <div>Admin access required</div>
        <Link href="/profile">
          <button className="mt-4 text-purple-400 text-sm underline">Go back</button>
        </Link>
      </div>
    );
  }

  const filtered = filterStatus === "all" ? requests : requests.filter((r) => r.status === filterStatus);

  const stats = {
    total: requests.length,
    pending: requests.filter((r) => r.status === "pending").length,
    approved: requests.filter((r) => r.status === "approved").length,
    paid: requests.filter((r) => r.status === "paid").length,
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden bg-[#0a0618]">
      <div className="px-4 pt-4 pb-3 border-b border-purple-900/30">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-xl font-black text-white">⚙️ Admin Panel</h1>
          <button onClick={loadRequests} className="text-purple-400 text-sm font-semibold">Refresh</button>
        </div>
        <div className="grid grid-cols-4 gap-2 mb-3">
          {[
            { label: "Total", value: stats.total, color: "text-white" },
            { label: "Pending", value: stats.pending, color: "text-yellow-400" },
            { label: "Approved", value: stats.approved, color: "text-blue-400" },
            { label: "Paid", value: stats.paid, color: "text-green-400" },
          ].map((s) => (
            <div key={s.label} className="text-center p-2 rounded-xl bg-white/4 border border-white/8">
              <div className={`text-lg font-black ${s.color}`}>{s.value}</div>
              <div className="text-white/40 text-[10px]">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {(["all", ...STATUS_OPTIONS] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all capitalize ${
                filterStatus === s ? "bg-purple-600 text-white" : "bg-white/5 text-white/50 border border-white/10"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {loading ? (
          <div className="text-center text-white/50 text-sm py-10 animate-pulse">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center text-white/40 text-sm py-10">No requests found</div>
        ) : (
          filtered.map((req) => (
            <div key={req.id} className="rounded-2xl border border-white/10 p-4 bg-white/3 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-white font-bold text-sm">{req.displayName}</div>
                  <div className="text-white/40 text-xs">{req.email}</div>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full border capitalize ${STATUS_COLORS[req.status]}`}>
                  {req.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="text-white/60">💰 <span className="text-yellow-400 font-bold">{req.coinAmount} coins</span></div>
                <div className="text-white/60">📱 <span className="text-white capitalize">{req.method}</span></div>
                <div className="text-white/60 col-span-2">👤 {req.fullName} · {req.walletNumber}</div>
                <div className="text-white/40 col-span-2">🕐 {new Date(req.requestedAt).toLocaleString()}</div>
              </div>

              {req.status === "pending" && (
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Admin note (optional)"
                    value={noteInputs[req.id] ?? ""}
                    onChange={(e) => setNoteInputs((n) => ({ ...n, [req.id]: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-purple-500/50"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => updateStatus(req.id, "approved")}
                      disabled={updating === req.id}
                      className="py-2 rounded-xl bg-blue-600/30 border border-blue-500/40 text-blue-400 text-xs font-bold"
                    >
                      Approve
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => updateStatus(req.id, "paid")}
                      disabled={updating === req.id}
                      className="py-2 rounded-xl bg-green-600/30 border border-green-500/40 text-green-400 text-xs font-bold"
                    >
                      Mark Paid
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => updateStatus(req.id, "rejected")}
                      disabled={updating === req.id}
                      className="py-2 rounded-xl bg-red-600/30 border border-red-500/40 text-red-400 text-xs font-bold"
                    >
                      Reject
                    </motion.button>
                  </div>
                </div>
              )}

              {req.status !== "pending" && req.adminNote && (
                <div className="text-xs text-white/40 italic">Note: {req.adminNote}</div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
