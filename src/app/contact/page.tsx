"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import Button from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { contactSchema, type ContactInput } from "@/lib/validations";
import { whatsappLink } from "@/lib/utils";

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP ?? "923001234567";

const INFO = [
  {
    icon: Phone,
    label: "Phone",
    value: "+92 300 1234567",
    href: `tel:+${WHATSAPP}`,
  },
  {
    icon: Mail,
    label: "Email",
    value: "hello@sagharmurabajaat.com",
    href: "mailto:hello@sagharmurabajaat.com",
  },
  { icon: MapPin, label: "Location", value: "Lahore, Pakistan" },
  { icon: Clock, label: "Business Hours", value: "Mon–Sat: 9am – 8pm" },
];

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({ resolver: zodResolver(contactSchema) });

  const onSubmit = async (data: ContactInput) => {
    setSendError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setSendError(j.error ?? "Could not send your message. Please try again.");
        return;
      }
      setSent(true);
      reset();
      setTimeout(() => setSent(false), 6000);
    } catch {
      setSendError("Network error. Please try again.");
    }
  };

  return (
    <div className="bg-white">
      <div className="container-px mx-auto max-w-6xl py-14">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-serif text-4xl font-bold text-ink">Get in Touch</h1>
          <p className="mt-3 text-muted">
            Questions, bulk orders, or feedback — we&apos;d love to hear from you.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          {/* Form */}
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <h2 className="font-serif text-xl text-ink">Send us a message</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">
                  Name
                </span>
                <input {...register("name")} className={inputCls} />
                {errors.name && (
                  <span className="mt-1 block text-xs text-danger">
                    {errors.name.message}
                  </span>
                )}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">
                  Email
                </span>
                <input {...register("email")} type="email" className={inputCls} />
                {errors.email && (
                  <span className="mt-1 block text-xs text-danger">
                    {errors.email.message}
                  </span>
                )}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">
                  Message
                </span>
                <textarea
                  {...register("message")}
                  rows={5}
                  className={inputCls}
                />
                {errors.message && (
                  <span className="mt-1 block text-xs text-danger">
                    {errors.message.message}
                  </span>
                )}
              </label>

              {sendError && (
                <p className="rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
                  {sendError}
                </p>
              )}

              {sent && (
                <p className="rounded-lg bg-success/10 px-4 py-3 text-sm text-success">
                  ✓ Thank you! Your message has been sent.
                </p>
              )}

              <Button type="submit" loading={isSubmitting}>
                <Send className="h-4 w-4" /> Send Message
              </Button>
            </form>
          </div>

          {/* Info */}
          <div className="space-y-4">
            {INFO.map((item) => {
              const Icon = item.icon;
              const content = (
                <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-card transition-colors hover:border-forest/40">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest/10 text-forest">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted">
                      {item.label}
                    </p>
                    <p className="text-ink">{item.value}</p>
                  </div>
                </div>
              );
              return item.href ? (
                <a key={item.label} href={item.href}>
                  {content}
                </a>
              ) : (
                <div key={item.label}>{content}</div>
              );
            })}

            {/* WhatsApp quick card */}
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 rounded-2xl bg-[#25D366]/10 p-5 transition-colors hover:bg-[#25D366]/20"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
                <WhatsAppIcon size={22} />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted">
                  WhatsApp
                </p>
                <p className="font-medium text-ink">Chat with us instantly</p>
              </div>
            </a>
          </div>
        </div>

        {/* Big WhatsApp CTA */}
        <div className="mt-14 rounded-3xl bg-forest px-8 py-12 text-center text-white">
          <h2 className="font-serif text-2xl font-bold sm:text-3xl">
            Prefer to order on WhatsApp?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-cream/85">
            Chat with us directly for quick orders and queries. We respond fast.
          </p>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-8 font-medium text-white transition-transform hover:scale-105"
          >
            <WhatsAppIcon size={20} /> Chat on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-forest";
