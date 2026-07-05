import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type GlassCardProps = {
  children: ReactNode;
  className?: string;
  as?: keyof React.JSX.IntrinsicElements;
};

export function GlassCard({ children, className, as: Component = "div" }: GlassCardProps) {
  return (
    <Component
      className={cn(
        "rounded-[28px] border border-white/40 bg-white/70 shadow-[0_20px_70px_rgba(15,23,42,0.10)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/60",
        className,
      )}
    >
      {children}
    </Component>
  );
}
