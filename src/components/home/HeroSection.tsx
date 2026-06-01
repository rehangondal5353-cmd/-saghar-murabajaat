"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Leaf } from "lucide-react";

const TRUST = ["100% Natural", "No Preservatives", "Fast Delivery"];

export default function HeroSection() {
  return (
    <section className="leaf-motif relative overflow-hidden bg-white">
      <div className="container-px mx-auto grid min-h-[88vh] max-w-7xl items-center gap-12 py-16 lg:grid-cols-[55%_45%] lg:py-0">
        {/* Left */}
        <div className="max-w-xl">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-forest/20 bg-forest/5 px-4 py-1.5 text-xs font-medium text-forest"
          >
            <Leaf className="h-3.5 w-3.5" /> Ancient Wisdom · Modern Wellness
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="mt-5 font-serif text-5xl font-bold leading-[1.05] text-ink sm:text-6xl lg:text-7xl"
          >
            Nature&apos;s Finest
            <span className="block text-forest">Herbal Preserves</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="mt-6 max-w-md text-lg leading-relaxed text-muted"
          >
            Handcrafted traditional Muraba and Gulqand using centuries-old Unani
            recipes. Pure ingredients. Powerful results.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <Link
              href="/shop"
              className="inline-flex h-13 items-center justify-center rounded-xl bg-forest px-8 py-3.5 text-base font-medium text-white shadow-sm transition-colors duration-200 hover:bg-forest-dark"
            >
              Shop Now
            </Link>
            <Link
              href="/about"
              className="inline-flex h-13 items-center justify-center rounded-xl border border-forest px-8 py-3.5 text-base font-medium text-forest transition-colors duration-200 hover:bg-forest hover:text-white"
            >
              Our Story
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted"
          >
            {TRUST.map((t) => (
              <span key={t} className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-forest" /> {t}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Right */}
        <div className="relative flex items-center justify-center">
          {/* Soft green circle */}
          <div className="absolute aspect-square w-[110%] max-w-[520px] rounded-full bg-gradient-to-br from-forest/15 via-honey/10 to-amber/10 blur-[2px]" />

          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="relative aspect-square w-full max-w-[400px]"
          >
            <div className="flex h-full w-full items-center justify-center rounded-[2rem] bg-gradient-to-br from-cream to-white shadow-soft-lg ring-1 ring-line">
              <span className="text-[8rem]" aria-hidden="true">
                🍯
              </span>
            </div>

            {/* Rating badge */}
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -right-3 top-6 rounded-2xl bg-white px-4 py-3 shadow-soft-lg ring-1 ring-line"
            >
              <p className="text-sm font-bold text-ink">⭐ 4.9 / 5</p>
              <p className="text-[11px] text-muted">Rating</p>
            </motion.div>

            {/* Customers badge */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -left-4 bottom-8 rounded-2xl bg-white px-4 py-3 shadow-soft-lg ring-1 ring-line"
            >
              <p className="text-sm font-bold text-forest">500+</p>
              <p className="text-[11px] text-muted">Happy Customers</p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
