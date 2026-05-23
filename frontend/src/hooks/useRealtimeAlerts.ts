import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSocket } from "../socket/SocketProvider";
import { playNotificationSound } from "../utils/notificationSound";

export type ToastAlert = {
  id: string;
  message: string;
  incidentId?: number;
  type?: string;
};

type NotificationPayload = {
  message?: string;
  incidentId?: number;
  type?: string;
  sound?: boolean;
};

function shouldPlaySound(payload?: NotificationPayload): boolean {
  if (payload?.sound === false) return false;
  const t = payload?.type;
  return (
    t === "INCIDENT_CREATED" ||
    t === "ESCALATION" ||
    t === "SLA_WARNING" ||
    t === "STATUS_CHANGED" ||
    t === "ASSIGNED"
  );
}

/** Real-time notifications: invalidate caches, optional sound, toast banner. */
export function useRealtimeAlerts(enabled = true) {
  const { socket, connected } = useSocket();
  const qc = useQueryClient();
  const [toasts, setToasts] = useState<ToastAlert[]>([]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    if (!enabled || !socket || !connected) return;

    const invalidateAll = () => {
      void qc.invalidateQueries({ queryKey: ["notifications"] });
      void qc.invalidateQueries({ queryKey: ["incidents"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
    };

    const pushToast = (payload: NotificationPayload) => {
      if (!payload.message) return;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) =>
        [{ id, message: payload.message!, incidentId: payload.incidentId, type: payload.type }, ...prev].slice(0, 5)
      );
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((x) => x.id !== id));
      }, 8000);
    };

    const onNotification = (payload: NotificationPayload) => {
      invalidateAll();
      if (shouldPlaySound(payload)) playNotificationSound();
      pushToast(payload);
    };

    const onIncidentCreated = () => {
      invalidateAll();
    };

    const onIncidentUpdated = () => {
      invalidateAll();
    };

    socket.on("notification:new", onNotification);
    socket.on("incident:created", onIncidentCreated);
    socket.on("incident:updated", onIncidentUpdated);

    return () => {
      socket.off("notification:new", onNotification);
      socket.off("incident:created", onIncidentCreated);
      socket.off("incident:updated", onIncidentUpdated);
    };
  }, [socket, connected, enabled, qc]);

  return { toasts, dismissToast };
}
