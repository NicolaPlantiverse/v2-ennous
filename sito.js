'use strict';
// Testi, lingua, numeri firmati e regia: la scena segue il passo che si sta leggendo.
const radice = document.documentElement;
const sceltaLingua = document.querySelector('#lingua');

// ---------- testi in inglese (l'italiano è nella pagina) ----------
const EN = {
  skip: 'Skip to content', navProb: 'The problem', navSol: 'The solution', navPipe: 'The pipeline', navVan: 'Benefits', navDom: 'Questions', navCon: 'Contact',
  sogliaEye: 'ENNOUS · PRIVATE NETWORK', sogliaSay: 'All knowledge starts from a point',
  sogliaFine: 'ENNOUS builds a private network on your company’s data and, for each question, puts the right models to work. Watch it being born.',
  accendi: 'LIGHT IT UP', sogliaPriv: 'Best with headphones. It starts by itself in a moment, without sound.',
  buildEye: 'BUILDING · SAMPLE DATA', salta: 'Skip',
  helloFacts: 'The bright points are a company’s data, each in its place in time. Around them, the second network: the models, one colour per family. The filaments between the two are the questions the direction layer assigns.',
  cMetodi: 'distinct methods', cFamiglie: 'families', cCasi: 'measured cases',
  secFonti: 'THE DATA SOURCES', secFam: 'THE MODEL FAMILIES', scopri: 'SEE HOW IT WORKS', parliamo: 'Talk to us about your case',
  probLabel: 'THE PROBLEM', probTitle: 'Plenty of data. Plenty of models. No direction.',
  probLead: 'Companies have more data and more analysis methods than ever. What is missing is someone who decides, question by question, which method to use, and who remembers how it went.',
  p1t: 'Which model should we use?', p1: 'Every question has dozens of possible methods. Picking one out of habit means never knowing whether it was the right one.',
  p2t: 'Trying them all costs too much.', p2: 'Running every method on every question takes time and compute that almost nobody can afford.',
  p3t: 'General-purpose chats do not know your company.', p3: 'The big chats everyone uses to write and search answer with what they learned from the web, run on the servers of a few large companies and do not show how they chose.',
  p4t: 'Every project starts from scratch.', p4: 'What worked last year stays in a folder: the next case does not know about it.',
  solLabel: 'THE SOLUTION', solTitle: 'Two networks working together.',
  solBody: 'ENNOUS builds two private networks: one of your data and one of the models. Between them sits a direction layer that, for each question, picks a few models, puts them to the test and remembers the result.',
  legDati: 'bright points: your data', legModelli: 'coloured points: the models', legPonti: 'filaments between the two: the work assigned',
  n1: 'STEP 1 OF 7', n2: 'STEP 2 OF 7', n3: 'STEP 3 OF 7', n4: 'STEP 4 OF 7', n5: 'STEP 5 OF 7', n6: 'STEP 6 OF 7', n7: 'STEP 7 OF 7',
  sCt: 'The models line up.', sC: 'A real question needs different kinds of data: images, sensor signals, energy series. Each goes to the model suited to it, which passes its result to the next: fusion, forecast, uncertainty. The chain wins, not the single model.',
  s1t: 'Your data becomes a network.', s1: 'Sensors, ERP, documents, time series, images. Each piece of data becomes a point in its place in time, and filaments join the ones that resemble each other. The data stays in your environment.',
  s2t: 'Around it, the network of models.', s2: 'Forecasting, statistics, causality, optimisation, anomalies, systems physics: hundreds of methods, one colour per family. None is always the best, which is why they sit in a network and not in a queue.',
  s3t: 'A question arrives.', s3: 'For example: how much energy will the plant produce tomorrow? The direction layer lights up the part of the network the question is about and calls a few candidates, not the whole catalogue.',
  s4t: 'Whoever passes the test stays.', s4: 'The candidates are tested on data they have never seen. Those that miss too much switch off, in red in the scene. The models that hold remain, with a declared uncertainty.',
  s5t: 'The network remembers.', s5: 'The link between that kind of question and the models that worked grows stronger. When a similar question arrives the network already knows where to start, and spends less compute.',
  s6t: 'New knowledge emerges.', s6: 'Sometimes the network finds a link between distant sources that no single model saw. It does not take it as true: it proposes it as a hypothesis, writes the success criterion first and puts it to the test.',
  pipeLabel: 'THE PIPELINE', pipeTitle: 'The chain wins, not the model.',
  pipeLead: 'In real cases data is never of one kind. In Plantiverse’s work on plants, multispectral images, satellite imagery, frequency signals from sensors and weather series all arrive together. No single model reads them all: each piece of data goes to the model suited to it, which passes its result to the next, all the way to the decision.',
  pipeObj: 'YOUR OBJECTIVE', pipeFine: 'ILLUSTRATION · SAMPLE METHOD NAMES AND LINKS',
  campoFasi: 'DATA → CATALOGUE → DIRECTION → FUSION → DECISION', catenaT: 'THE LIT CHAIN, STEP BY STEP',
  campoNota: 'Hover or tap a point. Lit: the models the direction layer chose for your objective. Dim: the rest of the catalogue, which stays idle and costs nothing. The particles are data travelling toward the decision. A schematic: points, names and links are examples.',
  pc1t: 'Different models for different data', pc1: 'Images need vision models, frequency signals need spectral analysis, time series need time models. A single model reads one thing well and everything else badly.',
  pc2t: 'The network chooses for your objective', pc2: 'Accuracy, reliable uncertainty, fast training or minimum compute: change the objective and the chain changes. The direction layer composes the one that meets it.',
  pc3t: 'It keeps going until it gets there', pc3: 'The network tries candidate chains and keeps searching until one reaches the objective on data it has never seen. If your data cannot get there, it tells you.',
  vanLabel: 'THE BENEFITS', vanTitle: 'What you get.',
  vanLead: 'Every figure comes from a signed file that the platform regenerates from its own records. Under each figure is its definition.',
  v1t: 'of compute saved', v1: 'Compared with running every candidate: the direction layer calls only a few.',
  v2t: 'models competing per decision', v2: 'The catalogue does not compete in full on every question: the rest uses nothing.',
  v3t: 'cases where the uncertainty holds', v3: 'The declared interval really contains the result, within tolerance.',
  v4t: 'distinct methods, no single vendor', v4: 'Anything that can answer enters the competition, whatever passes the test stays.',
  v5t: 'Your data stays yours', v5: 'No dependence on other companies’ platforms or on decisions by governments you do not control. Compute runs in your environment: your servers, a private cloud or an isolated machine.',
  v6t: 'Every choice can be checked', v6: 'A signed record keeps question, candidates, choices, costs and data fingerprints, not the data.',
  domLabel: 'FREQUENT QUESTIONS', domTitle: 'The questions we get asked.',
  q1: 'What is ENNOUS, in one sentence?', a1: 'A private network that, for each question your company asks, chooses the right models among hundreds, tests them on your data and remembers what worked.',
  q2: 'How is it different from the big chats people use every day?', a2: 'Those chats are the same for everyone: one big model, knowledge taken from the web, the vendor’s servers. ENNOUS is built on your data, composes many different methods into a chain chosen for your objective and shows how it chose.',
  q3: 'Where does my data end up?', a3: 'Nowhere: compute runs in your environment and the record keeps data fingerprints, not the data. At the end of a trial your data is returned or deleted.',
  q4: 'What does “network of models” mean?', a4: 'The analysis methods are not a list: they are linked by family and by experience. The network knows which ones worked on similar questions and starts from there.',
  q5: 'Why a chain of models and not the best model?', a5: 'Because in real cases the best model on its own does not exist: images, signals and time series need different models, put in series. ENNOUS composes the chain according to your objective (accuracy, reliable uncertainty, fast training or minimum compute) and keeps searching until it reaches it. If your data cannot reach it, it tells you.',
  q6: 'What do I need to start?', a6: 'A question that matters and the data you have. We run a trial on one of your cases, where we agree the compute should run; the cost is set after a conversation.',
  q7: 'Where do the figures come from?', a7: 'From a file the platform regenerates from its own records and signs: its fingerprint is at the bottom of the benefits. In a project, the client sees the records of their own case.',
  q8: 'Who is behind it?', a8: 'ENNOUS is developed in Rome by Ecobubble S.R.L. and Plantiverse S.R.L., an innovative startup. It was born on plants: reading living, noisy systems that are never the same.',
  setLabel: 'WHERE WE HAVE TESTED IT', setTitle: 'Different sectors, the same direction.', setBody: 'cases measured on data the models had never seen.',
  e1t: 'Energy', e1: 'Wind and solar production.', e2t: 'Finance', e2: 'Loans, liquidity, market volatility.', e3t: 'Fraud', e3: 'Card transactions and file integrity.',
  e4t: 'Environment', e4: 'Air quality and river flow.', e5t: 'Agrifood', e5: 'Wine quality, crops and soil.', e6t: 'Geophysics', e6: 'Seismics, accelerograms, subsurface.',
  e7t: 'Mobility', e7: 'Traffic volumes.', e8t: 'Global risks', e8: 'Crisis signals, epidemics, conflicts.',
  conLabel: 'HOW TO START', conTitle: 'Let’s build your network.',
  conBody: 'Tell us about a question that matters and the data you have. We show you how the network calibrates itself on your case and how it is tested, before any commitment.',
  writeUs: 'Write to us', whoTitle: 'Who is behind it', whoBody: 'ENNOUS is developed in Rome by Ecobubble S.R.L. and Plantiverse S.R.L., an innovative startup.', sviluppo: 'Developed by Ecobubble S.R.L. and Plantiverse S.R.L.',
  dataTitle: 'Your data', dataBody: 'Compute runs in your environment. The signed record keeps question, candidates, choices, costs and data fingerprints, not the data.',
  mailTitle: 'Write to', footer: 'The intelligence that governs intelligences',
  impronta: 'Fingerprint of the signed file', numMissing: 'The signed numbers file could not be loaded.'
};
const IT_EXTRA = { impronta: 'Impronta del file firmato', numMissing: 'Il file dei numeri firmati non si è caricato.' };
const IT = {};
document.querySelectorAll('[data-copy]').forEach(el => { IT[el.dataset.copy] = el.innerHTML; });
Object.assign(IT, IT_EXTRA);
const inglese = () => sceltaLingua.value === 'en';
const testo = k => (inglese() ? EN : IT)[k] ?? IT[k] ?? '';
const traduci = ([it, en]) => (inglese() ? en : it);

