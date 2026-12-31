import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DESTINATIONS } from "./data/destinations";
import {
  readAccountSavedIds,
  readSession,
  signInAccount,
  signOutAccount,
  writeAccountSavedIds,
} from "./shared/utils/auth";
import DestinationMap from "./features/map/DestinationMap";
import DestinationModal from "./features/destinations/DestinationModal";
import AuthModal from "./features/auth/AuthModal";

gsap.registerPlugin(ScrollTrigger);

const FILTERS = ["All", ...new Set(DESTINATIONS.map((d) => d.vibe)), "Saved"];
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300";
const WRAP = "mx-auto max-w-6xl px-6";
const FEATURED = ["siargao-lagoon", "coron-palawan"]
  .map((id) => DESTINATIONS.find((d) => d.id === id))
  .filter(Boolean);
const STEPS = [
  ["Explore", "Browse the destinations and open one to see its photos and details."],
  ["Save", "Sign in and keep the places you like in your own list."],
  ["Locate", "Use the map to see where each place is before you plan your route."],
];
const LINKS = [["Destinations", "#destinations"], ["Map", "#map"], ["About", "#about"]];

// Edit these lines to change the headline text
const PHRASES = [
  "Find your next trip in the Philippines",
  "Catch the waves in Siargao Island",
  "Swim in the lagoons of Coron",
  "Enjoy the cool air of Tagaytay City",
  "Walk the rolling hills of Batanes",
];

function Typewriter() {
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(0);
  const [erasing, setErasing] = useState(false);
  const phrase = PHRASES[index];

  useEffect(() => {
    if (reduced) return;
    const full = !erasing && length === phrase.length;
    const empty = erasing && length === 0;
    const delay = full ? 1800 : erasing ? 30 : 70;

    const timer = setTimeout(() => {
      if (full) setErasing(true);
      else if (empty) {
        setErasing(false);
        setIndex((i) => (i + 1) % PHRASES.length);
      } else setLength((n) => n + (erasing ? -1 : 1));
    }, delay);

    return () => clearTimeout(timer);
  }, [reduced, length, erasing, phrase]);

  // Hidden copies of every line keep the layout from jumping
  return (
    <span aria-hidden="true" className="grid">
      {PHRASES.map((text) => (
        <span key={text} className="invisible [grid-area:1/1]">{text}|</span>
      ))}
      <span className="[grid-area:1/1]">
        {reduced ? PHRASES[0] : phrase.slice(0, length)}
        {!reduced && <span className="animate-pulse text-amber-300">|</span>}
      </span>
    </span>
  );
}

function Greeting({ name }) {
  const ref = useRef(null);
  const text = `Hi, ${name}!`;

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(ref.current.children, {
        y: 16,
        opacity: 0,
        duration: 0.5,
        stagger: 0.06,
        ease: "back.out(2)",
      });
    });
    return () => mm.revert();
  }, [text]);

  return (
    <span className="max-w-40 truncate font-medium text-amber-300 sm:max-w-64">
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true">
        {Array.from(text, (char, i) => (
          <span key={i} className="inline-block whitespace-pre">{char}</span>
        ))}
      </span>
    </span>
  );
}

