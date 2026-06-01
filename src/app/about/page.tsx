import type { Metadata } from "next";
import Link from "next/link";
import { Leaf, HeartHandshake, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "Saghar Murabajaat brings ancient Unani wisdom to modern wellness — pure, handcrafted herbal preserves made the traditional way.",
};

const STORY = [
  {
    title: "Ancient Recipes, Modern Standards",
    body: "Every jar of Saghar begins with recipes refined over centuries of Unani practice. We honour those methods while preparing each batch in clean, careful conditions — so tradition and quality live in the same spoonful.",
    emoji: "🏺",
  },
  {
    title: "Why We Started Saghar",
    body: "We grew tired of market preserves loaded with artificial colours, flavours and preservatives. Saghar was born from a simple belief: real health food should contain only what nature provides — nothing more.",
    emoji: "🌱",
  },
  {
    title: "Our Promise to You",
    body: "Pure ingredients, honest labels, and preserves we are proud to serve our own families. From our kitchen to your home, every order is packed with care and delivered safely across Pakistan.",
    emoji: "🤝",
  },
];

const VALUES = [
  {
    icon: Leaf,
    title: "Purity First",
    text: "No artificial additives — ever. Only natural ingredients and traditional sweeteners.",
  },
  {
    icon: Sparkles,
    title: "Authentic Craft",
    text: "Time-honoured Unani recipes, prepared the way they were meant to be.",
  },
  {
    icon: HeartHandshake,
    title: "Customer Trust",
    text: "Hassle-free returns and a satisfaction guarantee on every single order.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-br from-forest to-forest-dark py-20 text-center text-white">
        <div className="container-px mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-honey">
            <Leaf className="h-3.5 w-3.5" /> Ancient Wisdom · Modern Wellness
          </span>
          <h1 className="mt-5 font-serif text-4xl font-bold sm:text-5xl">
            Our Story
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-cream/85">
            Reviving the healing traditions of Unani medicine — one pure,
            handcrafted preserve at a time.
          </p>
        </div>
      </section>

      {/* Story sections */}
      <section className="section">
        <div className="container-px mx-auto max-w-5xl space-y-16">
          {STORY.map((s, i) => (
            <div
              key={s.title}
              className={`grid items-center gap-8 md:grid-cols-2 ${
                i % 2 === 1 ? "md:[&>*:first-child]:order-2" : ""
              }`}
            >
              <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-gradient-to-br from-cream to-honey/10 text-7xl shadow-soft">
                {s.emoji}
              </div>
              <div>
                <h2 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
                  {s.title}
                </h2>
                <p className="mt-4 leading-relaxed text-muted">{s.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Mission */}
      <section className="container-px mx-auto max-w-5xl pb-8">
        <div className="rounded-3xl bg-forest px-8 py-12 text-center text-white sm:px-16">
          <p className="mx-auto max-w-2xl font-serif text-xl leading-relaxed sm:text-2xl">
            “We believe ancient Unani wisdom holds the key to modern wellness.
            Every product we make carries centuries of knowledge and nature&apos;s
            purest ingredients.”
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="section">
        <div className="container-px mx-auto max-w-6xl">
          <div className="grid gap-6 md:grid-cols-3">
            {VALUES.map((v) => {
              const Icon = v.icon;
              return (
                <div
                  key={v.title}
                  className="rounded-2xl border border-line bg-white p-7 text-center shadow-card"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-forest/10 text-forest">
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="mt-5 font-serif text-lg font-semibold text-ink">
                    {v.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted">{v.text}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/shop"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-forest px-8 font-medium text-white transition-colors hover:bg-forest-dark"
            >
              Explore Our Products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
