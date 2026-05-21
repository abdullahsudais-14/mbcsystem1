import { EmployeePortalLayout } from "@/components/employee-portal/EmployeePortalLayout";

export const dynamic = "force-dynamic";

export default function EmployeeRouteGroupLayout({ children }: { children: React.ReactNode }) {
  return <EmployeePortalLayout>{children}</EmployeePortalLayout>;
}
