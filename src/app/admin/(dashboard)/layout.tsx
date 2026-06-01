import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import AdminShell from "@/components/admin/AdminShell";

/**
 * Server-side gate for every protected admin page (defense-in-depth on top of
 * the edge middleware). If there is no valid admin session, the request is
 * redirected to the login page before any admin UI is rendered — so visiting
 * an /admin URL directly can never expose the dashboard.
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/admin/login");
  }

  return <AdminShell>{children}</AdminShell>;
}
