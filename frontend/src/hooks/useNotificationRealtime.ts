import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSocket } from "../socket/SocketProvider";

/** Refresh notifications (and dashboards) when server pushes `notification:new`. */
export function useNotificationRealtime(enabled = true) {
  const { socket, connected } = useSocket();
  const qc = useQueryClient();

  useEffect(() => {
    if (!enabled || !socket || !connected) return;

    const onNew = () => {
      void qc.invalidateQueries({ queryKey: ["notifications"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
    };

    socket.on("notification:new", onNew);
    return () => {
      socket.off("notification:new", onNew);
    };
  }, [socket, connected, enabled, qc]);
}
