import { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  href?: string;
  children: React.ReactNode;
  className?: string;
}

const variants: Record<Variant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "bg-transparent text-primary hover:bg-primary/5",
};

export function Button({ variant = "primary", href, children, className = "", ...props }: ButtonProps) {
  const base = "inline-flex items-center justify-center rounded-button font-medium transition-all duration-200 disabled:opacity-50 " + variants[variant] + " " + className;
  if (href) {
    return (
      <a href={href} className={base}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={base} {...props}>
      {children}
    </button>
  );
}
