interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline";
}

const BASE = "rounded-sm px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed";

const VARIANTS: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary: "bg-accent text-white enabled:hover:bg-accent-active disabled:bg-accent-disabled",
  outline:
    "border border-card-border text-foreground enabled:hover:bg-surface-soft disabled:opacity-50",
};

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  return <button className={`${BASE} ${VARIANTS[variant]} ${className}`} {...props} />;
}
