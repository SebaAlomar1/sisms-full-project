import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../axios";

export type SlaPolicy = {
  hoursHigh: number;
  hoursMedium: number;
  hoursLow: number;
  maxEscalationLevels: number;
  cooldownHours: number;
  updatedAt: string;
};

export function useSlaPolicy() {
  return useQuery({
    queryKey: ["slaPolicy"],
    queryFn: async () => {
      const { data } = await api.get<SlaPolicy>("/api/system/sla-policy");
      return data;
    },
  });
}

export function useUpdateSlaPolicy() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Omit<SlaPolicy, "updatedAt">) => {
      const { data } = await api.patch<SlaPolicy>("/api/system/sla-policy", payload);
      return data;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["slaPolicy"] }),
  });
}
