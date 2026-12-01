'use strict';
// Il campo del catalogo: tutti i modelli in penombra, la regia accende la catena per l'obiettivo scelto,
// le particelle portano i dati verso la decisione. Illustrazione: posizioni e collegamenti di esempio.
// L'animazione spiega il concetto, quindi resta attiva anche con «riduci movimento», ma lenta.
(() => {
  const tela = document.querySelector('#campo-tela');
  if (!tela) return;
  const ctx = tela.getContext('2d');
  const tip = document.querySelector('#campo-tip');
  const stato = document.querySelector('#campo-stato');
  const flusso = document.querySelector('#flusso');

  // generatore ripetibile: lo stesso obiettivo accende sempre gli stessi punti
  const caso = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const FAMIGLIE = ['--bio', '--geo', '--meta', '--viola', '--rosso'];

  // catalogo: griglia con scarto, colonne da sinistra (lettura) a destra (previsione)
  const COL = 13, RIG = 6, U0 = .15, U1 = .80, V0 = .10, V1 = .90;
  const r0 = caso(7);
  const catalogo = [];
  for (let c = 0; c < COL; c++) for (let r = 0; r < RIG; r++) {
    const u = U0 + (U1 - U0) * (c + .5 + (r0() - .5) * .7) / COL;
    const v = V0 + (V1 - V0) * (r + .5 + (r0() - .5) * .7) / RIG;
    catalogo.push({ u, v, fam: FAMIGLIE[Math.floor(r0() * FAMIGLIE.length)], luce: 0, fase: r0() * 6.28, vicini: [] });
  }
  // trama di fondo: ogni punto ai due più vicini
  const coppie = new Set();
  catalogo.forEach((a, i) => {
    catalogo.map((b, j) => [j, (a.u - b.u) ** 2 + ((a.v - b.v) * .45) ** 2]).filter(([j]) => j !== i)
      .sort((x, y) => x[1] - y[1]).slice(0, 2).forEach(([j]) => coppie.add(i < j ? i + '-' + j : j + '-' + i));
  });
  coppie.forEach(c => { const [i, j] = c.split('-').map(Number); catalogo[i].vicini.push(j); });
  const dati = [.2, .4, .6, .8].map(v => ({ u: .045, v, luce: 1 }));
  const decisione = { u: .93, v: .5, luce: 1 };

  // per ogni obiettivo: quattro modelli di lettura a sinistra, poi indici, insieme, previsione verso destra
  const FASCE = [[0, 4], [0, 4], [0, 4], [0, 4], [5, 7], [8, 10], [11, 12]];
  function scegli(ob) {
    const r = caso(101 + ob * 977), presi = new Set(), out = [];
    FASCE.forEach(([c0, c1], j) => {
      const fascia = j < 4 ? [Math.floor(j * RIG / 4), Math.floor(j * RIG / 4) + 1] : [1, RIG - 2];
      let i, prova = 0;
      do {
        const c = c0 + Math.floor(r() * (c1 - c0 + 1));
        const rr = fascia[0] + Math.floor(r() * (fascia[1] - fascia[0] + 1));
        i = c * RIG + rr; prova++;
      } while ((presi.has(i) || out.some(o => Math.hypot(catalogo[o].u - catalogo[i].u, (catalogo[o].v - catalogo[i].v) * .45) < .07)) && prova < 80);
      presi.add(i); out.push(i);
    });
    return out;
  }

  let conf = null, scelti = [], particelle = [], sopra = null, evid = null, W = 0, H = 0, dpr = 1, visibile = true, ultimo = 0, spawn = 0;

  // la catena come percorsi: dato k -> lettura k -> indici -> insieme -> previsione -> decisione
  function percorso(k) {
    const n = i => catalogo[i];
    return [dati[k], n(scelti[k]), n(scelti[4]), n(scelti[5]), n(scelti[6]), decisione];
  }
  function chiaveDi(p) {
    if (p.tipo === 'dato') return `1-${p.k + 2}`;
    if (p.tipo === 'decisione') return '6-2 / span 4';
    if (p.tipo === 'scelto') return p.j < 4 ? `2-${p.j + 2}` : `${p.j - 1}-2 / span 4`;
    return null;
  }

  function misura() {
    const w = tela.clientWidth;
    if (!w) return;
    dpr = Math.min(devicePixelRatio || 1, 2.5);
    W = w; H = w < 640 ? 320 : Math.min(460, Math.max(360, w * .36));
    tela.style.height = H + 'px';
    tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
  }
  const X = p => 18 + p.u * (W - 36), Y = p => 22 + p.v * (H - 44);

  function imposta(c) {
    const cambiato = !conf || conf.obiettivo !== c.obiettivo;
    conf = c;
    sopra = null; evid = null; tip.hidden = true;
    if (cambiato) {
      scelti = scegli(c.obiettivo);
      particelle.forEach(p => { p.via = true; });
    }
    if (stato) stato.innerHTML = (c.inglese ? 'objective · ' : 'obiettivo · ') + `<b>${c.nome}</b>`;
    if (!W) misura();
  }

  function punti() {
    // tutto ciò che si può indicare col mouse, con il suo significato
    const l = [];
    dati.forEach((p, k) => l.push({ p, tipo: 'dato', k }));
    catalogo.forEach((p, i) => { const j = scelti.indexOf(i); l.push(j >= 0 ? { p, tipo: 'scelto', j } : { p, tipo: 'fermo' }); });
    l.push({ p: decisione, tipo: 'decisione' });
    return l;
  }
  function descrivi(x) {
    const en = conf.inglese;
    if (x.tipo === 'dato') return `<b>${conf.dati[x.k]}</b><span>${en ? 'data entering the network' : 'dato che entra nella rete'}</span>`;
    if (x.tipo === 'decisione') return `<b>${conf.decisione}</b><span>${en ? 'decision, with declared uncertainty' : 'decisione, con incertezza dichiarata'}</span>`;
    if (x.tipo === 'scelto') return `<b>${conf.modelli[x.j]}</b><span>${en ? `lit by the direction layer for «${conf.nome}»` : `acceso dalla regia per «${conf.nome}»`}</span>`;
    return `<b>${en ? 'Catalogue model' : 'Modello del catalogo'}</b><span>${en ? 'idle · not needed for this objective' : 'fermo · non serve a questo obiettivo'}</span>`;
  }

  // mouse: al passaggio; tocco: al tocco, e l'indicazione resta finché non si tocca altrove
  tela.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') indica(e); });
  tela.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') indica(e); });
  function indica(e) {
    if (!conf) return;
    const r = tela.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    let best = null, d0 = 16 ** 2;
    for (const x of punti()) { const d = (X(x.p) - mx) ** 2 + (Y(x.p) - my) ** 2; if (d < d0) { d0 = d; best = x; } }
    sopra = best;
    flusso?.querySelectorAll('.nodo.evid').forEach(n => n.classList.remove('evid'));
    if (!best) { tip.hidden = true; tela.style.cursor = ''; return; }
    tela.style.cursor = 'pointer';
    const k = chiaveDi(best);
    if (k) flusso?.querySelector(`[data-k="${k}"]`)?.classList.add('evid');
    tip.innerHTML = descrivi(best); tip.hidden = false;
    const tx = Math.min(Math.max(X(best.p) - tip.offsetWidth / 2, 4), W - tip.offsetWidth - 4);
    const ty = Y(best.p) - tip.offsetHeight - 14;
    tip.style.transform = `translate(${tx}px, ${tela.offsetTop + (ty < 4 ? Y(best.p) + 16 : ty)}px)`;
  }
  document.addEventListener('pointerdown', e => { if (e.target !== tela && e.pointerType === 'touch') { sopra = null; tip.hidden = true; } });
  tela.addEventListener('pointerleave', e => {
    if (e.pointerType === 'touch') return;
    sopra = null; tip.hidden = true;
    flusso?.querySelectorAll('.nodo.evid').forEach(n => n.classList.remove('evid'));
  });

  function evidenzia(k) {
    if (!k) { evid = null; return; }
    evid = punti().find(x => chiaveDi(x) === k)?.p || null;
  }

  // colore con trasparenza: accetta #rgb, #rrggbb e rgb()/rgba() come escono dalle variabili del sito
  const cache = new Map();
  function alfa(c, a) {
    let rgb = cache.get(c);
    if (!rgb) {
      if (c[0] === '#') { const h = c.length === 4 ? c.slice(1).split('').map(x => x + x).join('') : c.slice(1, 7); rgb = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).concat(1); }
      else { const m = (c.match(/[\d.]+/g) || [128, 128, 128]).map(Number); rgb = [m[0], m[1], m[2], m[3] ?? 1]; }
      cache.set(c, rgb);
    }
    return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(rgb[3] * a).toFixed(3)})`;
  }

  function disegna(t) {
    requestAnimationFrame(disegna);
    if (!visibile || !conf || !W) return;
    const dt = Math.min(.05, (t - (ultimo || t)) / 1000); ultimo = t;
    const s = getComputedStyle(document.documentElement);
    const v = k => s.getPropertyValue(k).trim();
    const chiaro = document.documentElement.dataset.veste === 'chiaro';
    const linea = v('--linea2'), testo3 = v('--testo3'), meta = v('--meta');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const piccolo = W < 640;

    // etichette delle zone
    ctx.font = `500 ${piccolo ? 9 : 10}px Inter, sans-serif`;
    ctx.fillStyle = testo3; ctx.textAlign = 'center';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
    const en = conf.inglese;
    ctx.fillText(en ? 'DATA' : 'DATI', X(dati[0]), 14);
    ctx.fillText(en ? 'CATALOGUE · SCHEMATIC' : 'SCHEMA DEL CATALOGO', X({ u: (U0 + U1) / 2 }), 14);
    ctx.fillText(en ? 'DECISION' : 'DECISIONE', X(decisione), 14);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

    // luce dei punti verso il bersaglio: chi è scelto si accende, gli altri si spengono piano
    catalogo.forEach((p, i) => { const b = scelti.includes(i) ? 1 : 0; p.luce += (b - p.luce) * Math.min(1, dt * 2.2); });

    // trama di fondo
    ctx.lineWidth = 1; ctx.strokeStyle = alfa(linea, chiaro ? .55 : .45);
    ctx.beginPath();
    catalogo.forEach(a => a.vicini.forEach(j => { const b = catalogo[j]; ctx.moveTo(X(a), Y(a)); ctx.lineTo(X(b), Y(b)); }));
    dati.forEach(d => catalogo.filter((_, i) => i % 9 === Math.round(d.v * 10) % 9 && catalogo[i].u < .3).forEach(b => { ctx.moveTo(X(d), Y(d)); ctx.lineTo(X(b), Y(b)); }));
    ctx.stroke();

    // la catena accesa
    const percorsi = [0, 1, 2, 3].map(percorso);
    ctx.lineWidth = 1.3;
    const fatti = new Set();
    percorsi.forEach((pp, k) => {
      for (let i = 0; i < pp.length - 1; i++) {
        const a = pp[i], b = pp[i + 1], id = X(a) + ',' + Y(a) + '>' + X(b);
        if (fatti.has(id)) continue; fatti.add(id);
        const l = Math.min(a.luce, b.luce);
        ctx.strokeStyle = alfa(meta, .55 * l);
        ctx.beginPath(); ctx.moveTo(X(a), Y(a)); ctx.lineTo(X(b), Y(b)); ctx.stroke();
      }
    });

    // particelle: nascono dai dati, seguono la catena, si spengono se l'obiettivo cambia
    spawn += dt;
    if (spawn > .32 && scelti.length) { spawn = 0; const k = Math.floor(Math.random() * 4); particelle.push({ k, pp: percorsi[k], s: 0, a: 0, vel: .11 + Math.random() * .05 }); }
    particelle = particelle.filter(p => p.s < p.pp.length - 1 && !(p.via && p.a <= 0));
    for (const p of particelle) {
      p.s += p.vel * dt * 2.4;
      p.a = p.via ? p.a - dt * 2.5 : Math.min(1, p.a + dt * 3);
      const i = Math.floor(p.s), f = p.s - i, a = p.pp[i], b = p.pp[i + 1];
      if (!b) continue;
      const x = X(a) + (X(b) - X(a)) * f, y = Y(a) + (Y(b) - Y(a)) * f;
      const c = i === 0 ? '#9db7d5' : i < 5 ? conf.colori[i === 1 ? p.k : i + 2] : meta;
      ctx.globalAlpha = Math.max(0, p.a);
      ctx.fillStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(x, y, piccolo ? 1.8 : 2.2, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;

    // punti del catalogo
    const tt = t / 1000;
    catalogo.forEach((p, i) => {
      const x = X(p), y = Y(p), j = scelti.indexOf(i);
      const base = v(p.fam) || '#888';
      ctx.fillStyle = alfa(base, chiaro ? .45 : .35);
      ctx.beginPath(); ctx.arc(x, y, piccolo ? 2 : 2.6, 0, 6.283); ctx.fill();
      if (p.luce > .02) {
        const c = j >= 0 ? conf.colori[j] : base, puls = 1 + .08 * Math.sin(tt * 1.6 + p.fase), r = (piccolo ? 6 : 8) * puls * p.luce;
        const forte = sopra?.p === p || evid === p;
        ctx.globalAlpha = p.luce;
        ctx.fillStyle = alfa(c, .16); ctx.beginPath(); ctx.arc(x, y, r * (forte ? 2.6 : 2), 0, 6.283); ctx.fill();
        ctx.strokeStyle = c; ctx.lineWidth = forte ? 2 : 1.4; ctx.shadowColor = c; ctx.shadowBlur = forte ? 18 : 10;
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.stroke();
        ctx.shadowBlur = 0; ctx.fillStyle = c;
        ctx.beginPath(); ctx.arc(x, y, r * .32, 0, 6.283); ctx.fill();
        ctx.globalAlpha = 1;
      }
    });

    // dati in ingresso
    dati.forEach(p => {
      const forte = sopra?.p === p || evid === p;
      ctx.fillStyle = '#9db7d5'; ctx.shadowColor = '#9db7d5'; ctx.shadowBlur = forte ? 14 : 6;
      ctx.beginPath(); ctx.arc(X(p), Y(p), forte ? 5 : 3.6, 0, 6.283); ctx.fill();
    });
    ctx.shadowBlur = 0;

    // decisione: esagono nel colore della regia
    const forte = sopra?.p === decisione || evid === decisione;
    const dx = X(decisione), dy = Y(decisione), R = (piccolo ? 10 : 13) * (forte ? 1.15 : 1) * (1 + .05 * Math.sin(tt * 2));
    ctx.fillStyle = alfa(meta, .15); ctx.beginPath(); ctx.arc(dx, dy, R * 2.2, 0, 6.283); ctx.fill();
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; ctx[i ? 'lineTo' : 'moveTo'](dx + R * Math.cos(a), dy + R * Math.sin(a)); }
    ctx.closePath(); ctx.fillStyle = meta; ctx.shadowColor = meta; ctx.shadowBlur = 16; ctx.fill(); ctx.shadowBlur = 0;
  }

  addEventListener('resize', () => { misura(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visibile = e[0].isIntersecting; }).observe(tela);
  misura();
  requestAnimationFrame(disegna);
  window.Campo = { imposta, evidenzia };
})();
