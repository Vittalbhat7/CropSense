'use strict';
/* ===== Central configuration ===== */
const CONFIG = {
  MODE: 'api',                       // 'demo' or 'api'
  API_BASE_URL: 'https://7sorzat9e0.execute-api.ap-south-1.amazonaws.com',
  PREDICT_ENDPOINT: '/predict-with-gradcam',
  IMG_DIR: 'assets/images/', IMG_EXT: '.JPG',   // change IMG_EXT to .png/.jpeg if needed
  MAX_MB: 9.9, MIN_PX: 224, DARK_BELOW: 60, BRIGHT_ABOVE: 210, BLUR_BELOW: 30,
  THRESHOLDS: [[75, 'High confidence'], [35, 'Moderate confidence'], [20, 'Low confidence'], [0, 'Very uncertain']]
};
const MSG = {
  low: 'Low confidence prediction. The photograph may not provide sufficient visual information. Please upload a clearer photograph and try again.',
  vlow: 'Unable to make a reliable prediction. The photograph may be unclear or may not belong to one of the supported categories. Please upload a suitable plant leaf photograph.',
  disclaimer: 'CropSence provides AI-generated predictions for educational and research purposes. Results are not a substitute for professional agricultural diagnosis.'
};
const PLANT_NAMES = { 'Cherry_(including_sour)': 'Cherry', 'Corn_(maize)': 'Corn', 'Pepper,_bell': 'Bell Pepper' };
const H = null; // healthy category (text generated per plant)
/* Exact model class names -> [cause & conditions, visible symptoms, prevention] */
const DATA = {
 'Apple___Apple_scab': ['Caused by the fungus Venturia inaequalis; spreads in cool, wet spring weather.', 'Olive-green to brown velvety spots on leaves that darken and may cause leaf curling or drop; scabby, cracked fruit.', 'Rake and remove fallen leaves, prune for airflow, and choose scab-resistant varieties.'],
 'Apple___Black_rot': ['Caused by the fungus Botryosphaeria obtusa, which survives in cankers and mummified fruit.', 'Brown leaf spots with purple edges ("frog-eye" spots), rotting fruit and sunken cankers on branches.', 'Prune out cankers and dead wood, remove mummified fruit, and keep the canopy open.'],
 'Apple___Cedar_apple_rust': ['Caused by the fungus Gymnosporangium juniperi-virginianae, which needs both apple and juniper/cedar hosts.', 'Bright yellow-orange spots on the upper leaf surface, sometimes with small tube-like growths underneath.', 'Choose resistant varieties and remove nearby junipers where practical.'],
 'Apple___healthy': H,
 'Blueberry___healthy': H,
 'Cherry_(including_sour)___healthy': H,
 'Cherry_(including_sour)___Powdery_mildew': ['Caused by the fungus Podosphaera clandestina; favoured by warm days, cool nights and crowded canopies.', 'White powdery patches on leaves, with curling or distorted new growth.', 'Prune for airflow, avoid excess nitrogen and remove badly affected shoots.'],
 'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot': ['Caused by Cercospora fungi (gray leaf spot); favoured by warm, humid weather and corn residue left in the field.', 'Narrow rectangular tan to gray lesions that run parallel to the leaf veins.', 'Rotate crops, manage crop residue and use tolerant hybrids.'],
 'Corn_(maize)___Common_rust_': ['Caused by the fungus Puccinia sorghi; spores are carried by wind in cool, humid conditions.', 'Small, raised, brick-red to brown pustules scattered on both leaf surfaces.', 'Plant resistant hybrids and monitor fields early in the season.'],
 'Corn_(maize)___healthy': H,
 'Corn_(maize)___Northern_Leaf_Blight': ['Caused by the fungus Exserohilum turcicum; favoured by moderate temperatures and long leaf wetness.', 'Long, cigar-shaped gray-green to tan lesions on the leaves.', 'Use resistant hybrids, rotate crops and manage residue.'],
 'Grape___Black_rot': ['Caused by the fungus Guignardia bidwellii; favoured by warm, wet weather.', 'Tan leaf spots with dark borders, and berries that shrivel into hard black mummies.', 'Remove mummified fruit and infected material, and keep the canopy open to dry quickly.'],
 'Grape___Esca_(Black_Measles)': ['A trunk disease associated with a complex of wood-decay fungi entering through pruning wounds.', 'Interveinal "tiger-stripe" yellowing or browning of leaves, and spotted berries.', 'Prune in dry weather, protect pruning wounds and remove severely affected vines. There is no simple cure.'],
 'Grape___healthy': H,
 'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)': ['Caused by the fungus Pseudocercospora vitis (Isariopsis); favoured by warm, humid conditions.', 'Dark brown angular or irregular spots on older leaves that may merge and cause leaf drop.', 'Clear fallen leaves, improve airflow and avoid prolonged leaf wetness.'],
 'Orange___Haunglongbing_(Citrus_greening)': ['Caused by the bacterium Candidatus Liberibacter asiaticus, spread by the Asian citrus psyllid and infected plant material.', 'Blotchy yellow mottling of leaves, uneven yellowing, and small, lopsided, bitter fruit.', 'Use certified disease-free trees, control psyllids and report suspected cases to local authorities. Infected trees cannot be cured.'],
 'Peach___Bacterial_spot': ['Caused by the bacterium Xanthomonas arboricola pv. pruni; spreads in rain and wind.', 'Small angular water-soaked spots that turn purple-brown and fall out, leaving a shot-hole look.', 'Plant tolerant varieties and avoid overhead irrigation.'],
 'Peach___healthy': H,
 'Pepper,_bell___Bacterial_spot': ['Caused by Xanthomonas bacteria, often carried on seed and spread by splashing water.', 'Small water-soaked spots that turn brown with a raised, rough surface; yellowing and leaf drop.', 'Use clean seed, rotate crops and avoid handling wet plants.'],
 'Pepper,_bell___healthy': H,
 'Potato___Early_blight': ['Caused by the fungus Alternaria solani; favoured by warm weather, alternating wet and dry periods and stressed plants.', 'Brown spots with concentric rings (target-like), starting on older leaves.', 'Rotate crops, keep plants well nourished and remove infected debris.'],
 'Potato___healthy': H,
 'Potato___Late_blight': ['Caused by the oomycete Phytophthora infestans; spreads quickly in cool, wet weather.', 'Water-soaked dark lesions that expand rapidly, sometimes with white growth on the leaf underside.', 'Plant certified seed tubers, destroy volunteer plants and cull piles, and seek advice quickly if suspected.'],
 'Raspberry___healthy': H,
 'Soybean___healthy': H,
 'Squash___Powdery_mildew': ['Caused by powdery mildew fungi (commonly Podosphaera xanthii); favoured by warm, dry days and humid nights.', 'White powdery patches on leaf surfaces that spread and make leaves yellow and dry out.', 'Give plants space, choose resistant varieties and water at the base.'],
 'Strawberry___healthy': H,
 'Strawberry___Leaf_scorch': ['Caused by the fungus Diplocarpon earlianum; favoured by warm, wet weather and dense beds.', 'Many small purple spots that enlarge, giving leaves a scorched look.', 'Remove old infected leaves, avoid overcrowding and use drip irrigation.'],
 'Tomato___Bacterial_spot': ['Caused by Xanthomonas bacteria; spreads by splashing water and contaminated seed or tools.', 'Small dark, greasy-looking spots on leaves, often with yellow halos, and rough spots on fruit.', 'Use clean seed, rotate crops and avoid working with wet plants.'],
 'Tomato___Early_blight': ['Caused by Alternaria fungi; favoured by warm, humid weather and plant stress.', 'Brown spots with concentric rings on lower leaves first, often with yellowing around them.', 'Mulch, rotate crops, stake plants for airflow and remove lower infected leaves.'],
 'Tomato___healthy': H,
 'Tomato___Late_blight': ['Caused by the oomycete Phytophthora infestans; favoured by cool, wet weather.', 'Large greasy gray-green blotches that turn brown, sometimes with white growth underneath; fruit can rot.', 'Use healthy transplants, improve airflow, avoid wet foliage and seek advice quickly if suspected.'],
 'Tomato___Leaf_Mold': ['Caused by the fungus Passalora fulva; favoured by high humidity, especially in greenhouses.', 'Pale yellow spots on the upper leaf surface with olive-brown mold underneath.', 'Ventilate well, lower humidity and space plants.'],
 'Tomato___Septoria_leaf_spot': ['Caused by the fungus Septoria lycopersici; spreads by splashing water in warm, wet weather.', 'Many small circular spots with dark borders and gray centers, mostly on lower leaves.', 'Rotate crops, mulch and remove infected lower leaves.'],
 'Tomato___Spider_mites Two-spotted_spider_mite': ['Caused by the two-spotted spider mite, a pest rather than a pathogen; thrives in hot, dry, dusty conditions.', 'Fine yellow stippling, bronzing of leaves and fine webbing on the underside.', 'Monitor regularly, avoid water stress and dust, and encourage natural predators.'],
 'Tomato___Target_Spot': ['Caused by the fungus Corynespora cassiicola; favoured by warm, humid weather.', 'Brown spots with concentric rings and yellow halos on leaves; fruit may also be spotted.', 'Improve airflow, avoid wet foliage and remove infected debris.'],
 'Tomato___Tomato_mosaic_virus': ['Caused by Tomato mosaic virus, which spreads on hands, tools and seed.', 'Mottled light and dark green leaves, distorted or fern-like growth and reduced yield.', 'Use clean seed, sanitize tools, wash hands and remove infected plants.'],
 'Tomato___Tomato_Yellow_Leaf_Curl_Virus': ['Caused by a begomovirus spread by whiteflies.', 'Upward-curling, yellowing leaves, stunted plants and poor fruit set.', 'Control whiteflies, use screens or resistant varieties and remove infected plants.']
};
const GEN_MANAGE = 'Remove badly affected leaves, avoid working among wet plants, and follow local agricultural extension advice for any product choice. No specific product or dose is given here.';
const GEN_EXPERT = 'Consult a local agricultural expert if symptoms spread quickly, affect many plants, or you are unsure of the cause.';

