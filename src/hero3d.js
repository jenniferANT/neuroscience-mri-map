// 3D view of the concept graph in the header. Nodes and edges come from js/data.js.
import {
  WebGLRenderer, Scene, PerspectiveCamera, SphereGeometry, MeshBasicMaterial,
  InstancedMesh, Object3D, Color, BufferGeometry, Float32BufferAttribute,
  LineSegments, LineBasicMaterial, Group, Raycaster, Vector2, Vector3
} from "three";

export function startHero(canvas, tip) {
  const { NODES, EDGES } = window.NMAP;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try { renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true }); }
  catch (e) { canvas.remove(); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 7.2);
  const group = new Group();
  scene.add(group);

  // small 3D force layout, seeded so the shape is the same every visit
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
  const idx = new Map(NODES.map((n, i) => [n.id, i]));
  const P = NODES.map(n => new Vector3(rnd() * 4, rnd() * 4, rnd() * 4));
  const links = EDGES.map(e => [idx.get(e[0]), idx.get(e[2])]).filter(([a, b]) => a != null && b != null);
  for (let it = 0; it < 400; it++) {
    const F = P.map(() => new Vector3());
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const d = P[i].clone().sub(P[j]); const l = Math.max(d.length(), 0.1);
      d.multiplyScalar(0.6 / (l * l * l)); F[i].add(d); F[j].sub(d);
    }
    for (const [a, b] of links) {
      const d = P[b].clone().sub(P[a]); const l = d.length();
      d.multiplyScalar((l - 1.4) * 0.05); F[a].add(d); F[b].sub(d);
    }
    P.forEach((p, i) => p.add(F[i].clampLength(0, 0.3)).multiplyScalar(0.995));
  }
  const c = new Vector3(); P.forEach(p => c.add(p)); c.divideScalar(P.length);
  let r = 0; P.forEach(p => { p.sub(c); r = Math.max(r, p.length()); });
  P.forEach(p => p.multiplyScalar(3.2 / r));

  const col = { 1: "#ff6b74", 2: "#72b4ff", 3: "#e0bd62", 4: "#e0bd62" };
  const mesh = new InstancedMesh(new SphereGeometry(1, 20, 14), new MeshBasicMaterial(), NODES.length);
  const o = new Object3D();
  NODES.forEach((n, i) => {
    o.position.copy(P[i]); o.scale.setScalar(n.d > 2 ? 0.11 : 0.14); o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix); mesh.setColorAt(i, new Color(col[n.d] || "#ffffff"));
  });
  group.add(mesh);
  const pts = [];
  links.forEach(([a, b]) => pts.push(P[a].x, P[a].y, P[a].z, P[b].x, P[b].y, P[b].z));
  const lg = new BufferGeometry(); lg.setAttribute("position", new Float32BufferAttribute(pts, 3));
  group.add(new LineSegments(lg, new LineBasicMaterial({ color: 0xbcd3ec, transparent: true, opacity: 0.35 })));

  // interaction: drag to turn, hover for a label, click to open the concept
  let rx = 0.25, ry = 0, vy = reduce ? 0 : 0.0025, drag = null, moved = 0, hover = -1;
  const ray = new Raycaster(), m = new Vector2();
  const pick = e => {
    const b = canvas.getBoundingClientRect();
    m.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(m, camera);
    const h = ray.intersectObject(mesh)[0];
    return h ? h.instanceId : -1;
  };
  canvas.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, rx, ry }; moved = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", e => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      ry = drag.ry + dx * 0.008; rx = Math.max(-1.2, Math.min(1.2, drag.rx + dy * 0.008)); render();
    }
    hover = pick(e);
    canvas.style.cursor = hover >= 0 ? "pointer" : "grab";
    if (hover >= 0) {
      const b = canvas.getBoundingClientRect();
      tip.textContent = NODES[hover].t; tip.hidden = false;
      tip.style.left = (e.clientX - b.left + 12) + "px"; tip.style.top = (e.clientY - b.top + 12) + "px";
    } else tip.hidden = true;
  });
  canvas.addEventListener("pointerup", e => {
    drag = null;
    if (moved < 5) { const i = pick(e); if (i >= 0) { location.hash = NODES[i].id; document.querySelector(".mapband").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); } }
  });
  canvas.addEventListener("pointerleave", () => { tip.hidden = true; });

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  function render() { group.rotation.set(rx, ry, 0); renderer.render(scene, camera); }
  new ResizeObserver(() => { size(); render(); }).observe(canvas);
  size(); render();

  // spin only while the header is on screen
  let on = false, raf = 0;
  const loop = () => { if (!drag) ry += vy; render(); raf = on ? requestAnimationFrame(loop) : 0; };
  if (vy) new IntersectionObserver(([en]) => { on = en.isIntersecting; if (on && !raf) raf = requestAnimationFrame(loop); }).observe(canvas);
}
