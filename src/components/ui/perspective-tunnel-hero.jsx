"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Code2, MousePointer2, RotateCcw, Sparkles } from "lucide-react";
import "./perspective-tunnel-hero.css";

// Replace these with your own thumbnails later. No API key is needed.
export const DEFAULT_TUNNEL_ITEMS = [
  { title: "Web development", category: "BUILD SOMETHING", src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80" },
  { title: "Creative thinking", category: "FIND YOUR SPARK", src: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80" },
  { title: "UI & UX design", category: "DESIGN WITH PURPOSE", src: "https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=600&q=80" },
  { title: "Your next project", category: "TURN IDEAS INTO REALITY", src: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80" },
  { title: "Modern workspaces", category: "MAKE ROOM TO GROW", src: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=600&q=80" },
  { title: "Learn by doing", category: "ONE STEP AT A TIME", src: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80" },
  { title: "Explore new ideas", category: "STAY CURIOUS", src: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=600&q=80" },
  { title: "Code your future", category: "CREATE WHAT’S NEXT", src: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=600&q=80" },
  { title: "Keep growing", category: "A LITTLE EVERY DAY", src: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80" },
];
const INITIAL_PROGRESS = 0.38;
const clamp = (n) => Math.max(0, Math.min(1, n));
const PARALLAX_SPRING = { stiffness: 60, damping: 25, mass: 0.5 };

function TunnelCard({ item, index, total, progress, pointerX, pointerY, stage, reduced }) {
  const angle = index * 137.5 * Math.PI / 180;
  const start = index / Math.max(total, 1) * 0.45;
  const local = useTransform(progress, [start, start + 0.55], [0, 1]);
  const depth = useTransform(local, [0, 1], [-1050, 350]);
  const opacity = useTransform(local, [0, 0.14, 0.8, 1], [0, 1, 1, 0]);
  const baseX = Math.cos(angle) * stage.width * (0.29 + index % 3 * 0.035);
  const baseY = Math.sin(angle) * stage.height * (0.28 + index % 2 * 0.055);
  const rotation = (index % 2 ? -1 : 1) * (4 + index % 4 * 2);
  const transform = useTransform([depth, pointerX, pointerY], ([z, px, py]) =>
    `translate3d(calc(-50% + ${baseX - px * 16}px), calc(-50% + ${baseY - py * 16}px), ${z}px) rotateZ(${rotation}deg)`
  );
  // With reduced motion, use a static two-card composition, not a moving camera.
  if (reduced && index > 1) return null;
  return (
    <motion.div className="vl-tunnel-card" style={{
      width: Math.max(125, Math.min(210, stage.width * 0.32)),
      transform: reduced ? `translate(-50%, -50%) translate(${index ? 70 : -70}px, ${index ? 48 : -48}px) rotate(${index ? 8 : -8}deg)` : transform,
      opacity: reduced ? 1 : opacity,
      zIndex: index + 1,
    }}>
      <div className="vl-tunnel-card__surface">
        <div className="vl-tunnel-card__fallback"><Code2 size={36} /></div>
        <img src={item.src} alt="" draggable={false} decoding="async" onError={(event) => { event.currentTarget.style.display = "none"; }} />
        <div className="vl-tunnel-card__caption"><span>{item.category || "EXPLORE & LEARN"}</span><strong>{item.title}</strong></div>
      </div>
    </motion.div>
  );
}

/** Dashboard-sized tunnel; consumes the existing --nm-* theme tokens.
 * items: {title, src, category?}[]; ctaTo: existing React Router route.
 * No backend, theme provider or global state changes are required.
 */
export default function PerspectiveTunnelHero({
  items = DEFAULT_TUNNEL_ITEMS,
  eyebrow = "YOUR LEARNING SPACE",
  title = "Learn something",
  highlightedTitle = "new every day.",
  description = "Discover tutorials, explore new technologies, and build your skills with our video learning platform.",
  ctaTo = "/library",
  ctaLabel = "Explore tutorials",
}) {
  const heroRef = useRef(null);
  const sceneRef = useRef(null);
  const dragRef = useRef(null);
  const reduce = useReducedMotion();
  const [stage, setStage] = useState({ width: 600, height: 420 });
  const [percent, setPercent] = useState(INITIAL_PROGRESS * 100);
  const rawProgress = useMotionValue(INITIAL_PROGRESS);
  const smoothProgress = useSpring(rawProgress, { stiffness: 80, damping: 30, restDelta: 0.0001 });
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const pointerX = useSpring(rawX, PARALLAX_SPRING);
  const pointerY = useSpring(rawY, PARALLAX_SPRING);

  useEffect(() => rawProgress.on("change", (value) => setPercent(Math.round(value * 100))), [rawProgress]);
  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setStage({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Listen on the whole hero, not just the gallery. No click/focus required.
    const el = heroRef.current;
    if (!el || reduce) return;

    const onWheel = (event) => {
      // Preserve pinch-to-zoom, horizontal gestures, and native form controls.
      if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable='true']")) return;

      const delta = event.deltaY * (
        event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? el.clientHeight : 1
      );
      const current = rawProgress.get();

      // At either end, don't cancel the wheel event: the page scrolls naturally.
      if (!delta || (delta > 0 && current >= 1) || (delta < 0 && current <= 0)) return;
      if (!event.cancelable) return;

      event.preventDefault();
      rawProgress.set(clamp(current + delta * 0.0007));
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [rawProgress, reduce]);

  const move = (amount) => rawProgress.set(clamp(rawProgress.get() + amount));
  const onPointerMove = (event) => {
    if (reduce) return;
    if (event.pointerType === "mouse") {
      const rect = event.currentTarget.getBoundingClientRect();
      rawX.set((event.clientX - rect.left) / rect.width * 2 - 1);
      rawY.set((event.clientY - rect.top) / rect.height * 2 - 1);
    }
    const drag = dragRef.current;
    if (drag && event.pointerType !== "mouse") {
      const dx = event.clientX - drag.x;
      if (Math.abs(dx) > Math.abs(event.clientY - drag.y)) rawProgress.set(clamp(drag.progress - dx / stage.width));
    }
  };

  return (
    <section ref={heroRef} className="nm-hero vl-hero" aria-label="Your learning space">
      <div className="vl-hero__copy">
        <span className="vl-hero__eyebrow nm-bg-accent-soft nm-text-accent"><Sparkles size={13} aria-hidden="true" />{eyebrow}</span>
        <h2>{title}<span>{highlightedTitle}</span></h2>
        <p className="vl-hero__description">{description}</p>
        <Link to={ctaTo} className="nm-btn-accent vl-hero__cta">{ctaLabel}<ArrowRight size={17} aria-hidden="true" /></Link>
        <div className="vl-hero__note"><span />A little curiosity. Endless possibilities.</div>
      </div>

      <div className="vl-hero__visual">
        <div className="vl-hero__visual-label"><span className="vl-hero__live-dot" /> A NEW PERSPECTIVE ON LEARNING <span className="vl-hero__label-number">01 — {String(items.length).padStart(2, "0")}</span></div>
        <div ref={sceneRef} className={`vl-tunnel ${reduce ? "vl-tunnel--static" : ""}`} tabIndex={reduce ? -1 : 0}
          role="group" aria-label="Interactive learning gallery. Scroll over the hero to explore; page scrolling continues at the ends. Swipe sideways or use arrow keys. Escape releases keyboard focus."
          onPointerMove={onPointerMove}
          onPointerDown={(event) => {
            if (reduce) return;
            if (event.pointerType === "mouse") event.currentTarget.focus({ preventScroll: true });
            else dragRef.current = { x: event.clientX, y: event.clientY, progress: rawProgress.get() };
          }}
          onPointerUp={() => { dragRef.current = null; }} onPointerCancel={() => { dragRef.current = null; }}
          onPointerLeave={() => { rawX.set(0); rawY.set(0); dragRef.current = null; }}
          onKeyDown={(event) => {
            if (event.key === "Escape") { event.currentTarget.blur(); return; }
            const changes = { ArrowRight: 0.08, ArrowDown: 0.08, ArrowLeft: -0.08, ArrowUp: -0.08 };
            if (event.key in changes) { event.preventDefault(); move(changes[event.key]); }
            if (event.key === "Home" || event.key === "End") { event.preventDefault(); rawProgress.set(event.key === "Home" ? 0 : 1); }
          }}>
          <div className="vl-tunnel__grid" />
          <div className="vl-tunnel__ring vl-tunnel__ring--one" /><div className="vl-tunnel__ring vl-tunnel__ring--two" /><div className="vl-tunnel__ring vl-tunnel__ring--three" />
          <div className="vl-tunnel__anchor" aria-hidden="true"><span>STAY CURIOUS.</span><strong>Go beyond<br /><em>the ordinary.</em></strong></div>
          <div className="vl-tunnel__plane" aria-hidden="true">
            {items.map((item, index) => <TunnelCard key={`${item.title}-${index}`} item={item} index={index} total={items.length} progress={smoothProgress} pointerX={pointerX} pointerY={pointerY} stage={stage} reduced={reduce} />)}
          </div>
        </div>
        {!reduce ? <div className="vl-tunnel__controls">
          <p><MousePointer2 size={13} aria-hidden="true" /><span>Scroll to explore · page continues at the end</span></p>
          <div className="vl-tunnel__navigation">
            <button type="button" aria-label="Move back through gallery" disabled={percent <= 0} onClick={() => move(-0.12)}><ArrowLeft size={15} /></button>
            <input aria-label="Gallery depth" type="range" min="0" max="100" value={percent} onChange={(event) => rawProgress.set(Number(event.target.value) / 100)} />
            <button type="button" aria-label="Move forward through gallery" disabled={percent >= 100} onClick={() => move(0.12)}><ArrowRight size={15} /></button>
            <button type="button" aria-label="Reset gallery" onClick={() => rawProgress.set(INITIAL_PROGRESS)}><RotateCcw size={13} /></button>
          </div>
        </div> : <p className="vl-tunnel__reduced-note">Your next chapter starts with curiosity.</p>}
      </div>
    </section>
  );
}