/* ===== Derived items ===== */
const ITEMS = Object.keys(DATA).map((raw, i) => {
  const [p, d] = raw.split('___'), plant = PLANT_NAMES[p] || p, healthy = d === 'healthy', x = DATA[raw];
  const disease = healthy ? 'Healthy' : d.replace(/_/g, ' ').trim();
  return { i, raw, plant, disease, healthy, img: CONFIG.IMG_DIR + raw + CONFIG.IMG_EXT,
    cause: x ? x[0] : `Not applicable: this is a healthy-leaf category for ${plant}.`,
    sym: x ? x[1] : `Even green colour, normal shape and texture, and no spots, lesions, powdery growth or mold.`,
    prev: x ? x[2] : `Water at the base, keep nutrition balanced, give plants space and inspect leaves regularly.`,
    short: x ? x[1].split(';')[0] : `Typical healthy ${plant.toLowerCase()} leaf with no visible disease symptoms.` };
});
const PLANTS = [...new Set(ITEMS.map(t => t.plant))];
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const imgTag = t => `<img src="${encodeURI(t.img)}" data-path="${esc(t.img)}" alt="${esc(t.plant + ' ' + t.disease)}" loading="lazy">`;
document.addEventListener('error', e => {
  const im = e.target;
  if (im.tagName === 'IMG' && im.dataset.path) { const d = document.createElement('div'); d.className = 'ph'; d.textContent = 'Add image: ' + im.dataset.path; im.replaceWith(d); }
}, true);