export default function App() {
  const [user, setUser] = useState(() => readSession());
  const [savedIds, setSavedIds] = useState(() => readAccountSavedIds(readSession()?.email).ids);
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [pendingId, setPendingId] = useState(null);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState(() =>
    readAccountSavedIds(readSession()?.email).corrupted
      ? "Your saved list was damaged and couldn’t be loaded. Saving a place will start a new list."
      : ""
  );
  const searchRef = useRef(null);
  const openerRef = useRef(null);

  // "/" jumps to search, unless the person is typing or a popup is open
  useEffect(() => {
    const onKey = (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
      if (e.key !== "/" || typing || selected || authOpen) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, authOpen]);

  // Return focus to where the person was after the details popup closes
  useEffect(() => {
    if (selected) openerRef.current ??= document.activeElement;
    else {
      openerRef.current?.focus({ preventScroll: true });
      openerRef.current = null;
    }
  }, [selected]);

  const visible = DESTINATIONS.filter((d) => {
    const text = `${d.name} ${d.region} ${d.vibe}`.toLowerCase();
    if (!text.includes(query.trim().toLowerCase())) return false;
    if (filter === "All") return true;
    if (filter === "Saved") return savedIds.includes(d.id);
    return d.vibe === filter;
  });

  const pageRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const shown = visible.map((d) => d.id).join();

  // Parallax: [data-parallax] moves while its [data-scene] scrolls
  useEffect(() => {
    const mm = gsap.matchMedia(pageRef);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray("[data-parallax]").forEach((el) => {
        const shift = Number(el.dataset.parallax);
        const isHero = el.closest("header") !== null;
        gsap.fromTo(
          el,
          { yPercent: isHero ? 0 : -shift },
          {
            yPercent: shift,
            ease: "none",
            scrollTrigger: {
              trigger: el.closest("[data-scene]"),
              start: isHero ? "top top" : "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });
    });
    return () => mm.revert();
  }, [shown]);

  // Hero intro, scroll reveal, and progress bar
  useEffect(() => {
    const mm = gsap.matchMedia(pageRef);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-intro]", {
        y: 60,
        opacity: 0,
        duration: 1.1,
        stagger: 0.18,
        ease: "power3.out",
      });
      gsap.utils.toArray("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 60,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none reverse" },
        });
      });
      gsap.fromTo(
        "[data-progress]",
        { scaleX: 0 },
        { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } }
      );
    });
    return () => mm.revert();
  }, []);

  // Staggered cards, replayed when the filter changes
  useEffect(() => {
    const mm = gsap.matchMedia(pageRef);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (!shown) return;
      gsap.from("[data-card]", {
        y: 70,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-grid]", start: "top 85%", toggleActions: "play none none reverse" },
      });
    });
    ScrollTrigger.refresh();
    return () => mm.revert();
  }, [shown]);

  const toggleSave = useCallback(
    (id) => {
      if (!user) {
        setSelected(null);
        setPendingId(id);
        setAuthOpen(true);
        return;
      }
      const next = savedIds.includes(id)
        ? savedIds.filter((x) => x !== id)
        : [...savedIds, id];
      setNotice(
        writeAccountSavedIds(user.email, next)
          ? ""
          : "This browser couldn’t store your saved list. It will be lost when you refresh."
      );
      setSavedIds(next);
    },
    [user, savedIds]
  );

  const closeDetails = useCallback(() => setSelected(null), []);
  const closeAuth = useCallback(() => {
    setAuthOpen(false);
    setPendingId(null);
  }, []);

  const handleSignIn = (form) => {
    const session = signInAccount(form);
    const ids = readAccountSavedIds(session.email).ids;
    const next = pendingId && !ids.includes(pendingId) ? [...ids, pendingId] : ids;
    writeAccountSavedIds(session.email, next);
    setUser(session);
    setSavedIds(next);
    closeAuth();
  };

  const handleAccount = () => {
    if (!user) return setAuthOpen(true);
    signOutAccount();
    setUser(null);
    setSavedIds([]);
  };

  return (
    <div ref={pageRef} id="top" className="min-h-screen bg-stone-950 text-stone-100">
      <nav className={`fixed inset-x-0 top-0 z-[600] transition-colors duration-300 ${scrolled ? "bg-stone-950/90 backdrop-blur-md" : "bg-gradient-to-b from-black/50 to-transparent"}`}>
        <div className={`${WRAP} flex items-center justify-between py-4`}>
          <a href="#top" className={`font-semibold ${FOCUS}`}>Journey PH</a>
          <div className="flex items-center gap-6 text-sm text-stone-300">
            <a href="#destinations" className={`hidden hover:text-white sm:block ${FOCUS}`}>Destinations</a>
            <a href="#map" className={`hidden hover:text-white sm:block ${FOCUS}`}>Map</a>
            <a href="#about" className={`hidden hover:text-white sm:block ${FOCUS}`}>About</a>
            {user && <Greeting key={user.email} name={user.name} />}
            <button
              type="button"
              onClick={handleAccount}
              className={`rounded-full border border-stone-700 px-4 py-1.5 hover:bg-stone-800 ${FOCUS}`}
            >
              {user ? "Sign out" : "Sign in"}
            </button>
          </div>
        </div>
      </nav>

      <div
        data-progress
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[700] h-0.5 origin-left bg-amber-300 motion-reduce:hidden"
      />

      <header data-scene className="relative flex min-h-screen items-center overflow-hidden">
        <div
          data-parallax="35"
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center will-change-transform"
          style={{ backgroundImage: "url('/background/image.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />
        <div data-parallax="-30" className={`${WRAP} relative w-full text-center`}>
          <h1 data-intro aria-label="Find your next trip in the Philippines" className="mx-auto max-w-5xl text-5xl font-semibold tracking-tight sm:text-7xl lg:text-8xl">
            <Typewriter />
          </h1>
          <p data-intro className="mx-auto mt-6 max-w-md text-lg text-stone-200">
            Browse places, view photos, and save the ones you want to visit.
          </p>
          <a
            data-intro
            href="#destinations"
            className={`mt-8 inline-block rounded-full bg-amber-300 px-6 py-3 text-sm font-medium text-stone-950 hover:bg-amber-200 ${FOCUS}`}
          >
            Browse destinations
          </a>
        </div>
      </header>

      <main className="space-y-32 bg-[#f4f6f5] py-32 text-stone-950">
        <section aria-label="Featured destinations" className={`${WRAP} space-y-20`}>
          {FEATURED.map((d, i) => (
            <article key={d.id} className="grid items-center gap-10 md:grid-cols-2">
              <div data-scene className={`overflow-hidden rounded-lg ${i % 2 ? "md:order-2" : ""}`}>
                <img
                  data-parallax="8"
                  src={d.gallery[1] ?? d.image}
                  alt={d.name}
                  className="aspect-[5/4] w-full scale-[1.2] object-cover will-change-transform"
                />
              </div>
              <div data-reveal>
                <h2 className="text-3xl font-semibold tracking-tight">{d.name}</h2>
                <p className="mt-2 text-sm text-teal-800">{d.region}, {d.nights}</p>
                <p className="mt-4 max-w-md leading-relaxed text-stone-600">{d.summary}</p>
                <button
                  type="button"
                  onClick={() => setSelected(d)}
                  className={`mt-6 rounded-full border border-stone-300 px-5 py-2 text-sm hover:bg-stone-200 ${FOCUS}`}
                >
                  View photos
                </button>
              </div>
            </article>
          ))}
        </section>

        <section aria-labelledby="styles-title" className={WRAP}>
          <h2 id="styles-title" data-reveal className="text-4xl font-semibold tracking-tight sm:text-5xl">
            How do you like to travel?
          </h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {FILTERS.slice(1, -1).map((vibe) => (
              <a
                key={vibe}
                data-reveal
                href="#destinations"
                onClick={() => setFilter(vibe)}
                className={`group relative block h-96 overflow-hidden rounded-2xl text-white ${FOCUS}`}
              >
                <img
                  src={DESTINATIONS.find((d) => d.vibe === vibe).image}
                  alt=""
                  className="h-full w-full object-cover transition-[scale] duration-700 group-hover:scale-110"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <span className="absolute bottom-6 left-6 text-3xl font-semibold">{vibe}</span>
              </a>
            ))}
          </div>
        </section>

        <section id="destinations" className={WRAP}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 data-reveal className="text-2xl font-semibold tracking-tight">Destinations</h2>
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={filter === name}
                  onClick={() => setFilter(name)}
                  className={`rounded-full px-4 py-1.5 text-sm ${FOCUS} ${
                    filter === name ? "bg-stone-950 text-white" : "text-stone-500 hover:text-stone-950"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <label className="mt-6 block max-w-sm text-sm text-stone-600">
            Search destinations
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={`mt-1 w-full rounded-full border border-stone-300 bg-white px-4 py-2 text-stone-950 ${FOCUS}`}
            />
          </label>

          {notice && (
            <p role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
              {notice}
            </p>
          )}

          {visible.length === 0 && (
            <p role="status" className="mt-10 text-stone-500">
              No destinations match.{" "}
              {filter === "Saved" && !user && "Sign in to see your saved places. "}
              <button type="button" onClick={() => { setQuery(""); setFilter("All"); }} className={`underline ${FOCUS}`}>
                Reset filters
              </button>
            </p>
          )}

          <ul data-grid className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((d) => (
              <li data-card key={d.id} className="lg:even:mt-16">
                <button
                  data-scene
                  type="button"
                  onClick={() => setSelected(d)}
                  className={`block w-full overflow-hidden rounded-lg ${FOCUS}`}
                >
                  <img
                    data-parallax="8"
                    src={d.image}
                    alt={d.name}
                    loading="lazy"
                    className="aspect-[3/4] w-full object-cover scale-[1.2] transition-[scale] duration-500 hover:scale-[1.24] will-change-transform"
                  />
                </button>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-medium">{d.name}</h3>
                    <p className="mt-1 text-sm text-stone-500">{d.region}, {d.nights}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSave(d.id)}
                    aria-pressed={savedIds.includes(d.id)}
                    className={`text-sm text-teal-800 hover:underline ${FOCUS}`}
                  >
                    {savedIds.includes(d.id) ? "Saved" : "Save"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-y border-stone-200 bg-white py-20">
          <div className={WRAP}>
            <h2 data-reveal className="text-2xl font-semibold tracking-tight">Plan your trip</h2>
            <ol className="mt-10 grid gap-10 md:grid-cols-3">
              {STEPS.map(([title, text], i) => (
                <li data-reveal key={title}>
                  <h3 className="font-medium text-teal-800">{i + 1}. {title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-500">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="map" data-reveal className={WRAP}>
          <DestinationMap destinations={DESTINATIONS} savedIds={savedIds} onSelect={setSelected} />
        </section>

        <section id="about" data-scene className="relative overflow-hidden py-48 text-white">
          <img
            data-parallax="12"
            src="/background/about.png"
            alt=""
            className="absolute inset-0 h-full w-full scale-[1.4] object-cover will-change-transform"
          />
          <div className="absolute inset-0 bg-stone-950/55" />
          <div data-reveal className={`${WRAP} relative`}>
            <h2 className="text-3xl font-semibold tracking-tight">About Journey PH</h2>
            <p className="mt-4 max-w-lg leading-relaxed text-stone-200">
              Built for slow travelers exploring the Philippines, from rolling hills and
              mountain ridges to quiet coastal coves. Your saved places stay in this browser.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-800 bg-stone-900 pt-16 pb-8 text-sm">
        <div className={`${WRAP} grid gap-10 md:grid-cols-3`}>
          <div>
            <p className="text-lg font-semibold">Journey PH</p>
            <p className="mt-3 max-w-xs leading-relaxed text-stone-400">
              A simple guide to places worth visiting in the Philippines.
            </p>
          </div>
          <nav aria-label="Footer">
            <p className="font-medium">Explore</p>
            <ul className="mt-3 space-y-2 text-stone-400">
              {LINKS.map(([label, href]) => (
                <li key={href}><a href={href} className={`hover:text-white ${FOCUS}`}>{label}</a></li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="font-medium">Places</p>
            <ul className="mt-3 space-y-2 text-stone-400">
              {DESTINATIONS.map((d) => (
                <li key={d.id}>
                  <button type="button" onClick={() => setSelected(d)} className={`hover:text-white ${FOCUS}`}>
                    {d.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className={`${WRAP} mt-12 text-stone-500`}>© {new Date().getFullYear()} Journey PH</p>
      </footer>

      <DestinationModal
        destination={selected}
        isSaved={selected ? savedIds.includes(selected.id) : false}
        onToggleSave={toggleSave}
        onClose={closeDetails}
      />
      <AuthModal
        isOpen={authOpen}
        pendingDestinationName={DESTINATIONS.find((d) => d.id === pendingId)?.name}
        onClose={closeAuth}
        onSubmit={handleSignIn}
      />
    </div>
  );
}