function applicaLingua() {
  radice.lang = inglese() ? 'en' : 'it';
  document.querySelectorAll('[data-copy]').forEach(el => { const t = testo(el.dataset.copy); if (t) el.innerHTML = t; });
  document.title = inglese() ? 'ENNOUS · The intelligence that governs intelligences' : 'ENNOUS · L’intelligenza che governa le intelligenze';
  mostraNumeri();
  disegnaCatena();
  if (window.Rete) window.Rete.lingua();
  try { localStorage.setItem('ennous-lingua', sceltaLingua.value); } catch (e) { /* senza memoria locale */ }
}
try { const l = localStorage.getItem('ennous-lingua'); if (l === 'en') sceltaLingua.value = 'en'; } catch (e) { /* senza memoria locale */ }
sceltaLingua.addEventListener('change', applicaLingua);

// ---------- numeri firmati ----------
// Ogni cifra sta in un elemento data-numero e viene da dati/numeri_ennous.json, estratto del file che la piattaforma firma.
let firmati = null, erroreNumeri = false;
const DEFINIZIONI_EN = {
  metodi_distinti: 'distinct methods with at least one verified implementation; variants of the same method count once',
  modelli_per_decisione_mediana: 'median across cases of the average number of models competing per decision; the whole catalogue does not compete every time',
  risparmio_calcolo_mediana: 'median compute saved compared with running every candidate, on the same cases',
  casi_copertura_entro_tolleranza: 'cases where the measured interval coverage stays within the declared tolerance'
};
const cifre = (x, d = 0) => new Intl.NumberFormat(inglese() ? 'en-GB' : 'it-IT', { maximumFractionDigits: d, minimumFractionDigits: d }).format(x);
const numero = id => firmati?.contenuto.numeri.find(x => x.id === id);
function valore(x) {
  if (x.id === 'risparmio_calcolo_mediana') return cifre(x.valore * 100) + '%';
  if (x.id === 'casi_copertura_entro_tolleranza') return cifre(x.valore) + ' / ' + cifre(x.n);
  if (x.id === 'modelli_per_decisione_mediana') return cifre(x.valore, 1);
  return cifre(x.valore);
}
function mostraNumeri() {
  const impronta = document.querySelector('#numeri-impronta');
  if (!firmati) { impronta.textContent = erroreNumeri ? testo('numMissing') : ''; return; }
  document.querySelectorAll('[data-numero]').forEach(el => {
    const x = numero(el.dataset.numero); el.textContent = x ? valore(x) : '';
  });
  document.querySelectorAll('[data-definizione]').forEach(el => {
    const x = numero(el.dataset.definizione); if (!x) return;
    el.textContent = inglese() ? DEFINIZIONI_EN[x.id] : x.definizione;
  });
  impronta.textContent = testo('impronta') + ': ' + firmati.sha256.slice(0, 16);
}
fetch('dati/numeri_ennous.json')
  .then(r => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
  .then(d => { firmati = d; mostraNumeri(); })
  .catch(() => { erroreNumeri = true; mostraNumeri(); });
document.addEventListener('ennous:saluto', mostraNumeri);

// ---------- la pipeline: dati diversi, modelli diversi in serie, scelti per obiettivo ----------
// Illustrazione: i nomi dei metodi sono esempi. Cambia l'obiettivo e cambia la catena.
const COLONNE = [['I dati', 'The data'], ['Lettura', 'Reading'], ['Indici', 'Indices'], ['Fusione', 'Fusion'], ['Previsione', 'Forecast'], ['Decisione', 'Decision']];
const DATI = [[['Immagini multispettrali', 'Multispectral images'], '#9db7d5'], [['Satellite', 'Satellite'], '#9db7d5'], [['Frequenze dei sensori', 'Sensor frequencies'], '#9db7d5'], [['Meteo e suolo', 'Weather and soil'], '#9db7d5']];
const COLORI = ['#ee8574', '#ffd69a', '#b29cf0', '#8fe3b0', '#e2b955', '#8fe3b0', '#52d388', '#e2b955'];
const OBIETTIVI = [
  {n: ['Precisione', 'Accuracy'], nota: ['La regia prova più catene e tiene quella con l’errore più basso su dati mai visti, anche se chiede più calcolo.', 'The direction layer tries several chains and keeps the one with the lowest error on unseen data, even if it needs more compute.'],
    m: [['Rete profonda di visione', 'Deep vision network'], ['Indici spettrali corretti', 'Corrected spectral indices'], ['Analisi spettrale fine', 'Fine spectral analysis'], ['Ricostruzione dei dati mancanti', 'Missing data reconstruction'],
      ['Indici di vigore e stress', 'Vigour and stress indices'], ['Insieme di modelli ad alberi', 'Ensemble of tree models'], ['Modello di sequenza', 'Sequence model']]},
  {n: ['Incertezza affidabile', 'Reliable uncertainty'], nota: ['Conta che l’intervallo dichiarato contenga davvero il risultato: la regia sceglie modelli che sanno dire quanto sono sicuri.', 'What matters is that the declared interval really contains the result: the direction layer picks models that can say how sure they are.'],
    m: [['Segmentazione con incertezza', 'Segmentation with uncertainty'], ['Indici con errore stimato', 'Indices with estimated error'], ['Spettro con bande di confidenza', 'Spectrum with confidence bands'], ['Ricostruzione probabilistica', 'Probabilistic reconstruction'],
      ['Indici con intervallo', 'Indices with interval'], ['Media bayesiana dei modelli', 'Bayesian model averaging'], ['Previsione conforme', 'Conformal forecast']]},
  {n: ['Addestramento veloce', 'Fast training'], nota: ['Servono modelli che si addestrano in fretta e si aggiornano spesso: la regia preferisce metodi leggeri e già pronti.', 'You need models that train quickly and update often: the direction layer prefers light, ready-made methods.'],
    m: [['Visione preaddestrata', 'Pretrained vision'], ['Indici spettrali classici', 'Classic spectral indices'], ['Trasformata veloce', 'Fast transform'], ['Interpolazione', 'Interpolation'],
      ['Indici standard', 'Standard indices'], ['Regressione regolarizzata', 'Regularised regression'], ['Boosting leggero', 'Light boosting']]},
  {n: ['Calcolo minimo', 'Minimum compute'], nota: ['Per girare su una macchina piccola, in campo o in serra, la regia tiene la catena più leggera che raggiunge ancora l’obiettivo.', 'To run on a small machine, in the field or in the greenhouse, the direction layer keeps the lightest chain that still meets the objective.'],
    m: [['Soglie sulle bande', 'Band thresholds'], ['Indice di vegetazione', 'Vegetation index'], ['Picchi di frequenza', 'Frequency peaks'], ['Medie mobili', 'Moving averages'],
      ['Indici essenziali', 'Essential indices'], ['Regressione lineare', 'Linear regression'], ['Modello stagionale', 'Seasonal model']]}
];
const DECISIONE = [['Quando irrigare, dove intervenire', 'When to irrigate, where to act'], ['con incertezza dichiarata', 'with declared uncertainty']];
let obiettivo = 0, primaVolta = true;
const flusso = document.querySelector('#flusso'), fili = document.querySelector('#fili');
function nodo(titolo, sotto, col, riga, colore, extra = '') {
  return `<div class="nodo ${extra}" style="grid-column:${col};grid-row:${riga};--c:${colore}" data-k="${col}-${riga}"><i></i><b>${titolo}</b>${sotto ? `<span>${sotto}</span>` : ''}</div>`;
}
function disegnaCatena() {
  if (!flusso) return;
  const prima = new Map([...flusso.querySelectorAll('.nodo')].map(n => [n.dataset.k, n.textContent]));
  const o = OBIETTIVI[obiettivo], t = traduci;
  // i pulsanti si creano una volta e si aggiornano sul posto: chi usa la tastiera non perde il fuoco
  const scelte = document.querySelector('#obiettivi');
  if (scelte.children.length !== OBIETTIVI.length) {
    scelte.innerHTML = OBIETTIVI.map((x, i) => `<button type="button" data-i="${i}"></button>`).join('');
    scelte.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { obiettivo = +b.dataset.i; disegnaCatena(); }));
  }
  scelte.querySelectorAll('button').forEach((b, i) => { b.textContent = t(OBIETTIVI[i].n); b.setAttribute('aria-pressed', i === obiettivo); b.classList.toggle('attivo', i === obiettivo); });
  let h = COLONNE.map((c, i) => `<div class="colonna-t" style="grid-column:${i + 1}">${t(c)}</div>`).join('');
  DATI.forEach(([n, c], k) => { h += nodo(t(n), '', 1, k + 2, c); h += nodo(t(o.m[k]), '', 2, k + 2, COLORI[k]); });
  h += nodo(t(o.m[4]), '', 3, '2 / span 4', COLORI[4], 'alto');
  h += nodo(t(o.m[5]), '', 4, '2 / span 4', COLORI[5], 'alto');
  h += nodo(t(o.m[6]), t(DECISIONE[1]), 5, '2 / span 4', COLORI[6], 'alto');
  h += nodo(t(DECISIONE[0]), '', 6, '2 / span 4', 'var(--meta)', 'alto fine-catena');
  flusso.innerHTML = h; flusso.prepend(fili);
  document.querySelector('#pipe-nota').textContent = t(o.nota);
  if (!primaVolta) flusso.querySelectorAll('.nodo').forEach(n => { if (prima.get(n.dataset.k) !== n.textContent) { n.classList.add('cambia'); setTimeout(() => n.classList.remove('cambia'), 1400); } });
  primaVolta = false;
  requestAnimationFrame(tracciaFili);
  // il campo del catalogo sopra la catena: stessi modelli, stessi colori
  if (window.Campo) window.Campo.imposta({
    obiettivo, nome: t(o.n),
    dati: DATI.map(([n]) => t(n)),
    modelli: o.m.map(t), colori: COLORI.slice(0, 7),
    decisione: t(DECISIONE[0]), inglese: inglese()
  });
  // passando su un riquadro della catena si accende il suo punto nel campo
  flusso.querySelectorAll('.nodo').forEach(n => {
    n.addEventListener('mouseenter', () => window.Campo?.evidenzia(n.dataset.k));
    n.addEventListener('mouseleave', () => window.Campo?.evidenzia(null));
  });
}
function tracciaFili() {
  if (!flusso || getComputedStyle(fili).display === 'none') return;
  const R = flusso.getBoundingClientRect(), box = k => flusso.querySelector(`[data-k="${k}"]`).getBoundingClientRect();
  const dx = (a, b) => { const x1 = a.right - R.left, y1 = a.top + a.height / 2 - R.top, x2 = b.left - R.left, y2 = b.top + b.height / 2 - R.top, m = (x2 - x1) / 2; return `M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`; };
  const tratti = [];
  for (let k = 2; k <= 5; k++) { tratti.push(dx(box(`1-${k}`), box(`2-${k}`))); tratti.push(dx(box(`2-${k}`), box('3-2 / span 4'))); }
  tratti.push(dx(box('3-2 / span 4'), box('4-2 / span 4')), dx(box('4-2 / span 4'), box('5-2 / span 4')), dx(box('5-2 / span 4'), box('6-2 / span 4')));
  fili.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
  fili.innerHTML = tratti.map((d, i) => `<path class="base" d="${d}"/><path class="luce" d="${d}" style="animation-delay:${-(i * .37) % 3.2}s"/>`).join('');
}
addEventListener('resize', () => requestAnimationFrame(tracciaFili));
document.fonts?.ready.then(() => requestAnimationFrame(tracciaFili));