/* ===== Navigation ===== */
function show(view, idx) {
  document.querySelectorAll('.view').forEach(v => v.hidden = v.id !== 'view-' + view);
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.go === (view === 'detail' ? 'encyclopedia' : view)));
  if (view === 'detail') renderDetail(idx);
  $('#nav').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false');
  window.scrollTo(0, 0);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(b.dataset.go); const v = e.target.closest('[data-view]'); if (v) show('detail', +v.dataset.view); });
$('#burger').addEventListener('click', () => { const o = $('#nav').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', o); });

/* ===== Theme ===== */
function setTheme(t) { document.documentElement.dataset.theme = t; $('#theme').textContent = t === 'dark' ? '☀' : '☾'; try { localStorage.setItem('cropsence-theme', t); } catch (e) {} }
let saved = 'light'; try { saved = localStorage.getItem('cropsence-theme') || 'light'; } catch (e) {}
setTheme(saved);
$('#theme').addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));

/* ===== Home & encyclopedia ===== */
$('#plants').innerHTML = PLANTS.map(p => `<span>${p}${ITEMS.some(t => t.plant === p && !t.healthy) ? '' : '<small>healthy only</small>'}</span>`).join('');
$('#fPlant').innerHTML = '<option value="">All plants</option>' + PLANTS.map(p => `<option>${p}</option>`).join('');
function renderCards() {
  const q = $('#q').value.trim().toLowerCase(), fp = $('#fPlant').value, ft = $('#fType').value;
  const list = ITEMS.filter(t => (!q || (t.plant + ' ' + t.disease).toLowerCase().includes(q)) && (!fp || t.plant === fp) && (!ft || (ft === 'healthy') === t.healthy));
  $('#cards').innerHTML = list.map(t => `<article class="card">${imgTag(t)}<div class="b"><small>${t.plant}</small><b>${t.disease}</b><p>${esc(t.short)}</p><button class="ghost" data-view="${t.i}">View Details</button></div></article>`).join('');
  $('#empty').hidden = list.length > 0; $('#count').textContent = `Showing ${list.length} of ${ITEMS.length} categories`;
}
['#q', '#fPlant', '#fType'].forEach(s => $(s).addEventListener('input', renderCards));
renderCards();

