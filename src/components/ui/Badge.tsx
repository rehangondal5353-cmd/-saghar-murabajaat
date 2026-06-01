import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone =
  | "green"
  | "amber"
  | "honey"
  | "grey"
  | "red"
  | "blue"
  | "purple"
  | "orange";

const tones: Record<Tone, string> = {
  green: "bg-forest/10 text-forest",
  amber: "bg-amber/10 text-amber",
  honey: "bg-honey/15 text-amber",
  grey: "bg-line text-muted",
  red: "bg-danger/10 text-danger",
  blue: "bg-blue-100 text-blue-700",
  purple: "bg-purple-100 text-purple-700",
  orange: "bg-orange-100 text-orange-700",
};

export default function Badge({
  children,
  tone = "green",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/** Map an order status to a badge tone + label. */
export function statusTone(status: string): Tone {
  switch (status) {
    case "pending":
      return "honey";
    case "confirmed":
      return "blue";
    case "processing":
      return "purple";
    case "shipped":
      return "orange";
    case "delivered":
      return "green";
    case "cancelled":
      return "red";
    default:
      return "grey";
  }
}
