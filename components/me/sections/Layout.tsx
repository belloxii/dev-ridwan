"use client";

/**
 * Shared layout pieces for the domain editors, so all eight read the same way:
 * a titled panel, and inside it plain field groups.
 */
export function SectionIntro({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <header className="mb-5">
      <h2 className="text-lg font-semibold tracking-tight text-text">{title}</h2>
      <p className="mt-1 text-sm text-text-muted">{children}</p>
    </header>
  );
}

export function Group({
  title,
  hint,
  children,
  className,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className="border-t border-border pt-5">
      <h3 className="text-sm font-semibold text-text">{title}</h3>
      {hint && <p className="mt-0.5 text-xs text-text-faint">{hint}</p>}
      <div className={className ?? "mt-3 grid gap-4 sm:grid-cols-2"}>{children}</div>
    </section>
  );
}

/** Two-column grid for the fields inside a `ListEditor` row. */
export function Row({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}
