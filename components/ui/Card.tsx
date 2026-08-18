import { cn } from "@/lib/cn";

export function Card({
  className,
  children,
  hover = false,
}: {
  className?: string;
  children: React.ReactNode;
  hover?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-surface card-shadow",
        hover &&
          "transition-all duration-300 hover:border-border-strong hover:card-shadow-hover",
        className,
      )}
    >
      {children}
    </div>
  );
}
