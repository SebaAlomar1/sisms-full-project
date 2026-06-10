export type StatusCountRow = { status: string; count: number };
export type DayCountRow = { day: string; count: number };
export type TechnicianPerfRow = {
  technicianId: string;
  fullName: string;
  assigned: number;
  resolved: number;
};

export type DepartmentCountRow = {
  departmentId: number | null;
  code: string;
  nameAr: string;
  nameEn: string;
  sortOrder: number;
  count: number;
};

export type AdminDashboardPayload = {
  totalIncidents: number;
  slaBreaches: number;
  averageResolutionHours: number | null;
  technicianPerformance: TechnicianPerfRow[];
  byStatus: StatusCountRow[];
  trend14: DayCountRow[];
  byDepartment: DepartmentCountRow[];
};

export type RoleDashboardSummary = {
  scope: "employee" | "technician";
  totalIncidents: number;
  slaBreaches: number;
  averageResolutionHours: number | null;
  byStatus: StatusCountRow[];
  trend14: DayCountRow[];
};
