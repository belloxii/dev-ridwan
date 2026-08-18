"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import { useContent } from "@/components/providers/ContentProvider";
import { MediaLightbox } from "./MediaLightbox";
import { Icon } from "@/components/ui/Icon";

const ease = [0.22, 1, 0.36, 1] as const;

const TYPE_ICON: Record<string, string> = {
  screenshot: "ImageIcon",
  photo: "Camera",
  certificate: "BadgeCheck",
  demo: "Play",
  video: "Video",
  presentation: "Presentation",
};

export function MediaGallery() {
  const { media: mediaItems } = useContent();
  const [active, setActive] = useState<number | null>(null);

  return (
    <>
      <div className="masonry">
        {mediaItems.map((item, i) => (
          <motion.button
            key={item.id}
            type="button"
            onClick={() => setActive(i)}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.4, ease, delay: Math.min(i * 0.03, 0.2) }}
            className="group relative block w-full overflow-hidden rounded-xl border border-border bg-surface text-left card-shadow"
            aria-label={`Open ${item.title}`}
          >
            <div className="relative w-full" style={{ aspectRatio: item.ratio }}>
              <Image
                src={item.src}
                alt={item.title}
                fill
                loading="lazy"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 480px) 100vw, (max-width: 1024px) 50vw, 320px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-medium capitalize text-white backdrop-blur">
                <Icon name={TYPE_ICON[item.type] ?? "ImageIcon"} size={11} />
                {item.type}
              </span>
              <div className="absolute inset-x-0 bottom-0 p-3 opacity-0 transition-opacity group-hover:opacity-100">
                <p className="text-sm font-semibold text-white">{item.title}</p>
                <p className="truncate text-xs text-white/80">{item.caption}</p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      <MediaLightbox
        items={mediaItems}
        index={active}
        onClose={() => setActive(null)}
        onNavigate={setActive}
      />
    </>
  );
}
