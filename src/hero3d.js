// Header hero: a glowing point-cloud brain sampled from the real MNI152 template
// (data/brain-points.bin, made by scripts/brain-points.mjs), with the concept graph from js/data.js
// floating inside it and "spikes" travelling along the relationships.
// Drag to turn, hover a node for its name, click to open it. Scroll dissolves the brain.
import {
  WebGLRenderer, Scene, PerspectiveCamera, SphereGeometry, MeshBasicMaterial, InstancedMesh, Object3D,
  BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial, NormalBlending,
  LineSegments, LineBasicMaterial, Group, Raycaster, Vector2, Vector3, Color
} from "three";

const VERT = `
attribute float aSize; attribute vec3 aColor; attribute float aSeed;
uniform float uTime, uScale, uSpread, uTwinkle, uDepth;
varying vec3 vColor; varying float vAlpha;
void main(){
  vec3 p = position;
  float l = length(p) + 1e-4;
  vec3 dir = p / l;
  // spread: points drift outward along their own direction plus a little swirl
  p += (dir * (0.6 + aSeed * 1.8) + vec3(sin(aSeed*91.0), cos(aSeed*53.0), sin(aSeed*17.0)) * 0.6) * uSpread;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(aSize * uScale / -mv.z, 1.0);
  vColor = aColor;
  vAlpha = mix(1.0, 0.55 + 0.45 * sin(uTime * 1.6 + aSeed * 60.0), uTwinkle);
  // far side of the brain fades, so it reads as a solid 3D shape
  vAlpha *= mix(1.0, clamp(1.5 - (-mv.z - 6.2) / 2.6, 0.18, 1.0), uDepth);
}`;
// Ink on paper: soft dots for the brain, flat pastel discs with a black outline for nodes and spikes.
const FRAG = `
uniform float uOpacity, uRing; varying vec3 vColor; varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  if (uRing > 0.5) {
    vec3 c = d > 0.33 ? vec3(0.067) : vColor;
    gl_FragColor = vec4(c, uOpacity * smoothstep(0.5, 0.46, d));
    return;
  }
  gl_FragColor = vec4(vColor, smoothstep(0.5, 0.2, d) * vAlpha * uOpacity * 0.55);
}`;

function cloud(n, { twinkle = 1, ring = 0 } = {}) {
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute("aColor", new Float32BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute("aSize", new Float32BufferAttribute(new Float32Array(n), 1));
  g.setAttribute("aSeed", new Float32BufferAttribute(new Float32Array(n), 1));
  const m = new ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: NormalBlending,
    uniforms: { uTime: { value: 0 }, uScale: { value: 400 }, uSpread: { value: 0 }, uTwinkle: { value: twinkle }, uOpacity: { value: 1 }, uDepth: { value: 0 }, uRing: { value: ring } }
  });
  const p = new Points(g, m);
  p.frustumCulled = false;
  return p;
}