// ---------- regia: quale scena, e se la rete si vede ----------
const scene = [...document.querySelectorAll('[data-scena]')];
const trasparenti = [document.querySelector('#inizio'), document.querySelector('#soluzione')];
let inAttesa = false, ultima = '';
function aggiorna() {
  inAttesa = false;
  const c = innerHeight * .5;
  let attiva = scene[0];
  for (const s of scene) { const r = s.getBoundingClientRect(); if (r.top <= c) attiva = s; }
  const vede = trasparenti.some(s => { const r = s.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
  if (window.Rete) {
    window.Rete.visibile(vede);
    const n = attiva.dataset.scena;
    if (n !== 'nascosta' && n !== ultima) { ultima = n; window.Rete.imposta(n); }
  }
  const eroe = trasparenti[0].getBoundingClientRect();
  radice.classList.toggle('scorso', eroe.bottom < 80);
}
const chiedi = () => { if (!inAttesa) { inAttesa = true; requestAnimationFrame(aggiorna); } };
addEventListener('scroll', chiedi, { passive: true });
addEventListener('resize', chiedi);

// ---------- veste chiara o scura dal sistema ----------
matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', e => { radice.dataset.veste = e.matches ? 'chiaro' : 'notte'; });

applicaLingua();
aggiorna();
