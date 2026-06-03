import { motion, AnimatePresence } from "framer-motion";
import { useNotifications, type NotifType } from "../../context/NotificationContext";

const TYPE_STYLES: Record<NotifType, { icon: string; dot: string }> = {
  withdraw_approved: { icon: "✅", dot: "bg-green-500" },
  withdraw_rejected: { icon: "❌", dot: "bg-red-500" },
  withdraw_paid: { icon: "💸", dot: "bg-yellow-500" },
  info: { icon: "ℹ️", dot: "bg-purple-500" },
};

function formatTimeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (days > 0) return `${days}h lalu`;
  if (hours > 0) return `${hours} jam lalu`;
  if (mins > 0) return `${mins} menit lalu`;
  return "Baru saja";
}

export default function NotificationPanel() {
  const { notifications, panelOpen, closePanel, markAllRead, clearAll } = useNotifications();

  return (
    <AnimatePresence>
      {panelOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-[70] bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closePanel}
          />
          <motion.div
            className="fixed top-0 right-0 z-[80] h-full w-full max-w-xs bg-[#0d0720] border-l border-purple-900/50 flex flex-col shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", bounce: 0, duration: 0.35 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-4 border-b border-purple-900/30">
              <div>
                <div className="text-white font-black text-base">🔔 Notifikasi</div>
                <div className="text-white/40 text-xs mt-0.5">{notifications.length} total</div>
              </div>
              <div className="flex items-center gap-2">
                {notifications.some((n) => !n.read) && (
                  <button
                    onClick={markAllRead}
                    className="text-[11px] text-purple-400 font-semibold hover:text-purple-300 transition"
                  >
                    Baca semua
                  </button>
                )}
                <button
                  onClick={closePanel}
                  className="w-7 h-7 rounded-full bg-white/8 text-white/60 flex items-center justify-center hover:bg-white/15 transition text-sm"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-white/30 text-sm">
                  <div className="text-4xl mb-3">🔕</div>
                  <div>Belum ada notifikasi</div>
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {notifications.map((notif) => {
                    const style = TYPE_STYLES[notif.type];
                    return (
                      <motion.div
                        key={notif.id}
                        layout
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`px-4 py-3 flex items-start gap-3 transition-colors ${
                          !notif.read ? "bg-purple-900/15" : "bg-transparent"
                        }`}
                      >
                        <div className="relative shrink-0 mt-0.5">
                          <span className="text-2xl">{style.icon}</span>
                          {!notif.read && (
                            <span className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ${style.dot} border border-[#0d0720]`} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className={`text-sm font-bold leading-snug ${notif.read ? "text-white/70" : "text-white"}`}>
                            {notif.title}
                          </div>
                          <div className="text-white/50 text-xs mt-0.5 leading-relaxed">{notif.body}</div>
                          <div className="text-white/25 text-[10px] mt-1">{formatTimeAgo(notif.createdAt)}</div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="px-4 py-3 border-t border-white/5">
                <button
                  onClick={clearAll}
                  className="w-full py-2 rounded-xl border border-white/10 text-white/40 text-xs font-semibold hover:bg-white/5 transition"
                >
                  Hapus semua notifikasi
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
