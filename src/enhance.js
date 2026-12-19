// Progressive enhancements: motion, the 3D header graph and the MRI viewer.
// The page works without this file; everything here is added on top.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => {
  gsap.from("header h1, header p, header .tools", { y: 18, opacity: 0, duration: 0.8, stagger: 0.12, ease: "power3.out" });
  gsap.utils.toArray("section.band, footer.band").forEach(sec => {
    const parts = sec.querySelectorAll(":scope > .wrap > h2, :scope > .wrap > p, :scope > .wrap > div");
    if (!parts.length) return;
    gsap.from(parts, { y: 28, opacity: 0, duration: 0.7, stagger: 0.08, ease: "power2.out",
      scrollTrigger: { trigger: sec, start: "top 82%", once: true } });
  });
});

const hero = document.getElementById("hero3d");
if (hero) import("./hero3d.js").then(m => m.startHero(hero, document.getElementById("hero-tip"))).catch(() => hero.remove());

const mri = document.getElementById("mri3d");
if (mri) {
  const status = mri.querySelector("#nv-status");
  const go = () => {
    status.textContent = "Starting the viewer…";
    import("./mri3d.js").then(m => m.startMri(mri)).catch(e => {
      status.textContent = "The 3D viewer could not start in this browser (it needs WebGL2).";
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