/* ===== Disease detail ===== */
function renderDetail(i) {
  const t = ITEMS[i], prev = ITEMS[(i + ITEMS.length - 1) % ITEMS.length], next = ITEMS[(i + 1) % ITEMS.length];
  const rel = ITEMS.filter(r => r.plant === t.plant && r.i !== i);
  $('#view-detail').innerHTML = `<button class="ghost" data-go="encyclopedia">← Back to Disease Encyclopedia</button>
  <div class="detail"><div class="big">${imgTag(t)}</div><div><p class="muted">${t.plant}</p><h1 style="margin-top:0">${t.disease}</h1>
  <h3>Overview</h3><p>${t.healthy ? `This category represents a healthy ${t.plant.toLowerCase()} leaf.` : `${t.disease} in ${t.plant.toLowerCase()}. ${esc(t.cause)}`}</p>
  <h3>${t.healthy ? 'Healthy leaf characteristics' : 'Common symptoms'}</h3><p>${esc(t.sym)}</p>
  <h3>How to identify it from a photo</h3><p>${t.healthy ? 'Look for uniform colour across the whole leaf and no marks on either surface.' : 'Compare the photo with the symptoms above and check both leaf surfaces. Several diseases look alike, so a photo alone can mislead.'}</p>
  ${t.healthy ? '' : `<h3>Causes and contributing conditions</h3><p>${esc(t.cause)}</p>`}
  <h3>${t.healthy ? 'Care and prevention' : 'Prevention'}</h3><p>${esc(t.prev)}</p>
  <h3>${t.healthy ? 'General care' : 'General management'}</h3><p>${t.healthy ? 'Keep monitoring leaves, avoid overwatering, and remove dead material.' : GEN_MANAGE}</p>
  <h3>When to consult an expert</h3><p>${GEN_EXPERT}</p></div></div>
  <div class="pn"><button class="ghost" data-view="${prev.i}">← ${prev.plant}: ${prev.disease}</button><button class="ghost" data-view="${next.i}">${next.plant}: ${next.disease} →</button></div>
  ${rel.length ? `<h2>Other ${t.plant} categories</h2><p class="chips">${rel.map(r => `<span><a href="#" data-view="${r.i}" style="color:inherit">${r.disease}</a></span>`).join('')}</p>` : ''}`;
  $('#view-detail').querySelectorAll('a[data-view]').forEach(a => a.addEventListener('click', e => e.preventDefault()));
}

