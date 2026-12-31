import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function DestinationCard({ item, isSaved, onToggleSave, onSelect }) {
  const cardRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !cardRef.current || !imgRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        imgRef.current,
        { yPercent: -14, scale: 1.18 },
        {
          yPercent: 14,
          scale: 1.18,
          ease: "none",
          scrollTrigger: {
            trigger: cardRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        }
      );

      gsap.fromTo(
        cardRef.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: cardRef.current,
            start: "top 88%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }, cardRef);

    return () => ctx.revert();
  }, []);

  return (
    <article
      ref={cardRef}
      data-dest-card
      className="group overflow-hidden rounded-2xl border border-stone-800 bg-stone-900/60 transition duration-300 hover:border-amber-300/50"
    >
      <div
        onClick={() => onSelect(item)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(item);
          }
        }}
        aria-label={`Open photo gallery for ${item.name}`}
        className="relative h-72 cursor-pointer overflow-hidden bg-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
      >
        <img
          ref={imgRef}
          src={item.image}
          alt={item.name}
          loading="lazy"
          className="h-full w-full object-cover will-change-transform"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/20 to-transparent" />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(item.id);
          }}
          aria-pressed={isSaved}
          className={`absolute right-3 top-3 rounded-full border px-3 py-1 text-xs backdrop-blur-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
            isSaved
              ? "border-amber-300 bg-amber-300 font-medium text-stone-950"
              : "border-white/25 bg-stone-950/60 text-stone-100 hover:bg-stone-950/85"
          }`}
        >
          {isSaved ? "Saved" : "Save"}
        </button>
      </div>

      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-stone-400">
          <span>{item.region}</span>
          <span>
            {item.vibe} · {item.budgetTier}
          </span>
        </div>

        <h2 className="text-lg font-medium tracking-tight text-stone-50 transition group-hover:text-amber-200">
          {item.name}
        </h2>
        <p className="line-clamp-2 text-sm leading-relaxed text-stone-400">{item.summary}</p>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-stone-500">{item.nights}</span>
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="rounded px-1 py-0.5 text-xs font-medium text-amber-300 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            Inspect brief →
          </button>
        </div>
      </div>
    </article>
  );
}
