"use client";

import { motion } from "framer-motion";
import { Quote, Star } from "lucide-react";

const TESTIMONIALS = [
  {
    text: "The Muraba Amla is absolutely pure and authentic. You can taste the difference from market products. Delivery was quick and packaging was excellent.",
    name: "Ahmad Ali",
    city: "Lahore",
  },
  {
    text: "I have been ordering Gulqand for 6 months now. The quality is consistently amazing and the health benefits are very noticeable. Highly recommend!",
    name: "Fatima Khan",
    city: "Karachi",
  },
  {
    text: "Muraba Gajar is exceptional. My whole family loves it. This is exactly the authentic taste I was looking for. Will definitely order again.",
    name: "Muhammad Raza",
    city: "Islamabad",
  },
];

export default function TestimonialsSection() {
  return (
    <section className="section bg-cream">
      <div className="container-px mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-3xl font-bold text-ink sm:text-4xl">
            What Our Customers Say
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="relative flex flex-col rounded-2xl bg-white p-7 shadow-card"
            >
              <Quote className="absolute right-6 top-6 h-8 w-8 text-forest/10" />
              <div className="flex gap-0.5 text-honey">
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star key={s} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink/80">
                “{t.text}”
              </blockquote>
              <figcaption className="mt-5 border-t border-line pt-4">
                <span className="font-semibold text-forest">{t.name}</span>
                <span className="text-sm text-muted"> — {t.city}</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
