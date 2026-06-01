"use client";

import { motion } from "framer-motion";
import { Leaf, ShieldCheck, Soup, Truck } from "lucide-react";

const BENEFITS = [
  {
    icon: Leaf,
    title: "Pure Natural Ingredients",
    text: "Zero artificial colors, flavors, or preservatives. Only what nature intended.",
  },
  {
    icon: Soup,
    title: "Centuries-Old Recipes",
    text: "Prepared using authentic Unani methods passed down through generations.",
  },
  {
    icon: Truck,
    title: "Fast Nationwide Delivery",
    text: "We deliver across all of Pakistan within 3-5 business days, safely packaged.",
  },
  {
    icon: ShieldCheck,
    title: "Satisfaction Guarantee",
    text: "Not satisfied? We offer hassle-free returns and full refund, no questions asked.",
  },
];

export default function BenefitsSection() {
  return (
    <section className="section bg-white">
      <div className="container-px mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-3xl font-bold text-ink sm:text-4xl">
            Why Choose Saghar?
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b, i) => {
            const Icon = b.icon;
            return (
              <motion.div
                key={b.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="flex flex-col items-center rounded-2xl border border-line bg-white p-7 text-center shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-soft-lg"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-forest/10 text-forest">
                  <Icon className="h-7 w-7" />
                </div>
                <h3 className="mt-5 font-serif text-lg font-semibold text-ink">
                  {b.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {b.text}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
