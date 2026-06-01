"use client";

import { signOut, useSession } from "next-auth/react";
import { LogOut, Mail, User } from "lucide-react";
import Button from "@/components/ui/Button";

export default function AdminAccountPage() {
  const { data: session } = useSession();

  return (
    <div className="max-w-lg space-y-5">
      <div className="rounded-2xl border border-line bg-white p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-forest text-2xl font-bold text-white">
            {(session?.user?.name ?? "A").charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-serif text-xl font-semibold text-ink">
              {session?.user?.name ?? "Admin"}
            </p>
            <p className="text-sm text-muted">Store Administrator</p>
          </div>
        </div>

        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex items-center gap-3">
            <User className="h-4 w-4 text-muted" />
            <span className="text-ink">{session?.user?.name ?? "—"}</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-muted" />
            <span className="text-ink">{session?.user?.email ?? "—"}</span>
          </div>
        </dl>
      </div>

      <Button
        variant="outline"
        onClick={() => signOut({ callbackUrl: "/admin/login" })}
      >
        <LogOut className="h-4 w-4" /> Sign Out
      </Button>
    </div>
  );
}
