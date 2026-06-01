import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

// Chrome (sidebar/topbar) + the auth gate live in the (dashboard) route group
// layout. The login page sits outside that group, so it renders bare.
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
