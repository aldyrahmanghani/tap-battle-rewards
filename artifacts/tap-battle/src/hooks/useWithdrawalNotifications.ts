import { useEffect, useRef } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db, firebaseConfigured } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";
import type { WithdrawRequest, WithdrawStatus } from "../types";

const STATUS_NOTIF: Record<
  WithdrawStatus,
  { title: string; body: (amount: number) => string; type: "withdraw_approved" | "withdraw_rejected" | "withdraw_paid" | "info" } | null
> = {
  pending: null,
  approved: {
    type: "withdraw_approved",
    title: "✅ Penarikan Disetujui!",
    body: (amount) => `${amount.toLocaleString("id-ID")} koin kamu telah disetujui dan sedang diproses.`,
  },
  rejected: {
    type: "withdraw_rejected",
    title: "❌ Penarikan Ditolak",
    body: (amount) => `Penarikan ${amount.toLocaleString("id-ID")} koin ditolak. Cek catatan admin.`,
  },
  paid: {
    type: "withdraw_paid",
    title: "💸 Dana Terkirim!",
    body: (amount) => `${amount.toLocaleString("id-ID")} koin berhasil dicairkan ke dompetmu!`,
  },
};

export function useWithdrawalNotifications() {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const prevStatuses = useRef<Map<string, WithdrawStatus>>(new Map());
  const initialLoadDone = useRef(false);

  useEffect(() => {
    if (!user || !firebaseConfigured) return;

    const q = query(collection(db, "withdrawals"), where("uid", "==", user.uid));

    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!initialLoadDone.current) {
          snap.docs.forEach((doc) => {
            const data = doc.data() as WithdrawRequest;
            prevStatuses.current.set(doc.id, data.status);
          });
          initialLoadDone.current = true;
          return;
        }

        snap.docChanges().forEach((change) => {
          if (change.type === "modified" || change.type === "added") {
            const data = change.doc.data() as WithdrawRequest;
            const prevStatus = prevStatuses.current.get(change.doc.id);

            if (prevStatus !== data.status) {
              const notifDef = STATUS_NOTIF[data.status];
              if (notifDef) {
                addNotification({
                  type: notifDef.type,
                  title: notifDef.title,
                  body: notifDef.body(data.coinAmount),
                  meta: { withdrawId: change.doc.id, coinAmount: data.coinAmount },
                });
              }
              prevStatuses.current.set(change.doc.id, data.status);
            }
          }
        });
      },
      (err) => {
        console.warn("Withdrawal notifications unavailable:", err.code);
      }
    );

    return () => {
      unsub();
      initialLoadDone.current = false;
      prevStatuses.current.clear();
    };
  }, [user?.uid, addNotification]);
}
