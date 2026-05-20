import type { ReactNode } from "react";
import { useNotificationRealtime } from "../../hooks/useNotificationRealtime";

/** Subscribes to user notification socket events inside authenticated shells. */
export function RealtimeShell({ children }: { children: ReactNode }) {
  useNotificationRealtime(true);
  return children;
}
