"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  ShoppingBag,
  User,
  X,
  Leaf,
} from "lucide-react";
import { cn } from "@/lib/utils";

type BadgeKey = "pending" | "messages";

const NAV: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  badge?: BadgeKey;
}[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: Package, badge: "pending" },
  { href: "/admin/products", label: "Products", icon: ShoppingBag },
  { href: "/admin/messages", label: "Messages", icon: Mail, badge: "messages" },
  { href: "/admin/account", label: "Account", icon: User },
];

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [counts, setCounts] = useState<Record<BadgeKey, number>>({
    pending: 0,
    messages: 0,
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  // Login page renders bare (no chrome).
  const isLogin = pathname === "/admin/login";

  useEffect(() => {
    if (isLogin) return;
    let active = true;
    Promise.all([
      fetch("/api/orders?status=pending")
        .then((r) => (r.ok ? r.json() : { orders: [] }))
        .then((d) => (d.orders ?? []).length)
        .catch(() => 0),
      fetch("/api/contact")
        .then((r) => (r.ok ? r.json() : { messages: [] }))
        .then((d) => (d.messages ?? []).filter((m: { read: boolean }) => !m.read).length)
        .catch(() => 0),
    ]).then(([pending, messages]) => {
      if (active) setCounts({ pending, messages });
    });
    return () => {
      active = false;
    };
  }, [isLogin, pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (isLogin) return <>{children}</>;

  const title =
    NAV.find((n) =>
      n.exact ? pathname === n.href : pathname.startsWith(n.href)
    )?.label ?? "Admin";

  const Sidebar = (
    <div className="flex h-full flex-col bg-forest text-cream">
      <div className="flex items-center gap-2 px-6 py-5">
        <Leaf className="h-6 w-6 text-honey" strokeWidth={2.2} />
        <span className="flex flex-col leading-none">
          <span className="font-serif text-xl font-bold text-white">Saghar</span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-honey">
            Admin
          </span>
        </span>
      </div>

      <nav className="mt-4 flex-1 space-y-1 px-3">
        {NAV.map((n) => {
          const active = n.exact
            ? pathname === n.href
            : pathname.startsWith(n.href);
          const Icon = n.icon;
          const badgeCount = n.badge ? counts[n.badge] : 0;
          return (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-white/15 text-white"
                  : "text-cream/80 hover:bg-white/10 hover:text-white"
              )}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-5 w-5" /> {n.label}
              </span>
              {n.badge && badgeCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-[11px] font-bold text-white">
                  {badgeCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/admin/login" })}
        className="m-3 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-cream/80 transition-colors hover:bg-white/10 hover:text-white"
      >
        <LogOut className="h-5 w-5" /> Sign Out
      </button>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cream">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 lg:block">{Sidebar}</aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-60 lg:hidden">
            <div className="relative h-full">
              {Sidebar}
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-5 text-white/80"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </aside>
        </>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="flex h-16 items-center justify-between border-b border-line bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 hover:bg-cream lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-serif text-xl font-semibold text-ink">
              {title}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-ink">
                {session?.user?.name ?? "Admin"}
              </p>
              <p className="text-xs text-muted">{session?.user?.email}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-sm font-semibold text-white">
              {(session?.user?.name ?? "A").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
