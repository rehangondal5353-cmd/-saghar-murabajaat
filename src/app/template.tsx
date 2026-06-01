"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Smooth cross-fade applied on every route change. `template.tsx` re-mounts per
 * navigation (unlike layout.tsx), so the enter animation fires each time.
 *
 * Opacity-only on purpose: a lingering `transform` on this persistent wrapper
 * would become the containing block for any `position: fixed` descendant
 * (e.g. the admin mobile sidebar), so we never transform it. Framer also
 * respects the user's reduced-motion setting automatically for opacity.
 */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
