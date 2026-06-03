import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNotifications, type AppNotification, type NotifType } from "../../context/NotificationContext";

const TYPE_STYLES: Record<NotifType, { bg: string; border: string; icon: string }> = {
  withdraw_approved: {
    bg: "from-green-900/90 to-emerald-900/80",
    border: "border-green-500/60",
    icon: "✅",
  },
  withdraw_rejected: {
    bg: "from-red-900/90 to-rose-900/80",
    border: "border-red-500/60",
    icon: "❌",
  },
  withdraw_paid: {
    bg: "from-yellow-900/90 to-amber-900/80",
    border: "border-yellow-500/60",
    icon: "💸",
  },
  info: {
    bg: "from-purple-900/90 to-violet-900/80",
    border: "border-purple-500/60",
    icon: "ℹ️",
  },
};

const TOAST_DURATION = 4500;

interface ToastItem {
  notif: AppNotification;
  visible: boolean;
}

export default function ToastNotification() {
  const { notifications, markRead } = useNotifications();
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const seenIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    const unread = notifications.filter((n) => !n.read && !seenIds.current.has(n.id));
    if (unread.length === 0) return;

    unread.forEach((notif) => {
      seenIds.current.add(notif.id);
      setToasts((prev) => [...prev, { notif, visible: true }]);

      setTimeout(() => {
        setToasts((prev) =>
          prev.map((t) => (t.notif.id === notif.id ? { ...t, visible: false } : t))
        );
        markRead(notif.id);
      }, TOAST_DURATION);

      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.notif.id !== notif.id));
      }, TOAST_DURATION + 400);
    });
  }, [notifications, markRead]);

  return (
    <div className="fixed top-16 right-2 z-[100] flex flex-col gap-2 pointer-events-none max-w-[280px]">
      <AnimatePresence>
        {toasts
          .filter((t) => t.visible)
          .map(({ notif }) => {
            const style = TYPE_STYLES[notif.type];
            return (
              <motion.div
                key={notif.id}
                initial={{ x: 120, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 120, opacity: 0 }}
                transition={{ type: "spring", bounce: 0.3, duration: 0.35 }}
                className={`bg-gradient-to-br ${style.bg} border ${style.border} rounded-2xl px-3 py-2.5 shadow-xl pointer-events-auto`}
              >
                <div className="flex items-start gap-2">
                  <span className="text-xl shrink-0 mt-0.5">{style.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-bold text-xs leading-snug">{notif.title}</div>
                    <div className="text-white/70 text-[11px] mt-0.5 leading-snug">{notif.body}</div>
                  </div>
                </div>
                <motion.div
                  className="mt-2 h-0.5 rounded-full origin-left bg-white/20"
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: TOAST_DURATION / 1000, ease: "linear" }}
                />
              </motion.div>
            );
          })}
      </AnimatePresence>
    </div>
  );
}
