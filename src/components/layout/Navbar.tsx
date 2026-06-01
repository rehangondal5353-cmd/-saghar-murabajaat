"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Leaf, Menu, Search, ShoppingCart, X } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { cn, whatsappLink } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="flex items-center gap-2"
      aria-label="Saghar Murabajaat — home"
    >
      <Leaf className="h-7 w-7 text-forest" strokeWidth={2.2} />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-2xl font-bold text-forest">
          Saghar
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber">
          Murabajaat
        </span>
      </span>
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { count, openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-30 w-full transition-all duration-200",
        scrolled
          ? "border-b border-line bg-white/80 shadow-soft backdrop-blur-md"
          : "border-b border-transparent bg-white"
      )}
    >
      <nav className="container-px mx-auto flex h-16 max-w-7xl items-center justify-between gap-4">
        <Logo />

        {/* Center links (desktop) */}
        <ul className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => {
            const active =
              l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={cn(
                    "text-sm font-medium transition-colors duration-200 hover:text-forest",
                    active ? "text-forest" : "text-ink"
                  )}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Right actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((s) => !s)}
            aria-label="Search"
            className="rounded-full p-2.5 text-ink transition-colors hover:bg-forest/5 hover:text-forest"
          >
            <Search className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Cart, ${count} items`}
            className="relative rounded-full p-2.5 text-ink transition-colors hover:bg-forest/5 hover:text-forest"
          >
            <ShoppingCart className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber px-1 text-[11px] font-bold text-white">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </button>

          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            className="hidden rounded-full p-2.5 text-[#1f9e4f] transition-colors hover:bg-[#25D366]/10 sm:inline-flex"
          >
            <WhatsAppIcon size={20} />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="rounded-full p-2.5 text-ink transition-colors hover:bg-forest/5 md:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </nav>

      {/* Search bar dropdown */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-line bg-white"
          >
            <form
              onSubmit={submitSearch}
              className="container-px mx-auto flex max-w-7xl items-center gap-2 py-3"
            >
              <Search className="h-5 w-5 text-muted" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for Muraba, Gulqand, Achar..."
                className="h-10 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
              />
              <button
                type="submit"
                className="rounded-lg bg-forest px-4 py-2 text-sm font-medium text-white hover:bg-forest-dark"
              >
                Search
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-ink/40 md:hidden"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="fixed inset-y-0 right-0 z-50 flex w-[82%] max-w-sm flex-col bg-white p-6 md:hidden"
            >
              <div className="flex items-center justify-between">
                <Logo onClick={() => setMobileOpen(false)} />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="rounded-full p-2 hover:bg-forest/5"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <ul className="mt-10 flex flex-col gap-1">
                {LINKS.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="block rounded-xl px-4 py-3 font-serif text-xl text-ink transition-colors hover:bg-cream hover:text-forest"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 font-medium text-white"
              >
                <WhatsAppIcon size={20} /> Order on WhatsApp
              </a>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
