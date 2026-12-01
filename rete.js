'use strict';
// Scena di ENNOUS. Apertura: i dati entrano dal piu vecchio, ognuno vola dal centro al suo posto, sotto cresce la scala
// del tempo; poi la rete si accende e intorno nasce la seconda rete, quella dei modelli, un colore per famiglia.
// Fra le due corrono i ponti: le domande che la regia assegna. Le parole stanno nel pannello, mai sopra la rete.
(() => {
const $ = id => document.getElementById(id);
const radice = document.documentElement;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647, (seed - 1) / 2147483646);
const gauss = () => { let u = 0; while (!u) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const T = () => performance.now() / 1000;
const inglese = () => radice.lang === 'en';
const L = (it, en) => inglese() ? en : it;

/* ======================= dati di esempio: fonti, famiglie, righe del registro ======================= */
const FONTI_DATI = [['Sensori', 'Sensors', 2017], ['Gestionale', 'ERP', 2014], ['Documenti', 'Documents', 2014], ['Serie storiche', 'Time series', 2015],
  ['Immagini', 'Images', 2019], ['Clienti', 'Customers', 2014], ['Fornitori', 'Suppliers', 2016], ['Energia', 'Energy', 2018]];
const PESI = [1.5, 1.3, 1, 1.2, .7, 1, .8, 1.1];
const RIGHE = [['sensori · temperatura della serra', 'sensors · greenhouse temperature'], ['gestionale · ordini evasi', 'ERP · fulfilled orders'],
  ['documenti · contratti con i fornitori', 'documents · supplier contracts'], ['serie storiche · consumi di energia', 'time series · energy use'],
  ['immagini · ispezioni dell’impianto', 'images · plant inspections'], ['clienti · reclami e richieste', 'customers · complaints and requests'],
  ['fornitori · tempi di consegna', 'suppliers · delivery times'], ['energia · produzione del campo solare', 'energy · solar field output'],
  ['sensori · umidità del suolo', 'sensors · soil moisture'], ['gestionale · scorte di magazzino', 'ERP · warehouse stock'],
  ['documenti · verbali di collaudo', 'documents · acceptance reports'], ['serie storiche · prezzi di acquisto', 'time series · purchase prices']];
const hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
const FAMIGLIE = [['Previsione', 'Forecasting', 0x52d388], ['Incertezza', 'Uncertainty', 0x4fd0e6], ['Ottimizzazione', 'Optimisation', 0xe2b955],
  ['Statistica', 'Statistics', 0xb29cf0], ['Anomalie', 'Anomalies', 0xee8574], ['Causalità', 'Causality', 0xa9dcff],
  ['Grafi e reti', 'Graphs and networks', 0x8fe3b0], ['Fisica dei sistemi', 'Systems physics', 0xffd69a]].map(([it, en, c]) => ({it, en, c: hex(c)}));
const ROSSO = hex(0xee5a4a);

/* ======================= motore grafico: filamenti luminosi con bagliore a quattro livelli ======================= */
const G = {ok: false};
const P_CAP = 1100, L_CAP = P_CAP * 4, M_N = 176, B_CAP = 320;
try {
  if (!window.THREE) throw new Error('three');
  const renderer = new THREE.WebGLRenderer({canvas: $('rete'), antialias: false, alpha: false, powerPreference: 'high-performance'});
  renderer.setClearColor(0x02030a, 1);
  Object.assign(G, {renderer, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(48, 1, .01, 200), group: new THREE.Group()});
  G.scene.add(G.group);
  const VQ = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  G.FSQ = new THREE.Scene(); G.OC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); G.QUAD = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); G.FSQ.add(G.QUAD);
  G.mkRT = (w, h, s) => new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), {type: THREE.HalfFloatType, samples: s || 0, depthBuffer: !!s});
  G.BRIGHT = new THREE.ShaderMaterial({vertexShader: VQ, uniforms: {t: {value: null}, th: {value: .16}}, fragmentShader: 'uniform sampler2D t;uniform float th;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th+.5,l),1.);}'});
  G.BLUR = new THREE.ShaderMaterial({vertexShader: VQ, uniforms: {t: {value: null}, dir: {value: new THREE.Vector2()}}, fragmentShader: `uniform sampler2D t;uniform vec2 dir;varying vec2 v;
void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+dir*1.385).rgb+texture2D(t,v-dir*1.385).rgb)*.316;c+=(texture2D(t,v+dir*3.231).rgb+texture2D(t,v-dir*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}`});
  G.COPY = new THREE.ShaderMaterial({vertexShader: VQ, uniforms: {t: {value: null}}, fragmentShader: 'uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=texture2D(t,v);}'});
  G.COMP = new THREE.ShaderMaterial({vertexShader: VQ, uniforms: {t: {value: null}, b0: {value: null}, b1: {value: null}, b2: {value: null}, b3: {value: null}, bs: {value: 1.1}, time: {value: 0}, res: {value: new THREE.Vector2()}},
    fragmentShader: `uniform sampler2D t,b0,b1,b2,b3;uniform float bs,time;uniform vec2 res;varying vec2 v;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture2D(t,v).rgb;vec3 b=texture2D(b0,v).rgb*.55+texture2D(b1,v).rgb*.75+texture2D(b2,v).rgb*.95+texture2D(b3,v).rgb*1.1;c+=b*bs;
float L=dot(c,vec3(.2126,.7152,.0722))*1.35;c=c*1.35*(1.+L/144.)/(1.+L);c=pow(c,vec3(.92));
vec2 q=v-.5;c*=1.-dot(q,q)*.9;c+=(h(v*res+fract(time))-.5)/255.;gl_FragColor=vec4(c,1.);}`});
  G.ok = true;
} catch (e) { G.ok = false; }
if (!G.ok) radice.classList.add('senza-webgl');

