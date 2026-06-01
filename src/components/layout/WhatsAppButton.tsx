"use client";

import { useState } from "react";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { whatsappLink } from "@/lib/utils";

export default function WhatsAppButton() {
  const [hover, setHover] = useState(false);

  return (
    <a
      href={whatsappLink("Hi! I want to place an order.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order on WhatsApp"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="fixed bottom-6 right-6 z-40 flex items-center gap-3"
    >
      <span
        className={`pointer-events-none rounded-lg bg-ink px-3 py-2 text-xs font-medium text-white shadow-soft transition-all duration-200 ${
          hover ? "opacity-100 translate-x-0" : "opacity-0 translate-x-2"
        } hidden sm:block`}
      >
        Order on WhatsApp
      </span>
      <span className="relative flex h-14 w-14 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-60 animate-pulse-ring" />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-soft-lg transition-transform duration-200 hover:scale-105">
          <WhatsAppIcon size={28} />
        </span>
      </span>
    </a>
  );
}