/* ===== Upload & validation ===== */
let file = null, imgURL = null, last = null;
const drop = $('#drop'), input = $('#file');
drop.addEventListener('click', () => input.click());
drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
['dragover', 'dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', e => handle(e.dataTransfer.files[0]));
input.addEventListener('change', () => handle(input.files[0]));
$('#remove').addEventListener('click', reset);
function reset() { file = null; last = null; if (imgURL) URL.revokeObjectURL(imgURL); input.value = ''; $('#preview').hidden = true; drop.hidden = false; $('#checks').innerHTML = ''; $('#result').hidden = true; }
const note = (c, t) => `<li class="${c}">${t}</li>`;
function handle(f) {
  if (!f) return; reset(); const out = [];
  if (!['image/jpeg', 'image/png'].includes(f.type)) return $('#checks').innerHTML = note('err', 'Required check failed: only JPG, JPEG or PNG files are supported.');
  if (f.size > CONFIG.MAX_MB * 1048576) return $('#checks').innerHTML = note('err', `Required check failed: the file is larger than ${CONFIG.MAX_MB} MB.`);
  file = f; imgURL = URL.createObjectURL(f);
  const im = new Image();
  im.onload = () => {
    $('#prevImg').src = imgURL; $('#fname').textContent = f.name; $('#preview').hidden = false; drop.hidden = true;
    out.push(note('ok', 'Required checks passed: file type and size.'));
    if (Math.min(im.width, im.height) < CONFIG.MIN_PX) out.push(note('warn', 'Advisory: the image resolution is too low. Upload a higher-quality photograph.'));
    const c = document.createElement('canvas'), s = 128, k = Math.min(1, s / Math.max(im.width, im.height));
    c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height).data, gray = [];
    let sum = 0; for (let p = 0; p < d.length; p += 4) { const v = .299 * d[p] + .587 * d[p + 1] + .114 * d[p + 2]; gray.push(v); sum += v; }
    const mean = sum / gray.length;
    if (mean < CONFIG.DARK_BELOW) out.push(note('warn', 'Advisory: your photograph appears too dark. Try taking the image in natural daylight.'));
    else if (mean > CONFIG.BRIGHT_ABOVE) out.push(note('warn', 'Advisory: your photograph appears overexposed. Avoid direct harsh light.'));
    let n = 0, m = 0, m2 = 0; const w = c.width;
    for (let y = 1; y < c.height - 1; y++) for (let x = 1; x < w - 1; x++) { const j = y * w + x, l = 4 * gray[j] - gray[j - 1] - gray[j + 1] - gray[j - w] - gray[j + w]; n++; m += l; m2 += l * l; }
    if (n && m2 / n - (m / n) ** 2 < CONFIG.BLUR_BELOW) out.push(note('warn', 'Advisory: the photograph appears blurry. Please focus directly on the leaf.'));
    out.push(note('', 'Browser checks cannot confirm that the image contains a leaf.'));
    $('#checks').innerHTML = out.join('');
  };
  im.onerror = () => { $('#checks').innerHTML = note('err', 'Required check failed: this file could not be read as an image.'); reset(); };
  im.src = imgURL;
}

