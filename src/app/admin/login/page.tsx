"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Leaf, Lock, Mail } from "lucide-react";
import Button from "@/components/ui/Button";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password.");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  };

  return (
    <form onSubmit={onSubmit} className="w-full max-w-sm">
      <h1 className="font-serif text-3xl font-bold text-ink">Welcome Back</h1>
      <p className="mt-2 text-sm text-muted">
        Sign in to manage Saghar Murabajaat.
      </p>

      {error && (
        <p className="mt-5 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="mt-6 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">
            Email
          </span>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-line bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-forest"
              placeholder="admin@saghar.pk"
            />
          </div>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink">
            Password
          </span>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-line bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-forest"
              placeholder="••••••••"
            />
          </div>
        </label>
      </div>

      <Button type="submit" fullWidth size="lg" loading={loading} className="mt-6">
        Sign In
      </Button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between bg-gradient-to-br from-forest to-forest-dark p-12 text-white lg:flex">
        <div className="flex items-center gap-2">
          <Leaf className="h-7 w-7 text-honey" strokeWidth={2.2} />
          <span className="flex flex-col leading-none">
            <span className="font-serif text-2xl font-bold">Saghar</span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-honey">
              Murabajaat
            </span>
          </span>
        </div>
        <div>
          <h2 className="font-serif text-4xl font-bold leading-tight">
            Admin Panel
          </h2>
          <p className="mt-4 max-w-sm text-cream/80">
            Ancient Wisdom, Modern Wellness. Manage your products, orders, and
            customers — all in one place.
          </p>
        </div>
        <p className="text-xs text-cream/50">
          © {new Date().getFullYear()} Saghar Murabajaat
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-white px-6 py-12">
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
