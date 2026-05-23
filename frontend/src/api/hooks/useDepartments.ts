import { useQuery } from "@tanstack/react-query";
import { api } from "../axios";

export type ServiceDepartment = {
  id: number;
  code: string;
  nameAr: string;
  nameEn: string;
  sortOrder: number;
  defaultTechnician?: { id: string; fullName: string; email: string } | null;
};

export function useServiceDepartments() {
  return useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const { data } = await api.get<ServiceDepartment[]>("/api/departments");
      return data;
    },
  });
}

export function departmentLabel(
  dept: Pick<ServiceDepartment, "nameAr" | "nameEn">,
  language: string
): string {
  return language.startsWith("ar") ? dept.nameAr : dept.nameEn;
}
