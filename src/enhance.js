// Progressive enhancements: motion, the 3D header brain and the MRI viewer.
// The page works without this file; everything here is added on top.
// All motion lives inside gsap.matchMedia("(prefers-reduced-motion: no-preference)").
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);
const T = s => (window.I18N ? window.I18N.t(s) : s);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

/* ---------- section dock: highlight where you are ---------- */
const dockLinks = $$(".dock a");
dockLinks.forEach(a => {
  const sec = document.querySelector(a.getAttribute("href"));
  if (!sec) return;
  ScrollTrigger.create({ trigger: sec, start: "top 45%", end: "bottom 45%",
    onToggle: st => { if (st.isActive) dockLinks.forEach(x => x.toggleAttribute("aria-current", x === a)); } });
});
ScrollTrigger.create({ trigger: "header", start: "bottom 70%", onEnter: () => document.body.classList.add("past-hero"), onLeaveBack: () => document.body.classList.remove("past-hero") });

const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => {
  /* reading progress */
  gsap.to("#progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

  /* hero entrance: letters rise in 3D, then the split is removed so the language switch stays clean */
  const h1 = $("header h1");
  if (h1) {
    let split = SplitText.create(h1, { type: "words,chars", wordsClass: "w", charsClass: "ch" });
    gsap.set(h1, { perspective: 600 });
    const tw = gsap.from(split.chars, { yPercent: 120, rotateX: -80, opacity: 0, duration: 0.9, stagger: 0.018, ease: "back.out(1.6)", delay: 0.15,
      onComplete: () => { split && split.revert(); split = null; } });
    // a language switch replaces the heading text; drop the split without restoring the old words
    addEventListener("langchange", () => { if (split) { tw.kill(); split = null; } }, { once: true });
  }
  gsap.from("header .eyebrow, header .lead, header .stats li, header .tools > *, header .cue", { y: 22, opacity: 0, duration: 0.8, stagger: 0.06, ease: "power3.out", delay: 0.35 });
  gsap.from(".topbar", { y: -20, opacity: 0, duration: 0.8, ease: "power2.out" });
  /* hero text drifts up and fades as you scroll away */
  gsap.to("header .wrap", { yPercent: -18, opacity: 0.15, ease: "none", scrollTrigger: { trigger: "header", start: "top top", end: "bottom top", scrub: true } });

  /* count-up stats */
  $$("[data-count]").forEach(b => {
    const to = +b.textContent || 0, o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.6, ease: "power2.out", delay: 0.6, onUpdate: () => { b.textContent = Math.round(o.v); } });
  });

  /* sections: kicker + heading wipe in, the rest rises */
  $$("section.band, footer.band").forEach(sec => {
    const head = sec.querySelectorAll(":scope > .wrap > .kicker, :scope > .wrap > h2");
    const rest = sec.querySelectorAll(":scope > .wrap > p:not(.kicker), :scope > .wrap > div");
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: "top 80%", once: true } });
    if (head.length) tl.from(head, { clipPath: "inset(0 100% 0 0)", x: -20, duration: 0.8, stagger: 0.1, ease: "power3.out" });
    if (rest.length) tl.from(rest, { y: 40, opacity: 0, duration: 0.8, stagger: 0.08, ease: "power2.out" }, "<0.15");
    /* soft parallax on the heading while the section crosses the screen */
    const h2 = sec.querySelector(":scope > .wrap > h2");
    if (h2) gsap.fromTo(h2, { y: 24 }, { y: -24, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* concept map: nodes pop in the first time it is seen */
  const map = $("#map");
  if (map) ScrollTrigger.create({ trigger: map, start: "top 85%", once: true, onEnter: () => {
    map.classList.add("intro"); setTimeout(() => map.classList.remove("intro"), 2600);
  } });
  gsap.from("#panel", { x: 60, rotateY: -12, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: "#panel", start: "top 85%", once: true } });

  /* contrast lab: bars sweep in */
  gsap.from("#slice", { scale: 0.85, rotate: -4, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: "#slice", start: "top 85%", once: true } });

  /* MRI viewer frame tilts up into place */
  gsap.from(".nvbox", { rotateX: 18, y: 60, opacity: 0, transformPerspective: 900, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".nvbox", start: "top 88%", once: true } });

  /* action potential: the trace draws itself as you scroll */
  const ap = $("#aptrace");
  if (ap) {
    const L = ap.getTotalLength();
    gsap.set(ap, { strokeDasharray: L, strokeDashoffset: L });
    const tl = gsap.timeline({ scrollTrigger: { trigger: "#dg-ap", start: "top 75%", end: "center 40%", scrub: 0.6 } });
    tl.to(ap, { strokeDashoffset: 0, ease: "none" }).from(".aplbl text", { opacity: 0, y: 8, stagger: 0.08 }, 0.15);
  }

  /* neuron: a spike jumps node to node along the myelinated axon (saltatory conduction), then transmitter is released */
  const spike = $("#neuronsvg .spike");
  if (spike) {
    const hops = [188, 291, 373, 455, 537, 604];
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6, paused: true });
    tl.set(spike, { attr: { cx: 120, cy: 190 }, opacity: 0, scale: 0.4, transformOrigin: "center" })
      .to(spike, { attr: { cx: hops[0] }, opacity: 1, scale: 1, duration: 0.35, ease: "power1.in" });
    hops.slice(1).forEach(x => tl.to(spike, { attr: { cx: x }, duration: 0.14, ease: "power2.inOut" }).to(spike, { scale: 1.5, duration: 0.08, yoyo: true, repeat: 1 }));
    tl.to(spike, { opacity: 0, scale: 2.2, duration: 0.25 })
      .fromTo("#neuronsvg .release circle", { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: "power2.out" }, "-=0.1")
      .to("#neuronsvg .release circle", { opacity: 0.25, duration: 0.6 });
    ScrollTrigger.create({ trigger: "#dg-neuron", start: "top 85%", end: "bottom 10%", onToggle: st => (st.isActive ? tl.play() : tl.pause()) });
  }

  /* signal chain: steps flip up one after another */
  ScrollTrigger.create({ trigger: "#chain", start: "top 85%", once: true, onEnter: () =>
    gsap.from("#chain button", { rotateX: -90, y: 30, opacity: 0, transformOrigin: "50% 0%", transformPerspective: 700, duration: 0.7, stagger: 0.07, ease: "back.out(1.4)" }) });

  /* quiz card and brainstorm */
  gsap.from("#qcard", { rotateY: 25, x: 80, opacity: 0, transformPerspective: 1000, duration: 1, ease: "expo.out", scrollTrigger: { trigger: "#qcard", start: "top 88%", once: true } });
});

