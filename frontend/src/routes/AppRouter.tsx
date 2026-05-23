import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { PublicLayout } from "../components/layout/PublicLayout";
import { EmployeeLayout } from "../layouts/EmployeeLayout";
import { TechnicianLayout } from "../layouts/TechnicianLayout";
import { AdminLayout } from "../layouts/AdminLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { HomePage } from "../pages/HomePage";
import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";
import { EmployeeHomePage } from "../pages/employee/EmployeeHomePage";
import { ReportIncidentPage } from "../pages/employee/ReportIncidentPage";
import { TechnicianHomePage } from "../pages/technician/TechnicianHomePage";
import { TechnicianKbDraftPage } from "../pages/technician/TechnicianKbDraftPage";
import { AdminHomePage } from "../pages/admin/AdminHomePage";
import { AdminUsersPage } from "../pages/admin/AdminUsersPage";
import { AdminTechnicianCreatePage } from "../pages/admin/AdminTechnicianCreatePage";
import { AdminKbApprovalPage } from "../pages/admin/AdminKbApprovalPage";
import { AdminSlaSettingsPage } from "../pages/admin/AdminSlaSettingsPage";
import { AdminAuditLogsPage } from "../pages/admin/AdminAuditLogsPage";
import { IncidentsListPage } from "../pages/incidents/IncidentsListPage";
import { IncidentDetailPage } from "../pages/incidents/IncidentDetailPage";
import { KnowledgeSearchPage } from "../pages/knowledge/KnowledgeSearchPage";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="kb" element={<KnowledgeSearchPage showVisitorChrome />} />
        </Route>

        <Route element={<ProtectedRoute roles={["EMPLOYEE"]} />}>
          <Route path="/employee" element={<EmployeeLayout />}>
            <Route index element={<EmployeeHomePage />} />
            <Route path="report" element={<ReportIncidentPage />} />
            <Route path="incidents" element={<IncidentsListPage basePath="/employee" titleKey="incidents.titleMy" />} />
            <Route path="incidents/:id" element={<IncidentDetailPage listPath="/employee/incidents" />} />
            <Route path="knowledge" element={<KnowledgeSearchPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={["TECHNICIAN"]} />}>
          <Route path="/tech" element={<TechnicianLayout />}>
            <Route index element={<TechnicianHomePage />} />
            <Route path="incidents" element={<IncidentsListPage basePath="/tech" titleKey="incidents.titleTech" />} />
            <Route path="incidents/:id" element={<IncidentDetailPage listPath="/tech/incidents" />} />
            <Route path="kb/draft" element={<TechnicianKbDraftPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminHomePage />} />
            <Route path="incidents" element={<IncidentsListPage basePath="/admin" titleKey="incidents.titleAll" />} />
            <Route path="incidents/:id" element={<IncidentDetailPage listPath="/admin/incidents" adminIncidentTools />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="technicians" element={<Navigate to="/admin/users" replace />} />
            <Route path="technicians/new" element={<AdminTechnicianCreatePage />} />
            <Route path="audit" element={<AdminAuditLogsPage />} />
            <Route path="sla" element={<AdminSlaSettingsPage />} />
            <Route path="kb/approval" element={<AdminKbApprovalPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
