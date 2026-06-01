import Link from "next/link";
import { Leaf } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <Leaf className="h-10 w-10 text-forest" strokeWidth={2} />
      <p className="mt-6 font-serif text-6xl font-bold text-forest">404</p>
      <h1 className="mt-2 font-serif text-2xl font-semibold text-ink">
        Page not found
      </h1>
      <p className="mt-2 max-w-sm text-sm text-muted">
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <div className="mt-8 flex gap-3">
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-xl bg-forest px-6 text-sm font-medium text-white transition-all hover:bg-forest-dark active:scale-[0.97]"
        >
          Back Home
        </Link>
        <Link
          href="/shop"
          className="inline-flex h-11 items-center rounded-xl border border-forest px-6 text-sm font-medium text-forest transition-all hover:bg-forest hover:text-white active:scale-[0.97]"
        >
          Shop
        </Link>
      </div>
    </div>
  );
}
