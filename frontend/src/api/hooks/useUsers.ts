import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../axios";

export type TechnicianRow = {
  id: string;
  fullName: string;
  email: string;
  department: string;
};

export function useTechnicians(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["technicians"],
    queryFn: async () => {
      const { data } = await api.get<TechnicianRow[]>("/api/users/technicians");
      return data;
    },
    enabled: options?.enabled ?? true,
  });
}

export function useCreateTechnician() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { fullName: string; email: string; password: string; department: string }) => {
      const { data } = await api.post("/api/users/technicians", payload);
      return data;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["technicians"] }),
  });
}
