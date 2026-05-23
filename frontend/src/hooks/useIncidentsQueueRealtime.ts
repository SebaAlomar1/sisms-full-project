import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSocket } from "../socket/SocketProvider";

/** Refresh incident lists when assignment/status events arrive on the user channel. */
export function useIncidentsQueueRealtime(enabled = true) {
  const { socket, connected } = useSocket();
  const qc = useQueryClient();

  useEffect(() => {
    if (!enabled || !socket || !connected) return;

    const refresh = () => {
      void qc.invalidateQueries({ queryKey: ["incidents"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
    };

    socket.on("incident:updated", refresh);
    socket.on("incident:created", refresh);

    return () => {
      socket.off("incident:updated", refresh);
      socket.off("incident:created", refresh);
    };
  }, [socket, connected, enabled, qc]);
}
