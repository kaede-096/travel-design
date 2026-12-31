import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

// Demo accounts live in this browser only. There is no server.
const ACCOUNTS_KEY = "journey_ph_accounts_v1";
const INPUT =
  "mt-1 w-full rounded-xl border border-stone-700 bg-stone-950 px-3.5 py-2.5 text-sm text-stone-100 focus:border-amber-300 focus:outline-none";

function readAccounts() {
  try {
    return JSON.parse(window.localStorage.getItem(ACCOUNTS_KEY)) || {};
  } catch {
    return {};
  }
}

async function hashPassword(password, email) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: encoder.encode(email), iterations: 100000 },
    key,
    256
  );
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
}

export default function AuthModal({ isOpen, ...props }) {
  // Mounting only while open gives a clean form every time
  return isOpen ? <AuthDialog {...props} /> : null;
}

function AuthDialog({ pendingDestinationName, onClose, onSubmit }) {
  const [mode, setMode] = useState("signin");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const dialogRef = useRef(null);
  const isSignUp = mode === "signup";

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(dialogRef.current, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.25, ease: "power3.out" });
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const switchMode = (next) => {
    setMode(next);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const email = form.email.trim().toLowerCase();
    const name = form.name.trim();
    if (isSignUp && !name) return setError("Enter your name.");
    if (form.password.length < 8) return setError("Password must be at least 8 characters.");

    try {
      const accounts = readAccounts();
      const account = accounts[email];
      if (isSignUp && account) return setError("This email already has an account. Sign in instead.");
      if (!isSignUp && !account) return setError("No account found for this email. Sign up first.");

      const hash = await hashPassword(form.password, email);
      if (!isSignUp && account.hash !== hash) return setError("Incorrect password.");
      if (isSignUp) {
        accounts[email] = { name, hash };
        window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
      }
      onSubmit({ name: isSignUp ? name : account.name, email });
    } catch {
      setError("Couldn't access your account in this browser. Check that storage is allowed.");
    }
  };

  const field = (key, label, type, autoComplete) => (
    <label className="block text-sm text-stone-300">
      {label}
      <input
        type={type}
        required
        autoComplete={autoComplete}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className={INPUT}
      />
    </label>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-title"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div ref={dialogRef} className="w-full max-w-md rounded-2xl border border-stone-800 bg-stone-900 p-6 text-stone-100">
        <div className="flex items-center justify-between gap-4">
          <h2 id="auth-title" className="text-xl font-semibold">
            {isSignUp ? "Create your account" : "Welcome back"}
          </h2>
          <button type="button" onClick={onClose} className="rounded-full border border-stone-700 px-3 py-1 text-xs hover:bg-stone-800">
            Close
          </button>
        </div>
        {pendingDestinationName && (
          <p className="mt-2 text-sm text-stone-400">To save {pendingDestinationName}, sign in or sign up.</p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-stone-950 p-1">
          {[["signin", "Sign in"], ["signup", "Sign up"]].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => switchMode(value)}
              className={`rounded-full py-2 text-sm ${mode === value ? "bg-stone-800 text-white" : "text-stone-400"}`}
            >
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {isSignUp && field("name", "Full name", "text", "name")}
          {field("email", "Email", "email", "email")}
          {field("password", "Password", "password", isSignUp ? "new-password" : "current-password")}
          {error && <p role="alert" className="text-sm text-rose-400">{error}</p>}
          <button type="submit" className="w-full rounded-full bg-amber-300 py-2.5 text-sm font-medium text-stone-950 hover:bg-amber-200">
            {isSignUp ? "Sign up" : "Sign in"}
          </button>
          <p className="text-center text-xs text-stone-500">
            Your account stays on this device. Please use a new, unique password.
          </p>
        </form>
      </div>
    </div>
  );
}