const SUGAR = [0x9d / 255, 0xb7 / 255, 0xd5 / 255], WARM = [1, .945, .8];
const ADD = () => ({transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending});
const U = {uTime: {value: 0}, uS: {value: 2}, uD: {value: 1}, uWave: {value: -100}, uR: {value: 1}};
const VS_P = `attribute float size;attribute float b;attribute float nu;attribute float hl;attribute vec3 color;
uniform float uTime,uS,uD,uWave,uR,uFade;varying vec3 vC;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;
float age=uTime-b;float fresh=age<0.?0.:exp(-age*1.8)*nu;float r=length(position)/uR;float w=exp(-pow((uTime-uWave-r*1.9)/.30,2.));
if(age<0.)gl_Position=vec4(2.,2.,2.,1.);
gl_PointSize=max(1.6*uD,size*uS*(1.+fresh*1.9+w*1.4+hl*1.6)/-mv.z);
vC=mix(color,vec3(${WARM.join(',')}),clamp(fresh*.9+w*.5+hl*.6,0.,1.))*(1.+fresh*1.6+w*1.5+hl*1.8)*uFade;}`;
const FS_P = `varying vec3 vC;void main(){vec2 q=gl_PointCoord-.5;float d=dot(q,q);if(d>.25)discard;float r=sqrt(d)*2.;float a=(1.-smoothstep(.2,.34,r))*1.05+exp(-d*34.)*.5;gl_FragColor=vec4(vC*a,1.);}`;
const VS_L = `attribute vec3 color;attribute float u;attribute float ph;attribute float b;varying vec3 vC;varying float vU;varying float vP;varying float vG;
uniform float uTime;void main(){vC=color;vU=u;vP=ph;vG=clamp((uTime-b)/.9,0.,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS_L = `varying vec3 vC;varying float vU;varying float vP;varying float vG;uniform float uA;uniform float uTime;uniform float uPulse;
void main(){if(vU>vG||vG<=0.)discard;float x=fract(uTime*.22+vP);float p=exp(-pow((vU-x)*16.,2.));float tip=exp(-pow((vU-vG)*10.,2.))*(1.-vG)*3.;
gl_FragColor=vec4(vC*(1.+p*uPulse*5.+tip)*uA,1.);}`;

function layerPoints(cap) {
  const g = new THREE.BufferGeometry();
  for (const [k, n] of Object.entries({position: 3, size: 1, b: 1, nu: 1, hl: 1, color: 3})) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(cap * n), n).setUsage(THREE.DynamicDrawUsage));
  g.setDrawRange(0, 0);
  const m = new THREE.Points(g, new THREE.ShaderMaterial({vertexShader: VS_P, fragmentShader: FS_P, uniforms: {...U, uFade: {value: 1}}, ...ADD()}));
  m.frustumCulled = false; return m;
}
function layerLines(cap, uA, uPulse) {
  const g = new THREE.BufferGeometry();
  for (const [k, n] of Object.entries({position: 3, color: 3, u: 1, ph: 1, b: 1})) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(cap * 2 * n), n).setUsage(THREE.DynamicDrawUsage));
  g.setDrawRange(0, 0);
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({vertexShader: VS_L, fragmentShader: FS_L, uniforms: {uA: {value: uA}, uTime: U.uTime, uPulse: {value: uPulse}}, ...ADD()}));
  m.frustumCulled = false; return m;
}
let DOCP, DOCL, MP, ML, BR, NP;
if (G.ok) {
  DOCL = layerLines(L_CAP, 1, 1); DOCL.renderOrder = 1; G.group.add(DOCL);
  DOCP = layerPoints(P_CAP); DOCP.renderOrder = 3; G.group.add(DOCP);
  // l'anello dei modelli sta fermo davanti a chi guarda; la rete dei dati ruota al suo interno
  ML = layerLines(M_N * 3, 1, .6); ML.renderOrder = 2; G.scene.add(ML);
  BR = layerLines(B_CAP, 1, 1.3); BR.renderOrder = 2; G.scene.add(BR);
  MP = layerPoints(M_N); MP.renderOrder = 4; G.scene.add(MP);
  NP = layerPoints(4); NP.renderOrder = 5; G.group.add(NP);
  const S = 6000, sp = new Float32Array(S * 3), sc = new Float32Array(S * 3), ss = new Float32Array(S);
  for (let i = 0; i < S; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, r = 40 + Math.random() * 30, q = Math.sqrt(1 - u * u);
    sp.set([r * q * Math.cos(a), r * u, r * q * Math.sin(a)], i * 3); const w = .25 + Math.random() * .5, t = Math.random(); sc.set([w * (t < .3 ? 1 : .8), w * .88, w * (t > .7 ? 1 : .82)], i * 3); ss[i] = Math.random() < .04 ? 3 : 1.2; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3)); sg.setAttribute('size', new THREE.BufferAttribute(ss, 1));
  const STARS = new THREE.Points(sg, new THREE.ShaderMaterial({vertexShader: 'attribute vec3 color;attribute float size;uniform float uD;varying vec3 vC;void main(){vC=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=size*uD;}',
    fragmentShader: 'varying vec3 vC;uniform float uA;void main(){vec2 q=gl_PointCoord-.5;float d=dot(q,q);if(d>.25)discard;gl_FragColor=vec4(vC*uA,1.);}', uniforms: {uA: {value: .6}, uD: U.uD}, ...ADD()}));
  STARS.renderOrder = 0; G.scene.add(STARS);
}

/* ======================= impaginazione: rete, scala del tempo, pannello ======================= */
let W, H, CX, CY, RMAX, wide, TLR = {x: 0, y: 0, w: 0, h: 0}, RT, LV = [];
const panel = $('panel'), tlBox = $('tl'), tlc = $('tlc'), tx = tlc.getContext('2d'), eroe = $('inizio');
function layout() {
  W = innerWidth; H = innerHeight;
  const DPR = Math.min(2.5, devicePixelRatio || 1), top = 72, bottom = H - 24, gutter = Math.max(16, W * .05);
  wide = W >= 860 && W / H > 1.12;
  radice.classList.toggle('stretto', !wide);
  const tlH = wide ? 92 : 64;
  if (wide) {
    const colW = Math.min(440, Math.max(330, W * .33)), px = W - gutter - colW;
    Object.assign(panel.style, {left: px + 'px', width: colW + 'px', top: top + 'px', height: (bottom - top) + 'px', marginTop: ''});
    TLR = {x: gutter, y: bottom - tlH, w: px - 48 - gutter, h: tlH};
    const netB = TLR.y - 18, netR = px - 48;
    CX = netR / 2 + gutter / 4; CY = (top + netB) / 2;
    RMAX = Math.min(netR / 2 - gutter / 4, (netB - top) / 2) - 14;
    radice.style.setProperty('--pan-x', px + 'px'); radice.style.setProperty('--pan-w', colW + 'px');
    eroe.style.minHeight = H + 'px';
  } else {
    const netH = Math.max(240, Math.min(H * .5, W * 1.05));
    TLR = {x: gutter, y: top + netH + 4, w: W - 2 * gutter, h: tlH};
    CX = W / 2; CY = top + netH / 2;
    RMAX = Math.min(W / 2 - 14, netH / 2) - 6;
    Object.assign(panel.style, {left: '', width: '', top: '', height: '', marginTop: (TLR.y + tlH + 8) + 'px'});
    radice.style.setProperty('--pan-x', gutter + 'px'); radice.style.setProperty('--pan-w', (W - 2 * gutter) + 'px');
    radice.style.setProperty('--rete-h', (top + netH + 12) + 'px');
    eroe.style.minHeight = '';
  }
  RMAX = Math.max(50, RMAX);
  Object.assign(tlBox.style, {left: TLR.x + 'px', top: TLR.y + 'px', width: TLR.w + 'px', height: TLR.h + 'px'});
  tlc.width = TLR.w * DPR; tlc.height = TLR.h * DPR; tx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (!G.ok) return;
  G.renderer.setPixelRatio(DPR); G.renderer.setSize(W, H, false);
  G.camera.aspect = W / H; G.camera.setViewOffset(W, H, W / 2 - CX, H / 2 - CY, W, H); G.camera.updateProjectionMatrix();
  const w = W * DPR, h = H * DPR;
  if (RT) { RT.dispose(); LV.forEach(l => { l.a.dispose(); l.b.dispose(); }); }
  RT = G.mkRT(w, h, 4); LV = [2, 4, 8, 16].map(f => ({a: G.mkRT(w / f, h / f), b: G.mkRT(w / f, h / f), w: w / f, h: h / f}));
  G.COMP.uniforms.res.value.set(w, h); U.uS.value = H / 400 * 2 * DPR; U.uD.value = DPR;
}
let lastW = 0;
addEventListener('resize', () => { if (wide === false && Math.abs(innerWidth - lastW) < 2 && Math.abs(innerHeight - H) < 140) return; lastW = innerWidth; layout(); });
function pass(m, target) { G.QUAD.material = m; G.renderer.setRenderTarget(target); G.renderer.render(G.FSQ, G.OC); }
function draw() {
  G.renderer.setRenderTarget(RT); G.renderer.render(G.scene, G.camera);
  G.BRIGHT.uniforms.t.value = RT.texture; pass(G.BRIGHT, LV[0].a);
  for (let k = 0; k < LV.length; k++) { const Lk = LV[k]; if (k) { G.COPY.uniforms.t.value = LV[k - 1].a.texture; pass(G.COPY, Lk.a); }
    for (let r = 0; r < (k ? 1 : 2); r++) { G.BLUR.uniforms.t.value = Lk.a.texture; G.BLUR.uniforms.dir.value.set(1 / Lk.w, 0); pass(G.BLUR, Lk.b); G.BLUR.uniforms.t.value = Lk.b.texture; G.BLUR.uniforms.dir.value.set(0, 1 / Lk.h); pass(G.BLUR, Lk.a); } }
  const u = G.COMP.uniforms; u.t.value = RT.texture; u.b0.value = LV[0].a.texture; u.b1.value = LV[1].a.texture; u.b2.value = LV[2].a.texture; u.b3.value = LV[3].a.texture; pass(G.COMP, null);
}

/* ======================= la rete dei dati: direzione = fonte, distanza dal centro = tempo ======================= */
const AREAS = [];
const SUBS = Array.from({length: 14}, () => Array.from({length: 3}, () => [gauss() * .2, gauss() * .2, gauss() * .2]));
function areaDir(i) {
  while (AREAS.length <= i) { const k = AREAS.length, n = FONTI_DATI.length, y = 1 - (k % n + .5) / n * 2, r = Math.sqrt(1 - y * y), th = k * 2.39996; AREAS.push([Math.cos(th) * r, y * .82, Math.sin(th) * r]); }
  return AREAS[i];
}
const docs = [];
let nLines = 0, tMin = Infinity, tMax = -Infinity;
const R_WORLD = 1.25;
function rOf(t) {
  if (!(t > 0) || !(tMax > tMin)) return .55;
  return .16 + 1.0 * Math.pow(clamp((t - tMin) / (tMax - tMin)), .85);
}
function target(d, out) { const r = rOf(d.t) * R_WORLD; out[0] = d.dir[0] * r; out[1] = d.dir[1] * r; out[2] = d.dir[2] * r; return out; }
const tmp = [0, 0, 0];
function addDoc(a, t, nu, at) {
  if (docs.length >= P_CAP) return null;
  const A = areaDir(a), sub = SUBS[a % SUBS.length][Math.floor(rnd() * 3)], sp = .075 + .05 * rnd() * rnd();
  let dir = [A[0] + sub[0] + gauss() * sp, A[1] + sub[1] + gauss() * sp, A[2] + sub[2] + gauss() * sp];
  const l = Math.hypot(...dir) || 1; dir = dir.map(v => v / l);
  if (t > 0) { tMin = Math.min(tMin, t); tMax = Math.max(tMax, t); }
  const d = {i: docs.length, a, t, nu, dir, born: at, cur: nu ? [0, 0, 0] : target({t, dir}, [0, 0, 0]), w: .6 + rnd() * rnd() * 2.4, hl: 0, hlT: 0};
  docs.push(d);
  if (G.ok) {
    const g = DOCP.geometry.attributes, i = d.i;
    g.size.array[i] = 7 + d.w * 2.6; g.b.array[i] = at; g.nu.array[i] = nu; g.hl.array[i] = 0;
    const k = nu ? 1 : .55; g.color.array.set([SUGAR[0] * k, SUGAR[1] * k, SUGAR[2] * k], i * 3);
    ['size', 'b', 'nu', 'hl', 'color'].forEach(n => g[n].needsUpdate = true);
    DOCP.geometry.setDrawRange(0, docs.length);
    const me = target(d, [0, 0, 0]), near = [];
    for (let j = 0; j < d.i; j++) { const o = docs[j], q = target(o, tmp), dd = Math.hypot(q[0] - me[0], q[1] - me[1], q[2] - me[2]) * (o.a === a ? 1 : 1.6); near.push([dd, o]); }
    near.sort((x, y) => x[0] - y[0]);
    const m = 2 + (rnd() < .5);
    for (let k2 = 0; k2 < Math.min(m, near.length); k2++) if (near[k2][0] < R_WORLD * .42) addLine(near[k2][1], d, at + .45 + rnd() * .5, Math.exp(-near[k2][0] * 2.2 / R_WORLD) * (near[k2][1].a === a ? 1 : .6));
  }
  return d;
}
const lineEnds = [];
function addLine(s, e, at, k) {
  if (nLines >= L_CAP) return;
  const g = DOCL.geometry.attributes, i = nLines++;
  lineEnds.push([s, e]);
  const ph = Math.random(), kk = k * (e.nu ? .2 : .1);
  g.color.array.set([SUGAR[0] * kk, SUGAR[1] * kk, SUGAR[2] * kk, SUGAR[0] * kk, SUGAR[1] * kk, SUGAR[2] * kk], i * 6);
  g.u.array.set([0, 1], i * 2); g.ph.array.set([ph, ph], i * 2); g.b.array.set([at, at], i * 2);
  ['color', 'u', 'ph', 'b'].forEach(n => g[n].needsUpdate = true);
  DOCL.geometry.setDrawRange(0, nLines * 2);
}
function moveDocs(now, dt) {
  if (!G.ok || !docs.length) return;
  const pa = DOCP.geometry.attributes.position.array, la = DOCL.geometry.attributes.position.array, ha = DOCP.geometry.attributes.hl.array, k = 1 - Math.exp(-dt * 2.6), kh = 1 - Math.exp(-dt * 4);
  for (const d of docs) {
    const q = target(d, tmp), age = now - d.born;
    if (age < 0) continue;
    if (d.nu && age < 1.2) { const u = ease(clamp(age / 1.2)); d.cur[0] = q[0] * u; d.cur[1] = q[1] * u; d.cur[2] = q[2] * u; }
    else { d.cur[0] += (q[0] - d.cur[0]) * k; d.cur[1] += (q[1] - d.cur[1]) * k; d.cur[2] += (q[2] - d.cur[2]) * k; }
    pa.set(d.cur, d.i * 3);
    d.hl += (d.hlT - d.hl) * kh; ha[d.i] = d.hl;
  }
  for (let i = 0; i < nLines; i++) { const [s, e] = lineEnds[i]; la.set(s.cur, i * 6); la.set(e.cur, i * 6 + 3); }
  DOCP.geometry.attributes.position.needsUpdate = true; DOCP.geometry.attributes.hl.needsUpdate = true; DOCL.geometry.attributes.position.needsUpdate = true;
}

/* ======================= la seconda rete: i modelli, in anello intorno ai dati ======================= */
const RM = 1.9, TILT = .36, models = [];
let spin = 0, modelsBorn = false;
function buildModels(at) {
  if (modelsBorn || !G.ok) return; modelsBorn = true;
  const per = M_N / FAMIGLIE.length, g = MP.geometry.attributes;
  for (let i = 0; i < M_N; i++) {
    const f = Math.floor(i / per), k = i - f * per;
    const th = (f + .1 + .8 * (k / per)) / FAMIGLIE.length * 6.283 + gauss() * .025;
    const m = {i, f, th, r: RM * (1 + gauss() * .04), y: gauss() * .1, cur: [0, 0, 0], mondo: true, a: 0, aT: .9, red: 0, redT: 0, hl: 0, hlT: 0, w: .6 + rnd() * rnd() * 2};
    models.push(m);
    g.size.array[i] = 8 + m.w * 3; g.b.array[i] = at + (th / 6.283) * 1.6 + rnd() * .2; g.nu.array[i] = .7; g.hl.array[i] = 0;
  }
  ['size', 'b', 'nu', 'hl'].forEach(n => g[n].needsUpdate = true);
  MP.geometry.setDrawRange(0, M_N);
  const la = ML.geometry.attributes; let n = 0;
  for (let i = 0; i < M_N; i++) {
    const m = models[i], nxt = [i + 1, i + 2].filter(j => j < M_N && models[j].f === m.f);
    if (rnd() < .12) nxt.push(Math.floor(rnd() * M_N));
    for (const j of nxt) { const b = Math.max(g.b.array[i], g.b.array[j]) + .3, ph = Math.random(); la.u.array.set([0, 1], n * 2); la.ph.array.set([ph, ph], n * 2); la.b.array.set([b, b], n * 2); MLE.push([i, j]); n++; }
  }
  ['u', 'ph', 'b'].forEach(k => la[k].needsUpdate = true);
  ML.geometry.setDrawRange(0, n * 2);
}
const MLE = [];
function posModel(m, out) {
  const th = m.th + spin, x = Math.cos(th) * m.r, y0 = Math.sin(th) * m.r * .92, z0 = m.y;
  out[0] = x; out[1] = y0 * Math.cos(TILT) - z0 * Math.sin(TILT); out[2] = y0 * Math.sin(TILT) + z0 * Math.cos(TILT); return out;
}
function colModel(m) {
  const c = FAMIGLIE[m.f].c, k = m.a * (1 - m.red * .55);
  return [(c[0] * (1 - m.red) + ROSSO[0] * m.red) * k, (c[1] * (1 - m.red) + ROSSO[1] * m.red) * k, (c[2] * (1 - m.red) + ROSSO[2] * m.red) * k];
}
function moveModels(dt) {
  if (!models.length) return;
  spin += dt * (REDUCED ? .004 : .012);
  const k = 1 - Math.exp(-dt * 3), g = MP.geometry.attributes, la = ML.geometry.attributes;
  for (const m of models) {
    m.a += (m.aT - m.a) * k; m.red += (m.redT - m.red) * k; m.hl += (m.hlT - m.hl) * k;
    posModel(m, m.cur); g.position.array.set(m.cur, m.i * 3); g.color.array.set(colModel(m), m.i * 3); g.hl.array[m.i] = m.hl;
  }
  for (let n = 0; n < MLE.length; n++) {
    const [i, j] = MLE[n], a = models[i], b = models[j], ca = colModel(a), cb = colModel(b), s = .16;
    la.position.array.set(a.cur, n * 6); la.position.array.set(b.cur, n * 6 + 3);
    la.color.array.set([ca[0] * s, ca[1] * s, ca[2] * s, cb[0] * s, cb[1] * s, cb[2] * s], n * 6);
  }
  ['position', 'color', 'hl'].forEach(n => g[n].needsUpdate = true); la.position.needsUpdate = true; la.color.needsUpdate = true;
}

/* ======================= i ponti fra le due reti, e il nodo che emerge ======================= */
let bridges = [];
function bridge(s, e, col, aT, at, w = 1) { if (bridges.length < B_CAP) bridges.push({s, e, col, a: 0, aT, b: at, ph: Math.random(), w}); }
function moveBridges(now, dt) {
  if (!G.ok) return;
  const k = 1 - Math.exp(-dt * 3), g = BR.geometry.attributes;
  bridges = bridges.filter(x => !(x.aT === 0 && x.a < .01));
  G.group.updateMatrixWorld();
  bridges.forEach((x, n) => {
    x.a += (x.aT - x.a) * k; const c = x.col, s = .55 * x.a * x.w;
    g.position.array.set(mondo(x.s), n * 6); g.position.array.set(mondo(x.e), n * 6 + 3);
    g.color.array.set([c[0] * s, c[1] * s, c[2] * s, c[0] * s, c[1] * s, c[2] * s], n * 6);
    g.u.array.set([0, 1], n * 2); g.ph.array.set([x.ph, x.ph], n * 2); g.b.array.set([x.b, x.b], n * 2);
  });
  ['position', 'color', 'u', 'ph', 'b'].forEach(n => g[n].needsUpdate = true);
  BR.geometry.setDrawRange(0, bridges.length * 2);
}
const V3 = G.ok ? new THREE.Vector3() : null;
function mondo(o) { if (o.mondo) return o.cur; V3.set(o.cur[0], o.cur[1], o.cur[2]).applyMatrix4(G.group.matrixWorld); return [V3.x, V3.y, V3.z]; }
const NODO = {cur: [0, 0, 0], on: false, born: 0};
function nodoNuovo(a, b, at) {
  const ca = centro(a), cb = centro(b), mid = [(ca[0] + cb[0]) / 2, (ca[1] + cb[1]) / 2, (ca[2] + cb[2]) / 2], l = Math.hypot(...mid) || 1, r = Math.max(l, R_WORLD * .95);
  NODO.cur = mid.map(v => v / l * r); NODO.on = true; NODO.born = at;
  const g = NP.geometry.attributes; g.position.array.set(NODO.cur, 0); g.size.array[0] = 26; g.b.array[0] = at; g.nu.array[0] = 1.6; g.hl.array[0] = 1; g.color.array.set(WARM, 0);
  Object.values(g).forEach(x => x.needsUpdate = true); NP.geometry.setDrawRange(0, 1);
}
function nodoVia() { NODO.on = false; if (G.ok) NP.geometry.setDrawRange(0, 0); }
function centro(a) { const ds = docs.filter(d => d.a === a); const c = [0, 0, 0]; ds.forEach(d => { c[0] += d.cur[0]; c[1] += d.cur[1]; c[2] += d.cur[2]; }); const n = ds.length || 1; return c.map(v => v / n); }
function campione(a, n, sd) { const s0 = seed; seed = sd; const ds = docs.filter(d => d.a === a && d.t > tMin + (tMax - tMin) * .35), out = []; for (let i = 0; i < n && ds.length; i++) out.push(ds.splice(Math.floor(rnd() * ds.length), 1)[0]); seed = s0; return out; }

/* ======================= la scala del tempo, sotto la rete ======================= */
const TLS = {lo: null, hi: null, bins: new Map(), flash: new Map(), clock: null};
function tlAdd(t, nu, now) {
  if (!(t > 0)) return;
  const key = Math.floor(t * 12);
  const b = TLS.bins.get(key) || {n: 0, nu: 0}; b.n++; if (nu) b.nu++; TLS.bins.set(key, b);
  if (nu) TLS.flash.set(key, now);
}
function tlDraw(now) {
  const w = TLR.w, h = TLR.h; tx.clearRect(0, 0, w, h);
  if (!(tMax >= tMin)) return;
  const lo0 = Math.floor(tMin * 12) / 12, hi0 = (Math.floor(tMax * 12) + 1) / 12;
  const span = Math.max(1, hi0 - lo0), lo1 = lo0 - (span < 1.5 ? (1.5 - span) / 2 : 0), hi1 = hi0 + (span < 1.5 ? (1.5 - span) / 2 : 0);
  if (TLS.lo === null) { TLS.lo = lo1; TLS.hi = hi1; }
  TLS.lo += (lo1 - TLS.lo) * .06; TLS.hi += (hi1 - TLS.hi) * .06;
  const Lo = TLS.lo, Hi = TLS.hi, X = t => (t - Lo) / (Hi - Lo) * w, base = h - 22, top = 26;
  const ax = tx.createLinearGradient(0, 0, w, 0); ax.addColorStop(0, 'rgba(157,183,213,0)'); ax.addColorStop(.08, 'rgba(157,183,213,.35)'); ax.addColorStop(.92, 'rgba(157,183,213,.35)'); ax.addColorStop(1, 'rgba(157,183,213,0)');
  tx.fillStyle = ax; tx.fillRect(0, base, w, 1);
  const yrs = Hi - Lo, step = [1, 2, 5, 10, 20, 50].find(s => w / (yrs / s) >= 64) || 100;
  tx.font = '400 8.5px Michroma, sans-serif'; tx.textAlign = 'center'; tx.textBaseline = 'top';
  for (let y = Math.ceil(Lo / step) * step; y <= Hi; y += step) {
    const x = X(y); if (x < 14 || x > w - 14) continue;
    tx.fillStyle = 'rgba(157,183,213,.35)'; tx.fillRect(x, base - 3, 1, 7);
    tx.fillStyle = 'rgba(170,180,215,.75)'; tx.fillText(String(y), x, base + 8);
  }
  let mx = 1; for (const b of TLS.bins.values()) mx = Math.max(mx, b.n);
  const bw = Math.max(1.2, w / ((Hi - Lo) * 12) * .72);
  for (const [k, b] of TLS.bins) {
    const x = X((k + .5) / 12), hh = Math.max(2, Math.sqrt(b.n / mx) * (base - top - 4)), f = TLS.flash.has(k) ? Math.exp(-(now - TLS.flash.get(k)) * 1.6) : 0;
    const g = tx.createLinearGradient(0, base - hh, 0, base), a = b.nu ? .55 + .45 * f : .22;
    g.addColorStop(0, `rgba(${f > .05 ? '255,241,204' : '196,214,236'},${a})`); g.addColorStop(1, `rgba(157,183,213,${a * .25})`);
    tx.fillStyle = g; tx.fillRect(x - bw / 2, base - hh, bw, hh);
    if (f > .02) { tx.fillStyle = `rgba(255,241,204,${f * .9})`; tx.shadowColor = 'rgba(255,241,204,.9)'; tx.shadowBlur = 12; tx.fillRect(x - bw / 2, base - hh - 1, bw, 2); tx.shadowBlur = 0; }
  }
  if (TLS.clock && clockU < 1 && T_WAVE === null) {
    const x = Math.min(w - 1, X(Math.min(Hi, TLS.clock))), g2 = tx.createLinearGradient(0, top - 6, 0, base);
    g2.addColorStop(0, 'rgba(255,241,204,0)'); g2.addColorStop(1, 'rgba(255,241,204,.85)');
    tx.fillStyle = g2; tx.shadowColor = 'rgba(255,241,204,.9)'; tx.shadowBlur = 14; tx.fillRect(x - .75, top - 6, 1.5, base - top + 6);
    tx.beginPath(); tx.arc(x, base, 2.6, 0, 6.283); tx.fillStyle = '#fff6dc'; tx.fill(); tx.shadowBlur = 0;
  }
  tx.textBaseline = 'alphabetic';
  tx.font = '500 8.5px Inter, sans-serif'; tx.fillStyle = 'rgba(143,151,184,.9)'; tx.textAlign = 'right';
  tx.fillText(L('IL TEMPO DEI DATI · DATI DI ESEMPIO', 'THE TIME OF THE DATA · SAMPLE DATA'), w, 13);
}

/* ======================= suono: solo mentre la rete cresce ======================= */
let AC = null, master, lp, fx, soundOn = true, lastPing = 0, audioDone = false;
const snd = $('snd');
function audioInit() {
  if (AC || audioDone) return;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = 0; master.connect(AC.destination);
    lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = .7; lp.connect(master);
    [55, 82.41, 110, 164.8].forEach((f, i) => {
      const o = AC.createOscillator(); o.type = i === 3 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = (i - 1.5) * 5;
      const g = AC.createGain(); g.gain.value = i === 3 ? .05 : .2; o.connect(g).connect(lp); o.start();
    });
    fx = AC.createGain(); fx.gain.value = .9;
    const dl = AC.createDelay(1); dl.delayTime.value = .37; const fb = AC.createGain(); fb.gain.value = .42; const wet = AC.createGain(); wet.gain.value = .45;
    fx.connect(master); fx.connect(dl); dl.connect(fb).connect(dl); dl.connect(wet).connect(master);
    master.gain.linearRampToValueAtTime(.55, AC.currentTime + 3);
    soundOn = true; segnaSuono();
  } catch (e) { AC = null; }
}
const SCALE = [440, 493.9, 554.4, 659.3, 740, 880, 987.8, 1108.7, 1318.5];
function ping(u) {
  if (!AC || !soundOn || audioDone) return; const t = AC.currentTime; if (t - lastPing < .085) return; lastPing = t;
  const f = SCALE[Math.min(SCALE.length - 1, Math.floor(clamp(u) * SCALE.length))] * (rnd() < .22 ? .5 : 1);
  const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + 1.4);
  o.connect(g).connect(fx); o.start(t); o.stop(t + 1.5);
}
function swell() {
  if (!AC || !soundOn || audioDone) return; const t = AC.currentTime;
  lp.frequency.cancelScheduledValues(t); lp.frequency.setTargetAtTime(2600, t, 1.4);
  [220, 277.2, 329.6, 493.9, 659.3, 880].forEach((f, i) => {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = i < 3 ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = (rnd() - .5) * 8;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(i < 3 ? .05 : .018, t + 2.6 + i * .2); g.gain.setTargetAtTime(0, t + 5.5, 1.6);
    o.connect(g).connect(fx); o.start(t); o.stop(t + 14);
  });
}
function whoosh() {
  if (!AC || !soundOn || audioDone) return; const t = AC.currentTime, len = 3.2;
  const buf = AC.createBuffer(1, AC.sampleRate * len, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
  const src = AC.createBufferSource(); src.buffer = buf;
  const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.4;
  bp.frequency.setValueAtTime(180, t); bp.frequency.exponentialRampToValueAtTime(2400, t + 2.6);
  const g = AC.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .9); g.gain.linearRampToValueAtTime(0, t + len);
  src.connect(bp).connect(g).connect(master); src.start(t);
}
function audioOff() {
  audioDone = true; snd.hidden = true;
  if (!AC) return; const t = AC.currentTime;
  master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + 2.4);
  setTimeout(() => { try { AC.suspend(); } catch (e) {} }, 2600);
}
function segnaSuono() { snd.textContent = AC && soundOn ? L('Suono sì', 'Sound on') : L('Suono no', 'Sound off'); snd.setAttribute('aria-pressed', String(!!(AC && soundOn))); }
snd.addEventListener('click', () => {
  if (!AC) { audioInit(); return; }
  soundOn = !soundOn; segnaSuono();
  if (!audioDone) master.gain.setTargetAtTime(soundOn ? .55 : 0, AC.currentTime, .4);
});

/* ======================= pannello ======================= */
const VIEWS = ['vSoglia', 'vBuild', 'vHello'];
function show(id) { VIEWS.forEach(v => { const el = $(v); if (v === id) { el.removeAttribute('data-off'); el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); } else el.setAttribute('data-off', ''); }); }
function logLine(name) {
  const r = document.createElement('div'); r.innerHTML = `<i></i>${esc(name)}`; $('log').appendChild(r); while ($('log').children.length > 7) $('log').firstChild.remove();
}
const sayEl = $('say'); let sayKey = '', sayTxt = null;
function say(k, it, en) { if (sayKey === k) return; sayKey = k; sayTxt = [it, en]; sayEl.style.opacity = 0; setTimeout(() => { sayEl.textContent = L(it, en); sayEl.style.opacity = 1; }, 400); }
function letters(txt, cls, off) {
  const w = document.createElement('span'); w.className = cls; w.setAttribute('aria-hidden', 'true');
  [...txt].forEach((ch, i) => { const s = document.createElement('span'); s.textContent = ch === ' ' ? ' ' : ch; s.style.setProperty('--i', off + i); w.appendChild(s); });
  return w;
}

/* ======================= regia ======================= */
let mode = 'soglia';
let clockU = 0, shownU = 0, qLo = Infinity, qHi = -Infinity, queue = [], released = 0, expected = 0, readStart = null, nameQueue = [];
let T_WAVE = null, T_HELLO = null, flags = {}, rotY = .5, rotX = -.18, dragX = 0, camD = 4, tPrev = T(), visibile = true, stato = 'vivo', prossima = 0;
const DUR = 13;
function enqueue(p) {
  const t = p.t; qLo = Math.min(qLo, t); qHi = Math.max(qHi, t); let lo = 0, hi = queue.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (queue[m].t <= t) lo = m + 1; else hi = m; }
  queue.splice(lo, 0, p);
}
function semina() {
  const n = innerWidth < 700 ? 560 : 820, y0 = 2014, y1 = 2026.9, tot = PESI.reduce((a, b) => a + b, 0);
  for (let k = 0; k < n; k++) {
    let t = y0 + (y1 - y0) * Math.pow(rnd(), .6), x = rnd() * tot, a = 0;
    while (x > PESI[a] && a < PESI.length - 1) { x -= PESI[a]; a++; }
    if (t < FONTI_DATI[a][2]) t = FONTI_DATI[a][2] + (y1 - FONTI_DATI[a][2]) * rnd();
    enqueue({a, t});
  }
  expected = queue.length;
  const r = RIGHE.slice(); for (let i = 0; i < 40; i++) nameQueue.push(r[i % r.length]);
}
function avvia(conSuono) {
  if (mode !== 'soglia') return;
  if (conSuono) audioInit(); else { snd.hidden = false; segnaSuono(); }
  mode = 'build'; semina(); readStart = T(); $('tl').classList.add('on'); show('vBuild'); $('salta').hidden = false;
  say('a', 'I tuoi dati entrano, dal più vecchio', 'Your data comes in, oldest first');
}
function salta() {   // chi ha fretta: tutti i dati entrano subito e la rete si accende
  if (mode === 'soglia') avvia(false);
  if (mode !== 'build') return;
  const now = T();
  while (queue.length) { const p = queue.shift(); addDoc(p.a, p.t, 1, now + rnd() * .8); tlAdd(p.t, 1, now); released++; }
  clockU = 1; shownU = 1;
}
function frame() {
  requestAnimationFrame(frame);
  const now = T(), dt = Math.min(.05, now - tPrev); tPrev = now; U.uTime.value = now;
  if (queue.length && readStart !== null) {
    clockU = smooth(0, 1, (now - readStart) / DUR);
    shownU += (clockU - shownU) * (1 - Math.exp(-dt * 2.5));
    const clock = qLo + (qHi - qLo) * (clockU >= 1 ? 1 : shownU) + 1e-6;
    let n = 0;
    while (queue.length && n < 9 && (queue[0].t <= clock || clockU >= 1)) {
      n++; const p = queue.shift(), d = addDoc(p.a, p.t, 1, now); released++; TLS.clock = clock;
      tlAdd(p.t, 1, now);
      if (d) ping(tMax > tMin ? (p.t - tMin) / (tMax - tMin) : .5);
      if (nameQueue.length && (rnd() < .3 || queue.length < 3)) { const r = nameQueue.shift(); logLine(L(r[0], r[1])); }
      if (AC && !audioDone) lp.frequency.setTargetAtTime(260 + 1100 * clamp(released / Math.max(1, expected)), AC.currentTime, .5);
    }
    if (clockU > .45) say('c', 'Ogni dato diventa un punto di luce', 'Every piece of data becomes a point of light');
    if (clockU > .8) say('d', 'Ogni legame diventa un filamento', 'Every link becomes a filament');
  }
  if (mode === 'build' && !queue.length && T_WAVE === null) { T_WAVE = now + .6; T_HELLO = T_WAVE + 4.4; U.uWave.value = T_WAVE; $('salta').hidden = true; }
  if (mode === 'build' && T_WAVE !== null) {
    if (!flags.wave && now >= T_WAVE) { flags.wave = 1; whoosh(); say('e', 'Si accende', 'It lights up'); }
    if (!flags.swell && now >= T_WAVE + 1.1) { flags.swell = 1; swell(); buildModels(now + .3); say('g', 'Intorno nasce la seconda rete: i modelli', 'Around it, the second network is born: the models'); }
    if (!flags.hello && now >= T_HELLO) { flags.hello = 1; mode = 'vivo'; hello(); applica(stato, true); }
    if (!flags.mute && now >= T_HELLO + 4) { flags.mute = 1; audioOff(); }
  }
  if (mode === 'vivo' && stato === 'vivo' && now > prossima) domandaViva(now);

  if (G.ok && visibile) {
    moveDocs(now, dt); moveModels(dt); moveBridges(now, dt);
    if (NODO.on) NP.geometry.attributes.position.array.set(NODO.cur, 0), NP.geometry.attributes.position.needsUpdate = true;
    rotY += (mode === 'soglia' ? .0004 : .0009) * (REDUCED ? .5 : 1);
    dragX *= .97;
    G.group.rotation.set(rotX + dragX, rotY, 0);
    let ext = .35; for (const d of docs) if (now >= d.born) ext = Math.max(ext, Math.hypot(...d.cur));
    let ma = 0; for (const m of models) ma = Math.max(ma, m.a);
    if (modelsBorn) ext = Math.max(ext, ext + (RM * 1.06 - ext) * smooth(0, 1, (now - (T_WAVE || now) - 1.2) / 2.2) * Math.max(.6, ma));
    U.uR.value = Math.max(.3, ext);
    const want = ext * .96 * (H / 2) / (RMAX * Math.tan(24 * Math.PI / 180));
    camD += (want - camD) * (1 - Math.exp(-dt * 1.4));
    G.camera.position.set(0, 0, camD); G.camera.lookAt(0, 0, 0);
    G.COMP.uniforms.time.value = now;
    draw();
  }
  if (visibile && $('tl').classList.contains('on')) tlDraw(now);
}

/* ---------- il saluto: i numeri arrivano solo adesso, e sono quelli firmati ---------- */
function hello() {
  const h = $('h1'); h.innerHTML = '';
  h.setAttribute('aria-label', L('La tua rete privata: ENNOUS', 'Your private network: ENNOUS'));
  h.appendChild(letters(L('LA TUA RETE PRIVATA', 'YOUR PRIVATE NETWORK'), 'w1', 0));
  h.appendChild(letters('ENNOUS', 'w2', 18));
  riempiChips();
  show('vHello');
  document.dispatchEvent(new CustomEvent('ennous:saluto'));
}
function riempiChips() {
  $('fonti').innerHTML = FONTI_DATI.map((s, i) => `<button type="button" data-a="${i}">${esc(L(s[0], s[1]))}</button>`).join('');
  $('famiglie').innerHTML = FAMIGLIE.map((f, i) => `<button type="button" data-f="${i}" style="--c:rgb(${f.c.map(v => Math.round(v * 255)).join(',')})">${esc(L(f.it, f.en))}</button>`).join('');
}
function luce(a, f) {   // al passaggio su una fonte o su una famiglia, la sua parte di rete si accende
  if (stato !== 'vivo') return;
  docs.forEach(d => d.hlT = a !== null && d.a === a ? 1 : 0);
  models.forEach(m => { m.hlT = f !== null && m.f === f ? 1 : 0; m.aT = f === null || m.f === f ? .9 : .3; });
  if (a !== null || f !== null) prossima = T() + 4;
}
['fonti', 'famiglie'].forEach(id => {
  const el = $(id);
  const on = e => { const b = e.target.closest('button'); if (!b) return; luce(b.dataset.a !== undefined ? +b.dataset.a : null, b.dataset.f !== undefined ? +b.dataset.f : null); };
  el.addEventListener('pointerover', on); el.addEventListener('focusin', on);
  el.addEventListener('pointerleave', () => luce(null, null)); el.addEventListener('focusout', () => luce(null, null));
});

/* ---------- l'interazione fra le due reti ---------- */
function spegniPonti() { bridges.forEach(x => x.aT = 0); }
function domandaViva(now) {   // nell'apertura: ogni pochi secondi arriva una domanda su una fonte e tre modelli ci lavorano
  prossima = now + 3.6;
  spegniPonti();
  docs.forEach(d => d.hlT = 0); models.forEach(m => { m.hlT = 0; m.aT = .85; m.redT = 0; });
  const a = Math.floor(Math.random() * FONTI_DATI.length), ds = campione(a, 5, 1 + Math.floor(Math.random() * 9999));
  ds.forEach(d => d.hlT = .8);
  for (let k = 0; k < 3; k++) { const m = models[Math.floor(Math.random() * models.length)]; if (!m) continue; m.hlT = 1; ds.forEach(d => bridge(m, d, FAMIGLIE[m.f].c, .9, now + k * .25)); }
  setTimeout(() => { if (stato === 'vivo') { spegniPonti(); docs.forEach(d => d.hlT = 0); models.forEach(m => m.hlT = 0); } }, 2600);
}
const QA = 7, QB = 3, QR = 4;   // la domanda d'esempio (energia), una simile (serie storiche), una fonte lontana (immagini)
function candidati() { const per = M_N / FAMIGLIE.length; return [0, 1, 3, 5, 7, 2].map((f, k) => models[Math.floor(f * per + per * (.3 + .12 * k))]).filter(Boolean); }
const VINCITORI = [0, 3];
function applica(nome, forza) {
  if (!forza && nome === stato) return;
  stato = nome;
  if (!G.ok || mode !== 'vivo') return;
  const now = T();
  spegniPonti(); nodoVia();
  docs.forEach(d => d.hlT = 0);
  models.forEach(m => { m.hlT = 0; m.redT = 0; m.aT = .9; });
  DOCP.material.uniforms.uFade.value = 1; DOCL.material.uniforms.uA.value = 1;
  const C = candidati(), dA = campione(QA, 6, 11), dB = campione(QB, 6, 23), dR = campione(QR, 4, 37);
  if (nome === 'vivo') { prossima = now + .8; return; }
  if (nome === 'dati') { models.forEach(m => m.aT = .1); return; }
  if (nome === 'modelli') { DOCP.material.uniforms.uFade.value = .55; DOCL.material.uniforms.uA.value = .5; models.forEach(m => m.aT = 1); return; }
  if (nome === 'catena') {
    // dati diversi, modelli diversi in serie: immagini, sensori ed energia entrano ognuno nel suo modello, poi fusione, previsione, incertezza
    DOCP.material.uniforms.uFade.value = .7; DOCL.material.uniforms.uA.value = .6;
    const per = M_N / FAMIGLIE.length, M = (f, j) => models[Math.floor(f * per + per * j)];
    const lettura = [[4, M(4, .45)], [0, M(3, .55)], [7, M(7, .5)]], fusione = M(6, .5), previsione = M(0, .6), incertezza = M(1, .45);
    models.forEach(m => m.aT = .14);
    lettura.forEach(([a, m], k) => {
      m.aT = 1; m.hlT = 1;
      campione(a, 5, 50 + k * 7).forEach(d => { d.hlT = 1; bridge(d, m, FAMIGLIE[m.f].c, .9, now + .15 + k * .25); });
      bridge(m, fusione, WARM, 1, now + 1.3 + k * .15, 1.3);
    });
    [fusione, previsione, incertezza].forEach(m => { m.aT = 1; m.hlT = 1; });
    bridge(fusione, previsione, WARM, 1, now + 2.4, 1.5); bridge(previsione, incertezza, WARM, 1, now + 3.3, 1.5);
    return;
  }
  dA.forEach(d => d.hlT = 1);
  models.forEach(m => m.aT = .28);
  if (nome === 'domanda') { C.forEach((m, k) => { m.aT = 1; m.hlT = .8; dA.forEach(d => bridge(m, d, FAMIGLIE[m.f].c, .75, now + .2 + k * .18)); }); return; }
  if (nome === 'prova') {
    C.forEach((m, k) => {
      const vince = VINCITORI.includes(k); m.aT = vince ? 1 : .5; m.hlT = vince ? 1 : 0; m.redT = vince ? 0 : 1;
      dA.forEach(d => bridge(m, d, vince ? FAMIGLIE[m.f].c : ROSSO, vince ? 1 : .3, now - 1));
    });
    return;
  }
  if (nome === 'memoria') {
    dB.forEach(d => d.hlT = .8);
    VINCITORI.map(k => C[k]).forEach((m, k) => { m.aT = 1; m.hlT = 1; dA.forEach(d => bridge(m, d, WARM, 1, now - 1, 1.4)); dB.forEach(d => bridge(m, d, WARM, .85, now + .9 + k * .2, 1.2)); });
    return;
  }
  if (nome === 'emerge') {
    dR.forEach(d => d.hlT = 1);
    models.forEach(m => m.aT = .45);
    nodoNuovo(QA, QR, now + .3);
    dA.slice(0, 4).forEach(d => bridge(NODO, d, WARM, 1, now + .9, 1.3)); dR.forEach(d => bridge(NODO, d, WARM, 1, now + 1.1, 1.3));
  }
}

/* ---------- comandi ---------- */
$('accendi').addEventListener('click', () => avvia(true));
$('salta').addEventListener('click', salta);
let drag = null;
eroe.addEventListener('pointerdown', e => { if (e.target.closest('#panel, a, button, header')) return; drag = {x: e.clientX, y: e.clientY}; });
addEventListener('pointermove', e => { if (!drag) return; rotY += (e.clientX - drag.x) * .005; dragX = clamp(dragX + (e.clientY - drag.y) * .003, -.6, .6); drag = {x: e.clientX, y: e.clientY}; });
addEventListener('pointerup', () => drag = null);

window.Rete = {
  imposta(nome) { if (nome !== 'vivo' && mode !== 'vivo') { salta(); stato = nome; return; } applica(nome); },
  visibile(v) { visibile = v; },
  lingua() { if (sayTxt) sayEl.textContent = L(sayTxt[0], sayTxt[1]); if (mode === 'vivo') { const h = $('h1'); h.setAttribute('aria-label', L('La tua rete privata: ENNOUS', 'Your private network: ENNOUS')); h.querySelector('.w1').textContent = L('LA TUA RETE PRIVATA', 'YOUR PRIVATE NETWORK'); riempiChips(); } if (AC || !snd.hidden) segnaSuono(); },
  attiva: G.ok
};

/* ---------- avvio: la soglia, poi la rete parte da sola se nessuno tocca ---------- */
lastW = innerWidth; layout(); requestAnimationFrame(frame);
show('vSoglia');
setTimeout(() => avvia(false), 3200);
})();
