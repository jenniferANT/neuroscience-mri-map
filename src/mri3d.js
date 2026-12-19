// Real-MRI viewer built on NiiVue. Loads the MNI152 template (ICBM 2009) from data/.
import { Niivue, SLICE_TYPE, SHOW_RENDER } from "@niivue/niivue";

// Approximate MNI coordinates (mm), checked by eye on this template. Left hemisphere where paired.
export const LANDMARKS = [
  { k: "hip", t: "Hippocampus", mm: [-26, -22, -14], view: SLICE_TYPE.CORONAL, s: "Medial temporal lobe, curled along the floor of the temporal horn. Key for forming new episodic memories; shrinks early in Alzheimer's disease and is studied in depression and PTSD.", vt: "Hồi hải mã (hippocampus)", vs: "Thùy thái dương trong, cuộn dọc sàn sừng thái dương của não thất bên. Then chốt để hình thành trí nhớ sự kiện mới; teo sớm trong bệnh Alzheimer và được nghiên cứu trong trầm cảm và PTSD." },
  { k: "amy", t: "Amygdala", mm: [-22, -4, -20], view: SLICE_TYPE.CORONAL, s: "Just in front of the hippocampus. Detects threat and tags emotional salience; central to fear-circuit models of anxiety and PTSD.", vt: "Hạnh nhân (amygdala)", vs: "Nằm ngay trước hồi hải mã. Phát hiện mối đe dọa và gắn nhãn mức độ nổi bật cảm xúc; trung tâm của các mô hình mạch sợ hãi trong lo âu và PTSD." },
  { k: "tha", t: "Thalamus", mm: [-10, -18, 8], view: SLICE_TYPE.AXIAL, s: "Paired relay hub beside the third ventricle. Nearly every sensory pathway except smell passes through it on the way to cortex.", vt: "Đồi thị (thalamus)", vs: "Trạm chuyển tiếp đôi nằm hai bên não thất ba. Gần như mọi đường cảm giác, trừ khứu giác, đều đi qua đây trên đường tới vỏ não." },
  { k: "cau", t: "Caudate head", mm: [-12, 12, 10], view: SLICE_TYPE.AXIAL, s: "Grey matter bulging into the frontal horn of the lateral ventricle. Part of the striatum: learning, habits and goal-directed action.", vt: "Đầu nhân đuôi (caudate)", vs: "Chất xám lồi vào sừng trán của não thất bên. Thuộc thể vân: học tập, thói quen và hành động có mục tiêu." },
  { k: "put", t: "Putamen", mm: [-26, 2, 2], view: SLICE_TYPE.AXIAL, s: "Lateral part of the striatum, outside the internal capsule. Motor loops; dopamine loss here underlies Parkinson's disease.", vt: "Nhân bèo sẫm (putamen)", vs: "Phần ngoài của thể vân, nằm ngoài bao trong. Thuộc các vòng vận động; mất dopamine ở đây là nền tảng của bệnh Parkinson." },
  { k: "ins", t: "Insula", mm: [-38, 4, 2], view: SLICE_TYPE.AXIAL, s: "Cortex hidden deep in the lateral sulcus. Interoception and awareness of body states; often reported in anxiety research.", vt: "Thùy đảo (insula)", vs: "Vỏ não ẩn sâu trong rãnh bên. Cảm nhận nội thể và nhận biết trạng thái cơ thể; thường được báo cáo trong nghiên cứu lo âu." },
  { k: "ccg", t: "Corpus callosum (genu)", mm: [0, 26, 6], view: SLICE_TYPE.SAGITTAL, s: "Front bend of the largest white-matter bridge between the hemispheres. Bright on T1 because myelin shortens T1.", vt: "Thể chai (gối)", vs: "Chỗ uốn phía trước của cầu chất trắng lớn nhất nối hai bán cầu. Sáng trên T1 vì myelin làm ngắn T1." },
  { k: "ccs", t: "Corpus callosum (splenium)", mm: [0, -38, 10], view: SLICE_TYPE.SAGITTAL, s: "Thick back end of the corpus callosum, carrying fibres between the occipital and parietal lobes.", vt: "Thể chai (lồi, splenium)", vs: "Đầu sau dày của thể chai, mang sợi giữa thùy chẩm và thùy đỉnh hai bên." },
  { k: "lv", t: "Lateral ventricle", mm: [-8, -10, 23], view: SLICE_TYPE.CORONAL, s: "CSF-filled space, dark on T1 and bright on T2. Ventricles enlarge as brain tissue is lost with age and in some psychiatric disorders.", vt: "Não thất bên", vs: "Khoang chứa dịch não tủy, tối trên T1 và sáng trên T2. Não thất giãn rộng khi mô não mất đi theo tuổi và trong một số rối loạn tâm thần." },
  { k: "pon", t: "Pons", mm: [0, -26, -34], view: SLICE_TYPE.SAGITTAL, s: "Brainstem bulge between midbrain and medulla. Carries motor tracts and links cortex to cerebellum.", vt: "Cầu não (pons)", vs: "Phần phình của thân não giữa trung não và hành não. Mang các bó vận động và nối vỏ não với tiểu não." },
  { k: "v4", t: "Fourth ventricle", mm: [0, -40, -26], view: SLICE_TYPE.SAGITTAL, s: "CSF space behind the pons, in front of the cerebellum.", vt: "Não thất bốn", vs: "Khoang dịch não tủy nằm sau cầu não, trước tiểu não." },
  { k: "cbl", t: "Cerebellum", mm: [-26, -64, -34], view: SLICE_TYPE.CORONAL, s: "Under the occipital lobe. Coordinates movement and timing, and also contributes to cognition and emotion.", vt: "Tiểu não (cerebellum)", vs: "Nằm dưới thùy chẩm. Điều phối vận động và nhịp thời gian, đồng thời góp phần vào nhận thức và cảm xúc." },
  { k: "m1", t: "Precentral gyrus (motor hand area)", mm: [-38, -22, 58], view: SLICE_TYPE.AXIAL, s: "Primary motor cortex. The hand area makes a knob-shaped bend in the central sulcus, easy to spot on axial slices.", vt: "Hồi trước trung tâm (vùng vận động bàn tay)", vs: "Vỏ vận động sơ cấp. Vùng bàn tay tạo một chỗ uốn hình núm trên rãnh trung tâm, dễ nhận ra trên lát cắt ngang." }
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
  const T = x => (window.I18N ? window.I18N.t(x) : x), vi = () => window.I18N && window.I18N.lang === "vi";
  status.textContent = T("Loading the brain template (about 4 MB)…");
  await nv.loadVolumes([{ url: "data/mni152.nii.gz", colormap: "gray" }]);
  status.textContent = "";
  root.classList.add("ready");

  const fmt = mm => mm.slice(0, 3).map(v => Math.round(v)).join(", ");
  nv.onLocationChange = d => {
    if (!d || !d.mm) return;
    const v = d.values && d.values[0] ? d.values[0].value : null;
    out.textContent = `MNI ${fmt(d.mm)} mm` + (v != null ? ` · ${T("intensity")} ${Math.round(v)}` : "");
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
  let current = null;
  const showInfo = L => {
    info.innerHTML = "";
    const h = document.createElement("h3"); h.textContent = vi() ? L.vt : L.t;
    const p = document.createElement("p"); p.textContent = vi() ? L.vs : L.s;
    const c = document.createElement("p"); c.className = "small mute";
    c.textContent = `${T("Approximate MNI position")} ${L.mm.join(", ")} mm ${L.mm[0] < 0 ? T("(left side; the right side mirrors it)") : T("(midline)")}.`;
    info.append(h, p, c);
  };
  LANDMARKS.forEach(L => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = vi() ? L.vt : L.t; b.dataset.k = L.k;
    b.addEventListener("click", () => {
      nv.scene.crosshairPos = nv.mm2frac(L.mm);
      setView(L.view);
      nv.drawScene();
      nv.createOnLocationChange && nv.createOnLocationChange();
      list.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      current = L; showInfo(L);
    });
    list.append(b);
  });
  addEventListener("langchange", () => {
    list.querySelectorAll("button").forEach(b => { const L = LANDMARKS.find(x => x.k === b.dataset.k); b.textContent = vi() ? L.vt : L.t; });
    if (current) showInfo(current);
  });
  return nv;
}
