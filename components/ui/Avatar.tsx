import Image from "next/image";
import { cn } from "@/lib/cn";

export function Avatar({
  src,
  alt,
  size = 40,
  className,
}: {
  src: string;
  alt: string;
  size?: number;
  className?: string;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      width={size * 2}
      height={size * 2}
      className={cn("rounded-full object-cover ring-2 ring-surface", className)}
      style={{ width: size, height: size }}
      priority={size > 80}
    />
  );
}
