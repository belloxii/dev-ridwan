import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-lg flex-col items-center justify-center px-4 text-center">
      <span className="text-gradient text-6xl font-bold tracking-tight">404</span>
      <h1 className="mt-4 text-xl font-semibold text-text">This page doesn&apos;t exist</h1>
      <p className="mt-2 text-sm text-text-muted">
        The page you&apos;re looking for may have moved or never existed.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-1.5 rounded-full accent-gradient px-5 py-2.5 text-sm font-semibold text-accent-contrast transition-opacity hover:opacity-90"
      >
        Back to profile
      </Link>
    </div>
  );
}