/* ===== Prediction (isolated API layer) ===== */
// Maps the backend JSON to the shape the UI uses. Edit ONLY this function when the FastAPI schema is final.
function mapResponse(j) {
  return {
    top: (j.top_predictions || []).map(p => ({
      raw: p.class_name,
      conf: p.confidence
    })),
    heatmap: j.gradcam?.heatmap_png || null,
    overlay: j.gradcam?.overlay_png || null
  };
}
async function predictViaApi(f) {
  const fd = new FormData(); fd.append('file', f);
  const r = await fetch(CONFIG.API_BASE_URL + CONFIG.PREDICT_ENDPOINT, { method: 'POST', body: fd });
  if (!r.ok) throw new Error('Server responded with status ' + r.status);
  return mapResponse(await r.json());
}
function demoPrediction() {
  const pick = [...ITEMS].sort(() => Math.random() - .5).slice(0, 3), c1 = 15 + Math.random() * 80;
  return { top: [{ raw: pick[0].raw, conf: c1 }, { raw: pick[1].raw, conf: (100 - c1) * .6 }, { raw: pick[2].raw, conf: (100 - c1) * .25 }], heatmap: null, overlay: null };
}
const level = c => CONFIG.THRESHOLDS.find(t => c >= t[0])[1];
$('#analyze').addEventListener('click', async () => {
  const box = $('#result'), btn = $('#analyze'); box.hidden = false; box.innerHTML = '<p class="muted">Analyzing…</p>'; btn.disabled = true;
  try {
    const demo = CONFIG.MODE !== 'api', res = demo ? demoPrediction() : await predictViaApi(file);
    if (!res.top.length) throw new Error('The server returned no predictions.');
    last = { ...res, demo, when: new Date() }; renderResult();
  } catch (err) { box.innerHTML = `<p class="panel">Could not get a prediction: ${esc(err.message)}. Check that the API at ${esc(CONFIG.API_BASE_URL)} is running.</p>`; }
  btn.disabled = false;
});
const find = raw => ITEMS.find(t => t.raw === raw);
function renderResult() {
  const r = last, top = find(r.top[0].raw), c = r.top[0].conf, lv = level(c);
  const warn = c < 20 ? MSG.vlow : c < 35 ? MSG.low : '';
  const cam = (lbl, src) => `<div>${src ? `<img src="${esc(src)}" alt="${lbl}">` : `<div class="ph">Not available yet: provided by the FastAPI backend</div>`}<p>${lbl}</p></div>`;
  $('#result').innerHTML = `<h2>Prediction result</h2>
  <p><span class="badge ${r.demo ? 'demo' : ''}">${r.demo ? 'Demonstration mode – sample output, not a real model prediction' : 'Real API mode'}</span></p>
  <div class="panel"><p class="muted">${top.plant}</p><h3 style="margin:0">${top.disease}</h3><p>Confidence: <b>${c.toFixed(1)}%</b> (${lv}) · Category: <code>${esc(top.raw)}</code></p>${warn ? `<p><b>${warn}</b></p>` : ''}
  <p class="muted" style="font-size:13px">Confidence labels are application-level interpretations, not validated probabilities.</p></div>
  <h3>Top predictions</h3>${r.top.slice(0, 3).map(p => { const t = find(p.raw); return `<div class="bar"><span>${t ? t.plant + ': ' + t.disease : esc(p.raw)}</span><i><b style="width:${Math.min(100, p.conf)}%"></b></i><span>${p.conf.toFixed(1)}%</span></div>`; }).join('')}
  <h3>Suggestions</h3><ul><li><b>Prevention:</b> ${esc(top.prev)}</li><li><b>Management:</b> ${top.healthy ? 'Keep up regular care and monitoring.' : GEN_MANAGE}</li><li><b>Expert advice:</b> ${GEN_EXPERT}</li></ul>
  <h3>Visual Explanation – Grad-CAM</h3><p class="muted">Grad-CAM helps visualize image regions that influenced the deep learning model's prediction.</p>
  <div class="cam">${cam('Original photograph', imgURL)}${cam('Grad-CAM heatmap', r.heatmap)}${cam('Heatmap overlay', r.overlay)}</div>
  <p class="muted">${MSG.disclaimer}</p><button id="pdf" class="cta">Download Report</button>`;
  $('#pdf').addEventListener('click', makePdf);
}

