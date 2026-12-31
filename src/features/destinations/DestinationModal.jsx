import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export default function DestinationModal({ destination, isSaved, onToggleSave, onClose }) {
  const [slideIndex, setSlideIndex] = useState(0);
  const backdropRef = useRef(null);
  const dialogRef = useRef(null);
  const slideImgRef = useRef(null);
  const closeBtnRef = useRef(null);

  const slides =
    destination?.gallery?.length > 0
      ? destination.gallery
      : destination
        ? [destination.image]
        : [];

  // Reset slide to first photo whenever a new destination opens
  useEffect(() => {
    setSlideIndex(0);
  }, [destination?.id]);

  // Modal entrance + keyboard navigation (Escape, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (!destination) return;
    requestAnimationFrame(() => closeBtnRef.current?.focus());

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced && backdropRef.current && dialogRef.current) {
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.2, ease: "power2.out" }
      );
      gsap.fromTo(
        dialogRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.26, ease: "power3.out" }
      );
    }

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && slides.length > 1) {
        setSlideIndex((prev) => (prev + 1) % slides.length);
      }
      if (e.key === "ArrowLeft" && slides.length > 1) {
        setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [destination, slides.length, onClose]);

  // Smooth GSAP transition when switching slides
  useEffect(() => {
    if (!slideImgRef.current) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    gsap.fromTo(
      slideImgRef.current,
      { opacity: 0.4, scale: 1.04 },
      { opacity: 1, scale: 1, duration: 0.35, ease: "power2.out" }
    );
  }, [slideIndex]);

  if (!destination) return null;

  const nextSlide = () => setSlideIndex((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label={destination.name}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div
        ref={dialogRef}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-stone-800 bg-stone-900 shadow-2xl"
      >
        {/* Photo Slider */}
        <div className="relative h-64 overflow-hidden bg-stone-950 sm:h-72">
          <img
            ref={slideImgRef}
            src={slides[slideIndex]}
            alt={`${destination.name} photo ${slideIndex + 1} of ${slides.length}`}
            className="h-full w-full object-cover"
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-stone-950/30" />

          {/* Slide counter */}
          {slides.length > 1 && (
            <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-stone-950/65 px-2.5 py-1 text-[11px] text-stone-100 backdrop-blur-md">
              {slideIndex + 1} / {slides.length}
            </span>
          )}

          {/* Prev / Next arrows */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-stone-950/65 px-2.5 py-1.5 text-sm text-stone-100 backdrop-blur-md transition hover:bg-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-stone-950/65 px-2.5 py-1.5 text-sm text-stone-100 backdrop-blur-md transition hover:bg-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                ›
              </button>

              {/* Dot indicators */}
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    aria-label={`Go to photo ${idx + 1}`}
                    aria-current={idx === slideIndex ? "true" : undefined}
                    className={`h-1.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                      idx === slideIndex ? "w-5 bg-amber-300" : "w-1.5 bg-white/50 hover:bg-white/80"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Details */}
        <div className="space-y-4 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-amber-300">
                {destination.region} · {destination.nights}
              </p>
              <h3 className="mt-1 text-xl font-medium text-stone-50">{destination.name}</h3>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              className="rounded-full border border-stone-700 px-3 py-1 text-xs text-stone-300 hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              Close
            </button>
          </div>

          <p className="text-sm leading-relaxed text-stone-300">{destination.summary}</p>

          {destination.address && (
            <p className="text-xs text-stone-400">
              <span className="font-medium text-stone-200">Address:</span> {destination.address}
            </p>
          )}

          <div className="flex items-center justify-between border-t border-stone-800 pt-4">
            <span className="text-xs text-stone-400">
              Vibe: {destination.vibe} · {destination.budgetTier}
            </span>
            <button
              type="button"
              onClick={() => onToggleSave(destination.id)}
              className="rounded-full bg-amber-300 px-4 py-1.5 text-xs font-medium text-stone-950 hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {isSaved ? "Remove from saved" : "Save destination"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
