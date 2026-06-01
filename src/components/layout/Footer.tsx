import Link from "next/link";
import { Clock, Leaf, Mail, MapPin, Phone } from "lucide-react";
import {
  FacebookIcon,
  InstagramIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";
import { whatsappLink } from "@/lib/utils";

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP ?? "923001234567";
const PHONE_DISPLAY = "+92 300 1234567";
const EMAIL = "hello@sagharmurabajaat.com";

export default function Footer() {
  return (
    <footer className="bg-forest text-cream">
      <div className="container-px mx-auto max-w-7xl py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2">
              <Leaf className="h-6 w-6 text-honey" strokeWidth={2.2} />
              <span className="flex flex-col leading-none">
                <span className="font-serif text-2xl font-bold text-white">
                  Saghar
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-honey">
                  Murabajaat
                </span>
              </span>
            </div>
            <p className="mt-4 text-sm font-medium text-honey">
              Ancient Wisdom, Modern Wellness
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-cream/80">
              Premium herbal preserves crafted using traditional Unani recipes
              since generations.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="rounded-full bg-white/10 p-2.5 transition-colors hover:bg-white/20"
              >
                <WhatsAppIcon size={18} />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="rounded-full bg-white/10 p-2.5 transition-colors hover:bg-white/20"
              >
                <FacebookIcon size={18} />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="rounded-full bg-white/10 p-2.5 transition-colors hover:bg-white/20"
              >
                <InstagramIcon size={18} />
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-serif text-lg text-white">Quick Links</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/80">
              <li>
                <Link href="/" className="hover:text-honey">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-honey">
                  Shop
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-honey">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-honey">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-serif text-lg text-white">Categories</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/80">
              <li>
                <Link href="/shop/muraba" className="hover:text-honey">
                  Muraba
                </Link>
              </li>
              <li>
                <Link href="/shop/gulqand" className="hover:text-honey">
                  Gulqand
                </Link>
              </li>
              <li>
                <Link href="/shop/achar" className="hover:text-honey">
                  Achar
                </Link>
              </li>
              <li>
                <Link href="/shop/sharbat" className="hover:text-honey">
                  Sharbat
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-serif text-lg text-white">Contact Us</h4>
            <ul className="mt-4 space-y-3 text-sm text-cream/80">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-honey" />
                <a href={`tel:+${WHATSAPP}`} className="hover:text-honey">
                  {PHONE_DISPLAY}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <WhatsAppIcon size={16} className="shrink-0 text-honey" />
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-honey"
                >
                  WhatsApp Us
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-honey" />
                <a href={`mailto:${EMAIL}`} className="hover:text-honey">
                  {EMAIL}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-honey" />
                Lahore, Pakistan
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-honey" />
                Mon–Sat: 9am – 8pm
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container-px mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 py-5 text-xs text-cream/70 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Saghar Murabajaat. All rights reserved.
            &nbsp;·&nbsp; Made with 💚 in Pakistan
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-honey">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-honey">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
