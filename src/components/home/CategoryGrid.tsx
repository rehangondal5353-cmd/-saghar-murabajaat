"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const CATEGORIES = [
  {
    slug: "muraba",
    name: "Muraba",
    blurb: "Traditional Fruit Preserves",
    emoji: "🍎",
    gradient: "from-amber/15 to-honey/20",
  },
  {
    slug: "gulqand",
    name: "Gulqand",
    blurb: "Rose Petal Preserve",
    emoji: "🌹",
    gradient: "from-rose-100 to-pink-100",
  },
  {
    slug: "achar",
    name: "Achar",
    blurb: "Traditional Pickles",
    emoji: "🥒",
    gradient: "from-forest/15 to-forest/5",
  },
  {
    slug: "sharbat",
    name: "Sharbat",
    blurb: "Herbal Syrups",
    emoji: "🌼",
    gradient: "from-honey/25 to-yellow-100",
  },
];

export default function CategoryGrid() {
  return (
    <section className="section bg-white">
      <div className="container-px mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-3xl font-bold text-ink sm:text-4xl">
            Shop by Category
          </h2>
          <p className="mt-3 text-muted">
            Explore our range of traditional health preserves
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {CATEGORIES.map((cat, i) => (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
            >
              <Link
                href={`/shop/${cat.slug}`}
                className={`group flex h-full flex-col items-start rounded-2xl bg-gradient-to-br ${cat.gradient} p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-soft-lg`}
              >
                <span className="text-5xl" aria-hidden="true">
                  {cat.emoji}
                </span>
                <h3 className="mt-5 font-serif text-xl font-semibold text-ink">
                  {cat.name}
                </h3>
                <p className="mt-1 text-sm text-ink/60">{cat.blurb}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-forest transition-transform group-hover:gap-2">
                  Shop {cat.name}
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