async function makePdf() {
  if (!window.jspdf) return alert('The PDF library could not be loaded. Check your internet connection.');

  const r = last, top = find(r.top[0].raw), doc = new window.jspdf.jsPDF(), L = 15;
  let y = 20;

  const line = (t, s = 11, b = false) => {
    doc.setFontSize(s);
    doc.setFont('helvetica', b ? 'bold' : 'normal');
    doc.splitTextToSize(String(t), 180).forEach(x => {
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
      doc.text(x, L, y);
      y += s * 0.5 + 2;
    });
  };

  // Helper to add Grad-CAM images to the PDF
  const addReportImage = async (src, label) => {
    if (!src) return;

    const image = new Image();

    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = src;
    });

    const maxW = 80;
    const maxH = 65;

    const scale = Math.min(
      maxW / image.naturalWidth,
      maxH / image.naturalHeight
    );

    const w = image.naturalWidth * scale;
    const h = image.naturalHeight * scale;

    if (y + 10 + h > 280) {
      doc.addPage();
      y = 20;
    }

    line(label, 11, true);
    doc.addImage(src, 'PNG', L, y, w, h);
    y += h + 8;
  };

  line('CropSence – Prediction Report', 18, true);
  line(r.when.toLocaleString());

  if (r.demo) {
    line('DEMONSTRATION OUTPUT – not a real model prediction', 11, true);
  }

  // Original uploaded leaf photograph
  y += 4;

  try {
    const im = $('#prevImg');

    doc.addImage(
      im,
      'JPEG',
      L,
      y,
      60,
      60 * im.naturalHeight / im.naturalWidth
    );

    y += 60 * im.naturalHeight / im.naturalWidth + 8;
  } catch (e) {}

  line(`Plant: ${top.plant}`, 12, true);
  line(`Disease: ${top.disease}`, 12, true);
  line(`Confidence: ${r.top[0].conf.toFixed(1)}% (${level(r.top[0].conf)})`);

  y += 3;
  line('Top predictions', 12, true);

  r.top.slice(0, 3).forEach(p => {
    const t = find(p.raw);

    line(
      `${t ? t.plant + ': ' + t.disease : p.raw} – ${p.conf.toFixed(1)}%`
    );
  });

  y += 3;
  line('Prevention and care', 12, true);
  line(top.prev);
  line(top.healthy ? 'Keep up regular care and monitoring.' : GEN_MANAGE);
  line(GEN_EXPERT);

  // Actual Grad-CAM images returned by FastAPI
  y += 3;
  line('Visual Explanation – Grad-CAM', 12, true);

  try {
    if (r.heatmap) {
      await addReportImage(r.heatmap, 'Grad-CAM heatmap');
    }

    if (r.overlay) {
      await addReportImage(
        r.overlay,
        'Grad-CAM overlay on original leaf'
      );
    }

    if (!r.heatmap && !r.overlay) {
      line('Grad-CAM images: not available.');
    }
  } catch (e) {
    console.error('Could not add Grad-CAM images to PDF:', e);
    line('Grad-CAM images could not be added to this report.');
  }

  y += 3;
  line(MSG.disclaimer, 9);

  doc.save('CropSence-report.pdf');
}


/* ===== About: metrics placeholders (fill in later, no invented values) ===== */
const METRICS = { 'Training accuracy': "98.85%", 'Validation accuracy': "97.09%", 'Test accuracy':"97.09%" , 'Precision (Macro)':"95.69%" , 'Recall (Macro)': "95.38%", 'F1-score (Macro)': "95.52%", 'Confusion matrix': "Will be updated soon" , 'External testing results': "Will be updated soon"};
$('#metrics').innerHTML = Object.entries(METRICS).map(([k, v]) => `<div class="panel"><b>${k}</b><p class="muted">${v ?? 'Not yet reported'}</p></div>`).join('');
show('home');
