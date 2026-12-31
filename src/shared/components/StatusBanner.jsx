export default function StatusBanner({ tone, title, detail, actionLabel, onAction }) {
  const styles = {
    loading: "border-stone-700 bg-stone-900/90 text-stone-200",
    warning: "border-amber-400/40 bg-amber-950/40 text-amber-100",
    error: "border-red-500/40 bg-red-950/60 text-red-200",
    empty: "border-amber-400/40 bg-amber-950/40 text-amber-100",
  };

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      aria-live={tone === "error" ? "assertive" : "polite"}
      className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm ${styles[tone]}`}
    >
      <div className="space-y-0.5">
        <p className="font-medium">{title}</p>
        <p className="text-xs opacity-85">{detail}</p>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="rounded-full border border-current/30 bg-white/10 px-3.5 py-1.5 text-xs font-medium transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