export async function startHero(canvas, tip) {
  const { NODES, EDGES } = window.NMAP;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = canvas.closest("header") || canvas.parentElement;
  let renderer;
  try { renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
  catch (e) { canvas.remove(); return; }
  const pix = Math.min(devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(pix);

  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.1, 100);
  const CAM_Z = 8.4;
  camera.position.set(0, 0, CAM_Z);
  const world = new Group(); scene.add(world);
  const brain = new Group(); world.add(brain);
  const all = [];   // every Points cloud, for shared uniforms

  // ---------- brain point cloud ----------
  let buf = null;
  try { const r = await fetch(new URL("../../data/brain-points.bin", import.meta.url)); if (r.ok) buf = new Uint8Array(await r.arrayBuffer()); } catch (e) {}
  const toScene = (x, y, z) => [x / 40, (z - 8) / 40, (y + 18) / 40]; // MNI mm → scene: up = superior, +z = anterior
  if (buf) {
    const nO = buf[0] | buf[1] << 8, nW = buf[2] | buf[3] << 8, n = nO + nW;
    const pts = cloud(n); const g = pts.geometry;
    const P = g.attributes.position.array, C = g.attributes.aColor.array, S = g.attributes.aSize.array, D = g.attributes.aSeed.array;
    const front = new Color("#d23a68"), top = new Color("#6a4fd6"), back = new Color("#2a74c9"), wm = new Color("#8f7cf0"), tmp = new Color();
    for (let i = 0; i < n; i++) {
      const o = 4 + i * 3;
      const x = buf[o] / 255 * 160 - 80, y = buf[o + 1] / 255 * 200 - 115, z = buf[o + 2] / 255 * 170 - 75;
      const [sx, sy, sz] = toScene(x, y, z);
      P[i * 3] = sx; P[i * 3 + 1] = sy; P[i * 3 + 2] = sz;
      if (i < nO) {
        const a = Math.min(1, Math.max(0, (y + 105) / 175)); // posterior 0 → anterior 1
        tmp.copy(back).lerp(top, Math.min(1, a * 1.6)).lerp(front, Math.max(0, a - 0.55) / 0.45);
        S[i] = 0.03; tmp.lerp(new Color("#111"), 0.25);
      } else {
        const a = Math.min(1, Math.max(0, (y + 95) / 150));
        tmp.copy(back).lerp(top, Math.min(1, a * 1.6)).lerp(front, Math.max(0, a - 0.55) / 0.45).lerp(wm, 0.35);
        S[i] = 0.026; tmp.lerp(wm, 0.5);
      }
      C[i * 3] = tmp.r; C[i * 3 + 1] = tmp.g; C[i * 3 + 2] = tmp.b;
      D[i] = Math.random();
    }
    pts.material.uniforms.uDepth.value = 1; pts.material.uniforms.uTwinkle.value = 0.35;
    brain.add(pts); all.push(pts);
  }

  // ---------- dust ----------
  const dust = cloud(0);
  {
    const g = dust.geometry, P = g.attributes.position.array, C = g.attributes.aColor.array, S = g.attributes.aSize.array, D = g.attributes.aSeed.array;
    for (let i = 0; i < 500; i++) {
      const r = 5 + Math.random() * 9, t = Math.random() * Math.PI * 2, u = Math.random() * 2 - 1, s = Math.sqrt(1 - u * u);
      P[i * 3] = r * s * Math.cos(t); P[i * 3 + 1] = r * u * 0.7; P[i * 3 + 2] = r * s * Math.sin(t) - 3;
      C[i * 3] = 0.07; C[i * 3 + 1] = 0.07; C[i * 3 + 2] = 0.07;
      S[i] = 0.025 + Math.random() * 0.03; D[i] = Math.random();
    }
    world.add(dust); all.push(dust);
  }

  // ---------- concept graph (seeded 3D force layout, same shape every visit) ----------
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
  const idx = new Map(NODES.map((n, i) => [n.id, i]));
  const G = NODES.map(() => new Vector3(rnd() * 4, rnd() * 4, rnd() * 4));
  const links = EDGES.map(e => [idx.get(e[0]), idx.get(e[2])]).filter(([a, b]) => a != null && b != null);
  for (let it = 0; it < 400; it++) {
    const F = G.map(() => new Vector3());
    for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) {
      const d = G[i].clone().sub(G[j]); const l = Math.max(d.length(), 0.1);
      d.multiplyScalar(0.6 / (l * l * l)); F[i].add(d); F[j].sub(d);
    }
    for (const [a, b] of links) { const d = G[b].clone().sub(G[a]); d.multiplyScalar((d.length() - 1.4) * 0.05); F[a].add(d); F[b].sub(d); }
    G.forEach((p, i) => p.add(F[i].clampLength(0, 0.3)).multiplyScalar(0.995));
  }
  { const c = new Vector3(); G.forEach(p => c.add(p)); c.divideScalar(G.length);
    let r = 0; G.forEach(p => { p.sub(c); r = Math.max(r, p.length()); });
    G.forEach(p => { p.multiplyScalar(1.5 / r); p.x *= 0.8; p.z *= 1.2; p.y += 0.25; }); }

  const domCol = { 1: new Color("#ff8fa3"), 2: new Color("#8ec5ff"), 3: new Color("#ffd75e"), 4: new Color("#ffd75e") };
  const nodes = cloud(NODES.length, { twinkle: 0, ring: 1 });
  const nBase = new Float32Array(NODES.length), flash = new Float32Array(NODES.length);
  {
    const g = nodes.geometry, P = g.attributes.position.array, C = g.attributes.aColor.array, D = g.attributes.aSeed.array;
    NODES.forEach((n, i) => {
      P[i * 3] = G[i].x; P[i * 3 + 1] = G[i].y; P[i * 3 + 2] = G[i].z;
      const c = domCol[n.d] || new Color("#fff"); C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b;
      nBase[i] = n.d > 2 ? 0.15 : 0.18; D[i] = Math.random();
    });
    world.add(nodes); all.push(nodes);
  }
  const pick = new InstancedMesh(new SphereGeometry(1, 10, 8), new MeshBasicMaterial({ colorWrite: false, depthWrite: false }), NODES.length);
  { const o = new Object3D(); NODES.forEach((n, i) => { o.position.copy(G[i]); o.scale.setScalar(0.13); o.updateMatrix(); pick.setMatrixAt(i, o.matrix); }); }
  world.add(pick);
  const lp = []; links.forEach(([a, b]) => lp.push(G[a].x, G[a].y, G[a].z, G[b].x, G[b].y, G[b].z));
  const lg = new BufferGeometry(); lg.setAttribute("position", new Float32BufferAttribute(lp, 3));
  const lines = new LineSegments(lg, new LineBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.45, depthWrite: false }));
  world.add(lines);

  // ---------- spikes travelling along relationships ----------
  const adj = NODES.map(() => []);
  links.forEach(([a, b], li) => { adj[a].push([li, 1]); adj[b].push([li, -1]); });
  const K = reduce ? 0 : 24, TR = 1;
  const spikes = cloud(K * TR, { twinkle: 0, ring: 1 });
  const sp = [];
  for (let k = 0; k < K; k++) sp.push({ li: Math.floor(Math.random() * links.length), dir: Math.random() < 0.5 ? 1 : -1, t: Math.random(), v: 0.35 + Math.random() * 0.5 });
  { const g = spikes.geometry, C = g.attributes.aColor.array, S = g.attributes.aSize.array;
    const sc = [new Color("#d9ff5b"), new Color("#ffe680"), new Color("#6ee6f7")];
    for (let i = 0; i < K * TR; i++) { const c = sc[i % 3]; C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; S[i] = 0.1; } }
  if (K) { world.add(spikes); all.push(spikes); }
  const ends = l => [links[l.li][l.dir > 0 ? 0 : 1], links[l.li][l.dir > 0 ? 1 : 0]];
  function stepSpikes(dt) {
    const P = spikes.geometry.attributes.position.array;
    sp.forEach((l, k) => {
      l.t += dt * l.v;
      if (l.t >= 1) {
        const [, to] = ends(l); flash[to] = 1;
        const next = adj[to].filter(([li]) => li !== l.li);
        const pickN = next.length ? next[Math.floor(Math.random() * next.length)] : [Math.floor(Math.random() * links.length), 1];
        l.li = pickN[0]; l.dir = pickN[1]; l.t = 0;
      }
      const [a, b] = ends(l);
      for (let j = 0; j < TR; j++) {
        const t = Math.max(0, l.t - j * 0.045), i = (k * TR + j) * 3;
        P[i] = G[a].x + (G[b].x - G[a].x) * t; P[i + 1] = G[a].y + (G[b].y - G[a].y) * t; P[i + 2] = G[a].z + (G[b].z - G[a].z) * t;
      }
    });
    spikes.geometry.attributes.position.needsUpdate = true;
  }

  // ---------- interaction ----------
  let hover = -1, drag = null, moved = 0;
  let ry = -1.3, rx = 0.18, vy = reduce ? 0 : 0.0016, tiltX = 0, tiltY = 0, tx = 0, ty = 0;
  const ray = new Raycaster(), m2 = new Vector2();
  const hit = e => {
    const b = canvas.getBoundingClientRect();
    m2.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(m2, camera);
    const h = ray.intersectObject(pick)[0];
    return h ? h.instanceId : -1;
  };
  canvas.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, rx, ry }; moved = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", e => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      ry = drag.ry + dx * 0.008; rx = Math.max(-1.1, Math.min(1.1, drag.rx + dy * 0.008)); kick();
    }
    const h = hit(e);
    if (h !== hover) { hover = h; kick(); }
    canvas.style.cursor = hover >= 0 ? "pointer" : drag ? "grabbing" : "grab";
    if (hover >= 0) {
      const b = header.getBoundingClientRect();
      tip.textContent = NODES[hover].t; tip.hidden = false;
      tip.style.left = (e.clientX - b.left + 14) + "px"; tip.style.top = (e.clientY - b.top + 14) + "px";
    } else tip.hidden = true;
  });
  canvas.addEventListener("pointerup", e => {
    drag = null;
    if (moved < 5) { const i = hit(e); if (i >= 0) { location.hash = NODES[i].id; document.querySelector(".mapband").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); } }
  });
  canvas.addEventListener("pointerleave", () => { tip.hidden = true; hover = -1; });
  if (!reduce) header.addEventListener("pointermove", e => {
    const b = header.getBoundingClientRect();
    tx = ((e.clientX - b.left) / b.width - 0.5) * 0.35; ty = ((e.clientY - b.top) / b.height - 0.5) * 0.25;
  });

  // ---------- layout ----------
  let W = 0, H = 0;
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    const vis = 2 * Math.tan(camera.fov * Math.PI / 360) * CAM_Z;
    world.position.x = W > 900 ? vis * camera.aspect * 0.26 : 0;
    world.position.y = W > 900 ? 0 : vis * 0.12;
    const sc = H / (2 * Math.tan(camera.fov * Math.PI / 360)) * pix;
    all.forEach(p => p.material.uniforms.uScale.value = sc);
  }

  // ---------- loop ----------
  let intro = reduce ? 0 : 1, last = performance.now(), on = true, raf = 0, scrollP = 0;
  const onScroll = () => { const b = header.getBoundingClientRect(); scrollP = Math.min(1, Math.max(0, -b.top / Math.max(b.height, 1))); kick(); };
  addEventListener("scroll", onScroll, { passive: true });
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!drag) ry += vy * (1 - scrollP * 0.5) * dt * 60;
    if (intro > 0) intro = Math.max(0, intro - dt / 2.4);
    const e = intro * intro * (3 - 2 * intro);
    tiltX += (tx - tiltX) * 0.05; tiltY += (ty - tiltY) * 0.05;
    world.rotation.set(rx + tiltY + (reduce ? 0 : scrollP * 0.5), ry + tiltX, 0);
    camera.position.z = CAM_Z - (reduce ? 0 : scrollP * 1.6);
    const time = now / 1000;
    all.forEach(p => { const u = p.material.uniforms; u.uTime.value = time; });
    if (brain.children[0]) {
      const u = brain.children[0].material.uniforms;
      u.uSpread.value = reduce ? 0 : e * 3.2 + scrollP * 1.4;
      u.uOpacity.value = (1 - e * 0.7) * (1 - scrollP * 0.55);
    }
    nodes.material.uniforms.uSpread.value = reduce ? 0 : e * 2;
    nodes.material.uniforms.uOpacity.value = 1 - e;
    lines.material.opacity = 0.45 * (1 - e) * (1 - scrollP * 0.6);
    if (K) { stepSpikes(dt); spikes.material.uniforms.uOpacity.value = 1 - e; }
    const S = nodes.geometry.attributes.aSize.array;
    for (let i = 0; i < S.length; i++) { flash[i] *= 0.9; S[i] = nBase[i] * (1 + flash[i] * 0.6 + (i === hover ? 0.7 : 0)); }
    nodes.geometry.attributes.aSize.needsUpdate = true;
    renderer.render(scene, camera);
    raf = (on && !reduce) || intro > 0 ? requestAnimationFrame(frame) : 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  new ResizeObserver(() => { size(); kick(); }).observe(canvas);
  new IntersectionObserver(([en]) => { on = en.isIntersecting; if (on) kick(); }).observe(canvas);
  document.addEventListener("visibilitychange", () => { on = !document.hidden; if (on) kick(); });
  size(); onScroll(); kick();
}
