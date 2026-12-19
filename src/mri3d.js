// Real-MRI viewer built on NiiVue. Loads the MNI152 template (ICBM 2009) from data/.
import { Niivue, SLICE_TYPE, SHOW_RENDER } from "@niivue/niivue";

// Approximate MNI coordinates (mm), checked by eye on this template. Left hemisphere where paired.
export const LANDMARKS = [
  { k: "hip", t: "Hippocampus", mm: [-26, -22, -14], view: SLICE_TYPE.CORONAL, s: "Medial temporal lobe, curled along the floor of the temporal horn. Key for forming new episodic memories; shrinks early in Alzheimer's disease and is studied in depression and PTSD." },
  { k: "amy", t: "Amygdala", mm: [-22, -4, -20], view: SLICE_TYPE.CORONAL, s: "Just in front of the hippocampus. Detects threat and tags emotional salience; central to fear-circuit models of anxiety and PTSD." },
  { k: "tha", t: "Thalamus", mm: [-10, -18, 8], view: SLICE_TYPE.AXIAL, s: "Paired relay hub beside the third ventricle. Nearly every sensory pathway except smell passes through it on the way to cortex." },
  { k: "cau", t: "Caudate head", mm: [-12, 12, 10], view: SLICE_TYPE.AXIAL, s: "Grey matter bulging into the frontal horn of the lateral ventricle. Part of the striatum: learning, habits and goal-directed action." },
  { k: "put", t: "Putamen", mm: [-26, 2, 2], view: SLICE_TYPE.AXIAL, s: "Lateral part of the striatum, outside the internal capsule. Motor loops; dopamine loss here underlies Parkinson's disease." },
  { k: "ins", t: "Insula", mm: [-38, 4, 2], view: SLICE_TYPE.AXIAL, s: "Cortex hidden deep in the lateral sulcus. Interoception and awareness of body states; often reported in anxiety research." },
  { k: "ccg", t: "Corpus callosum (genu)", mm: [0, 26, 6], view: SLICE_TYPE.SAGITTAL, s: "Front bend of the largest white-matter bridge between the hemispheres. Bright on T1 because myelin shortens T1." },
  { k: "ccs", t: "Corpus callosum (splenium)", mm: [0, -38, 10], view: SLICE_TYPE.SAGITTAL, s: "Thick back end of the corpus callosum, carrying fibres between the occipital and parietal lobes." },
  { k: "lv", t: "Lateral ventricle", mm: [-8, -10, 23], view: SLICE_TYPE.CORONAL, s: "CSF-filled space, dark on T1 and bright on T2. Ventricles enlarge as brain tissue is lost with age and in some psychiatric disorders." },
  { k: "pon", t: "Pons", mm: [0, -26, -34], view: SLICE_TYPE.SAGITTAL, s: "Brainstem bulge between midbrain and medulla. Carries motor tracts and links cortex to cerebellum." },
  { k: "v4", t: "Fourth ventricle", mm: [0, -40, -26], view: SLICE_TYPE.SAGITTAL, s: "CSF space behind the pons, in front of the cerebellum." },
  { k: "cbl", t: "Cerebellum", mm: [-26, -64, -34], view: SLICE_TYPE.CORONAL, s: "Under the occipital lobe. Coordinates movement and timing, and also contributes to cognition and emotion." },
  { k: "m1", t: "Precentral gyrus (motor hand area)", mm: [-38, -22, 58], view: SLICE_TYPE.AXIAL, s: "Primary motor cortex. The hand area makes a knob-shaped bend in the central sulcus, easy to spot on axial slices." }
];

const CUT_AZ = 180;

export async function startMri(root) {
  const canvas = root.querySelector("#nv");
  const status = root.querySelector("#nv-status");
  const out = root.querySelector("#nv-where");
  const info = root.querySelector("#nv-info");
  const nv = new Niivue({
    backColor: [0, 0, 0, 1],
    crosshairColor: [1, 0.42, 0.45, 1],
    show3Dcrosshair: true,
    isOrientCube: true,
    multiplanarShowRender: SHOW_RENDER.ALWAYS,
    dragAndDropEnabled: false
  });
  await nv.attachTo("nv");
  status.textContent = "Loading the brain template (about 4 MB)…";
  await nv.loadVolumes([{ url: "data/mni152.nii.gz", colormap: "gray" }]);
  status.textContent = "";
  root.classList.add("ready");

  const fmt = mm => mm.slice(0, 3).map(v => Math.round(v)).join(", ");
  nv.onLocationChange = d => {
    if (!d || !d.mm) return;
    const v = d.values && d.values[0] ? d.values[0].value : null;
    out.textContent = `MNI ${fmt(d.mm)} mm` + (v != null ? ` · intensity ${Math.round(v)}` : "");
  };

  const views = root.querySelectorAll("[data-view]");
  const setView = t => {
    nv.setSliceType(t);
    views.forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.view === t)));
    root.querySelector(".clip").hidden = t !== SLICE_TYPE.RENDER;
  };
  views.forEach(b => b.addEventListener("click", () => setView(+b.dataset.view)));
  setView(SLICE_TYPE.MULTIPLANAR);

  // cut-away for the 3D view: depth 0 is the middle of the brain, azimuth sets which side is removed
  const cut = root.querySelector("#nv-cut"), depth = root.querySelector("#nv-depth");
  const setClip = () => { nv.setClipPlane(cut.checked ? [+depth.value / 100, CUT_AZ, 0] : [2, 0, 0]); depth.disabled = !cut.checked; };
  cut.addEventListener("change", setClip); depth.addEventListener("input", setClip); setClip();

  const list = root.querySelector("#nv-marks");
  LANDMARKS.forEach(L => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = L.t; b.dataset.k = L.k;
    b.addEventListener("click", () => {
      nv.scene.crosshairPos = nv.mm2frac(L.mm);
      setView(L.view);
      nv.drawScene();
      nv.createOnLocationChange && nv.createOnLocationChange();
      list.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      info.innerHTML = "";
      const h = document.createElement("h3"); h.textContent = L.t;
      const p = document.createElement("p"); p.textContent = L.s;
      const c = document.createElement("p"); c.className = "small mute";
      c.textContent = `Approximate MNI position ${L.mm.join(", ")} mm${L.mm[0] < 0 ? " (left side; the right side mirrors it)" : " (midline)"}.`;
      info.append(h, p, c);
    });
    list.append(b);
  });
  return nv;
}
