import { cn } from "@/lib/cn";

export function Tag({
  children,
  className,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const Comp = onClick ? "button" : "span";
  return (
    <Comp
      onClick={onClick}
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-surface-2 px-3 py-1 text-xs font-medium text-text-muted transition-colors",
        onClick && "cursor-pointer hover:border-accent/50 hover:text-accent",
        className,
      )}
    >
      {children}
    </Comp>
  );
}
