"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export function PropertyGallery({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [index, setIndex] = useState(0);

  const openAt = (i: number) => {
    setIndex(i);
    setLightboxOpen(true);
  };

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % images.length);
  }, [images.length]);

  const prev = useCallback(() => {
    setIndex((i) => (i - 1 + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, next, prev]);

  const cover = images[0] || "/images/hero.jpg";
  const rest = [1, 2, 3, 4].map((i) => images[i] || images[i % images.length] || cover);

  return (
    <>
      <div className="grid grid-cols-1 gap-3 overflow-hidden rounded-3xl lg:h-[520px] lg:grid-cols-[2.15fr_1fr]">
        <button
          type="button"
          onClick={() => openAt(0)}
          className="group relative h-72 w-full overflow-hidden bg-navy-900 text-left sm:h-[400px] lg:h-full"
          aria-label="Open main photo in lightbox"
        >
          <Image
            src={cover}
            alt={`${title} — exterior`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 65vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
        </button>

        <div className="hidden h-full grid-cols-2 grid-rows-2 gap-3 lg:grid">
          {rest.map((src, i) => {
            const imgIndex = i + 1;
            return (
              <button
                key={`${src}-${i}`}
                type="button"
                onClick={() => openAt(imgIndex)}
                className="group relative overflow-hidden bg-navy-900"
                aria-label={`Open photo ${imgIndex + 1} in lightbox`}
              >
                <Image
                  src={src}
                  alt={`${title} — photo ${imgIndex + 1}`}
                  fill
                  sizes="(max-width: 1024px) 25vw, 250px"
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                {i === 3 && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-xs font-bold text-white backdrop-blur-[2px]">
                    <Expand className="mr-1.5 h-4 w-4" /> All {images.length} Photos
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Mobile thumbnail strip */}
        <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar lg:hidden">
          {images.slice(0, 5).map((src, i) => (
            <button
              key={`${src}-m-${i}`}
              type="button"
              onClick={() => openAt(i)}
              className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-border"
            >
              <Image src={src} alt={`${title} thumb ${i + 1}`} fill className="object-cover" sizes="120px" />
            </button>
          ))}
        </div>
      </div>

      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-5xl border-none bg-black/95 p-0 overflow-hidden rounded-2xl [&>button]:hidden">
          <DialogTitle className="sr-only">
            {title} gallery image {index + 1}
          </DialogTitle>
          <div className="relative aspect-[16/10] w-full bg-black">
            <Image
              src={images[index] || cover}
              alt={`${title} photo ${index + 1}`}
              fill
              sizes="100vw"
              className="object-contain"
              priority
            />
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close gallery"
              className="absolute right-4 top-4 rounded-full bg-black/60 p-2 text-white hover:bg-black/80"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-3 text-white hover:bg-gold-500 hover:text-navy-950"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-3 text-white hover:bg-gold-500 hover:text-navy-950"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur">
              {index + 1} / {images.length} · {title}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
