import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../axios";

export type IncidentsListFilters = {
  status?: string;
  priority?: string;
  categoryId?: number;
  sort?: "newest" | "oldest" | "priority";
};

export type IncidentsPagedParams = IncidentsListFilters & {
  page: number;
  pageSize: number;
};

export type IncidentsPagedResult<T = unknown> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};

/** Full list (legacy — prefer useIncidentsRecent on dashboards). */
export function useIncidents(filters?: IncidentsListFilters) {
  return useQuery({
    queryKey: ["incidents", filters],
    queryFn: async () => {
      const { data } = await api.get("/api/incidents", { params: filters });
      return data as unknown[];
    },
  });
}

/** Recent incidents for dashboard widgets. */
export function useIncidentsRecent<T = unknown>(limit = 8) {
  return useQuery({
    queryKey: ["incidents", "recent", limit],
    queryFn: async () => {
      const { data } = await api.get<T[]>("/api/incidents/recent", { params: { limit } });
      return data;
    },
  });
}

/** Paginated list for incident table pages. */
export function useIncidentsPaged<T = unknown>(params: IncidentsPagedParams) {
  return useQuery({
    queryKey: ["incidents", "paged", params],
    queryFn: async () => {
      const { data } = await api.get("/api/incidents", { params });
      return data as IncidentsPagedResult<T>;
    },
    placeholderData: (prev) => prev,
  });
}

export function useIncidentDetail(id: number | null) {
  return useQuery({
    queryKey: ["incident", id],
    enabled: id != null,
    queryFn: async () => {
      const { data } = await api.get(`/api/incidents/${id}`);
      return data as IncidentDetailResponse;
    },
  });
}

export type IncidentDetailResponse = {
  incident: Record<string, unknown> & {
    id: number;
    title: string;
    status: string;
    priority: string;
    description: string;
    location: string;
    technician?: { id: string; fullName: string; email: string } | null;
    creator: { id: string; fullName: string; email: string };
  };
  timeline: Array<
    | {
        type: "COMMENT";
        at: string;
        payload: { commentText: string; user: { fullName: string } };
      }
    | {
        type: "AUDIT";
        at: string;
        payload: {
          action: string;
          oldValue?: string | null;
          newValue?: string | null;
          actor: { fullName: string };
        };
      }
  >;
};

export function useCreateIncident() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      title: string;
      description: string;
      location: string;
    }) => {
      const { data } = await api.post("/api/incidents", payload);
      return data;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["incidents"] }),
  });
}

export function usePostComment(incidentId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (text: string) => {
      const { data } = await api.post(`/api/incidents/${incidentId}/comments`, { text });
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["incident", incidentId] });
    },
  });
}

export function useUpdateIncidentStatus(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { status: string; resolutionSummary?: string }) => {
      const { data } = await api.patch(`/api/incidents/${id}/status`, payload);
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["incidents"] });
      void qc.invalidateQueries({ queryKey: ["incident", id] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
    },
  });
}

export function useAssignIncident(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (technicianId: string) => {
      const { data } = await api.patch(`/api/incidents/${id}/assign`, { technicianId });
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["incidents"] });
      void qc.invalidateQueries({ queryKey: ["incident", id] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
    },
  });
}

export function useApproveIncident(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { serviceDepartmentId: number }) => {
      const { data } = await api.post(`/api/incidents/${id}/approve`, payload);
      return data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["incidents"] });
      void qc.invalidateQueries({ queryKey: ["incident", id] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["dashboardSummary"] });
    },
  });
}
