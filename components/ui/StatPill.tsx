import { cn } from "@/lib/cn";

export function StatPill({
  value,
  label,
  className,
}: {
  value: string | number;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-border bg-surface-2 px-4 py-3 text-center",
        className,
      )}
    >
      <span className="text-xl font-bold tracking-tight text-text">{value}</span>
      <span className="mt-0.5 text-xs text-text-muted">{label}</span>
    </div>
  );
}
