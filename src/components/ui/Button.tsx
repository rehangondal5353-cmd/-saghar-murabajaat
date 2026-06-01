import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import Spinner from "./Spinner";

type Variant = "primary" | "amber" | "outline" | "ghost" | "whatsapp";
type Size = "sm" | "md" | "lg";

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-forest text-white hover:bg-forest-dark focus-visible:ring-forest/40 shadow-sm",
  amber:
    "bg-amber text-white hover:bg-amber-light focus-visible:ring-amber/40 shadow-sm",
  outline:
    "border border-forest text-forest bg-white hover:bg-forest hover:text-white focus-visible:ring-forest/30",
  ghost: "text-forest hover:bg-forest/5 focus-visible:ring-forest/20",
  whatsapp:
    "border border-line bg-white text-ink hover:border-[#25D366] hover:bg-[#25D366]/5 focus-visible:ring-[#25D366]/30",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm rounded-lg gap-1.5",
  md: "h-11 px-5 text-sm rounded-xl gap-2",
  lg: "h-13 px-6 text-base rounded-xl gap-2 py-3",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    fullWidth = false,
    disabled,
    className,
    children,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-all duration-200",
        "focus:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-50",
        "active:scale-[0.97] disabled:active:scale-100 motion-reduce:active:scale-100",
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {loading && <Spinner size={size === "lg" ? 20 : 16} />}
      {children}
    </button>
  );
});

export default Button;
