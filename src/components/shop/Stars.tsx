import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Read-only star rating display (supports half-ish via rounding). */
export default function Stars({
  value,
  size = 16,
  className,
}: {
  value: number;
  size?: number;
  className?: string;
}) {
  return (
    <div className={cn("flex text-honey", className)} aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = i < Math.round(value);
        return (
          <Star
            key={i}
            style={{ width: size, height: size }}
            className={filled ? "fill-current" : "fill-none text-line"}
          />
        );
      })}
    </div>
  );
}
