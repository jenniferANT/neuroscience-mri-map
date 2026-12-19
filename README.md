# Neuroscience & MRI concept map

A static study website: an interactive concept map of neuroscience foundations (Domain 01) and MRI physics (Domain 02), with previews of brain MRI anatomy and advanced neuroimaging (Domains 03–04).

Features: labelled concept graph, per-concept explanations, PubMed-checked sources, recall questions, personal notes, a T1/T2/TI contrast simulator, diagrams (neuron and synapse, action potential, MRI signal chain), a flashcard quiz and a brainstorm space for your own nodes.

Notes, your own nodes and quiz progress are stored in the browser (localStorage), so they stay on the device and browser you use.

## Files

- `index.html` — page structure, diagrams
- `css/styles.css` — styles (light and dark)
- `js/data.js` — concepts (`NMAP.NODES`), relationships (`NMAP.EDGES`), references (`NMAP.REFS`)
- `js/app.js` — map layout, panel, contrast lab, quiz, brainstorm

## 3D, motion and Vietnamese (Dec 2026)

- `src/enhance.js`: GSAP scroll motion (progress bar, section reveals, action potential drawn on scroll, saltatory spike on the neuron diagram, 3D card tilt, section dock). All motion is off under `prefers-reduced-motion`.
- `src/hero3d.js`: Three.js header: a point-cloud brain sampled from the MNI152 template (`data/brain-points.bin`, made by `npm run points`) with the concept graph inside it and spikes travelling along the relationships.
- `src/mri3d.js`: NiiVue viewer of the MNI152 template (`data/mni152.nii.gz`), with landmark buttons in both languages.
- `js/i18n.js` + `js/data.vi.js`: English / Tiếng Việt switch (VI · EN in the header, remembered per browser, `?lang=vi` in the URL also works). Page text uses `data-i18n` keys; concepts, questions and relationships are translated in `js/data.vi.js`.

After editing anything in `src/`, `css/` or `js/`, run:

```
npm install && npm run build
```

The build writes content-hashed files to `js/build/` and stamps `?v=` hashes into `index.html`, so a new deploy is never hidden by the browser or GitHub Pages cache.

## Run locally

No build step. Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

## Add a concept

In `js/data.js`, add to `NMAP.NODES`:

```js
{id:"hippo", d:3, t:"Hippocampus", tt:"Hippocampus and amygdala", r:["somekey"],
 s:`<p>Explanation…</p>`, q:[["Question?","Answer."]]}
```

and link it in `NMAP.EDGES` with `["hippo","is seen best in","planes"]`. Add any new reference to `NMAP.REFS` with its DOI and PMID, checked against PubMed.

## Deploy

Any static host works (Vercel, Netlify, GitHub Pages, Cloudflare Pages). The site root is this folder.
