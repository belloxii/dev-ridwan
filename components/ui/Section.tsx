import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

export function Section({
  id,
  title,
  subtitle,
  icon,
  children,
  className,
}: {
  id?: string;
  title?: string;
  subtitle?: string;
  icon?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("space-y-4", className)}>
      {title && (
        <header className="flex items-center gap-2">
          {icon && (
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
              <Icon name={icon} size={16} />
            </span>
          )}
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-text">{title}</h2>
            {subtitle && <p className="text-sm text-text-muted">{subtitle}</p>}
          </div>
        </header>
      )}
      {children}
    </section>
  );
}