/* ---------- 3D tilt on cards (mouse and pen only) ---------- */
mm.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
  const tilt = el => {
    const rx = gsap.quickTo(el, "rotateX", { duration: 0.5, ease: "power3" }), ry = gsap.quickTo(el, "rotateY", { duration: 0.5, ease: "power3" });
    gsap.set(el, { transformPerspective: 900 });
    const max = el.matches(".wide") ? 3 : 7;
    const move = e => { const b = el.getBoundingClientRect(); rx(-((e.clientY - b.top) / b.height - 0.5) * max); ry(((e.clientX - b.left) / b.width - 0.5) * max); el.style.setProperty("--mx", ((e.clientX - b.left) / b.width * 100) + "%"); el.style.setProperty("--my", ((e.clientY - b.top) / b.height * 100) + "%"); };
    const out = () => { rx(0); ry(0); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", out);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", out); };
  };
  const offs = $$(".tilt, #qcard, .nvbox").map(tilt);
  const chain = $("#chain");
  const cm = e => { const b = e.target.closest("button"); if (b && !b._t) { b._t = 1; tilt(b); } };
  chain && chain.addEventListener("pointerover", cm);
  return () => { offs.forEach(f => f()); chain && chain.removeEventListener("pointerover", cm); };
});

/* ---------- 3D header brain ---------- */
const hero = $("#hero3d");
if (hero) import("./hero3d.js").then(m => m.startHero(hero, $("#hero-tip"))).catch(e => { console.error(e); hero.remove(); });

/* ---------- MRI viewer ---------- */
const mri = $("#mri3d");
if (mri) {
  const status = mri.querySelector("#nv-status");
  const go = () => {
    status.textContent = T("Starting the viewer…");
    import("./mri3d.js").then(m => m.startMri(mri)).catch(e => {
      status.textContent = T("The 3D viewer could not start in this browser (it needs WebGL2).");
      console.error(e);
    });
  };
  const save = navigator.connection && navigator.connection.saveData;
  const btn = mri.querySelector("#nv-load");
  btn.addEventListener("click", () => { btn.hidden = true; go(); }, { once: true });
  if (!save) {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); if (!btn.hidden) { btn.hidden = true; go(); } } }, { rootMargin: "400px" });
    io.observe(mri);
  }
}

/* layout shifts after a language switch (longer Vietnamese text) */
addEventListener("langchange", () => requestAnimationFrame(() => ScrollTrigger.refresh()));
