/* =========================================================
   KUNAL · Birthday Surprise — engine
   Sky · Fireworks · Confetti · Music · Scenes
   (Customize text/photos/music in config.js)
   ========================================================= */
(() => {
  'use strict';

  const C = window.BIRTHDAY_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[(Math.random() * arr.length) | 0];
  const isMobile = matchMedia('(max-width: 768px)').matches || 'ontouchstart' in window;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const getPath = (obj, path) => path.split('.').reduce((o, k) => (o ? o[k] : undefined), obj);

  /* =====================================================
     1. POPULATE CONTENT FROM CONFIG
     ===================================================== */
  function populate() {
    const name = C.friendName || 'Kunal';
    document.title = `A Surprise for ${name} ❤️`;
    $$('[data-cfg]').forEach(el => {
      const v = getPath(C, el.dataset.cfg);
      if (v != null) el.textContent = v;
    });
    $('#fromName').textContent = C.fromName || 'your friend';
    $('#sealLetter').textContent = name.charAt(0).toUpperCase();

    const cel = C.celebration || {};
    splitLetters($('#hbLine1'), cel.line1 || 'HAPPY', 0.35);
    splitLetters($('#hbLine2'), cel.line2 || 'BIRTHDAY', 0.85);
    splitLetters($('#hbName'), cel.name || (name.toUpperCase() + '!'), 1.6);

    // friendship intro
    const fi = $('#friendIntro');
    ((C.friendship && C.friendship.intro) || []).forEach((t, i) => {
      const p = document.createElement('p');
      p.className = 'reveal';
      p.style.setProperty('--d', (i * 0.12) + 's');
      p.textContent = t;
      fi.appendChild(p);
    });

    // memories
    const mems = C.memories || [];
    const wrap = $('#memories');
    const tilts = ['-1.6deg', '1.4deg', '-1deg', '1.8deg', '-1.3deg'];
    mems.forEach((m, i) => {
      if (i > 0) {
        const t = document.createElement('div');
        t.className = 'thread';
        t.innerHTML = '<span>✦</span>';
        wrap.appendChild(t);
      }
      const fig = document.createElement('figure');
      fig.className = 'memory';
      fig.style.setProperty('--tilt', tilts[i % tilts.length]);
      const num = String(i + 1).padStart(2, '0');
      fig.innerHTML = `
        <div class="frame">
          <img alt="${esc(m.title || 'Memory ' + (i + 1))}" loading="lazy" decoding="async">
          <div class="frame-ui">
            <span class="corner tl"></span><span class="corner tr"></span>
            <span class="corner bl"></span><span class="corner br"></span>
            <div class="frame-tag"><span class="rec">Scene ${num}</span><span>${timecode(i)}</span></div>
            <span class="frame-num">${num}</span>
          </div>
        </div>
        <figcaption>
          <span class="mem-tag">${esc(m.tag || '')}</span>
          <h3>${esc(m.title || '')}</h3>
          <p>${esc(m.caption || '')}</p>
        </figcaption>`;
      setImg(fig.querySelector('img'), m.src, i, m.title);
      wrap.appendChild(fig);
    });

    // film reel (duplicated for a seamless loop)
    const track = $('#reelTrack');
    const reelSet = mems.length ? mems : [{}];
    const minItems = 8;
    const items = [];
    while (items.length < minItems) items.push(...reelSet.map((m, i) => ({ m, i })));
    [...items, ...items].forEach(({ m, i }) => {
      const img = document.createElement('img');
      img.alt = '';
      img.loading = 'lazy';
      setImg(img, m.src, i, m.title);
      track.appendChild(img);
    });

    // letter
    const L = C.letter || {};
    const body = $('#letterBody');
    let delay = 0.9;
    (L.paragraphs || []).forEach(text => {
      const p = document.createElement('p');
      text.split(/(\s+)/).forEach(tok => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { p.appendChild(document.createTextNode(' ')); return; }
        const s = document.createElement('span');
        s.className = 'w';
        s.textContent = tok;
        s.style.setProperty('--wd', delay.toFixed(2) + 's');
        delay += 0.055;
        p.appendChild(s);
      });
      delay += 0.45;
      body.appendChild(p);
    });
    const closing = $('#letterClosing');
    closing.textContent = L.closing || '';
    closing.style.setProperty('--wd', (delay + 0.2).toFixed(2) + 's');
    $('.letter-sign').style.setProperty('--wd', (delay + 1.2).toFixed(2) + 's');
    letterDuration = (delay + 1.2) * 1000;

    // finale cheers: highlight key words
    const ch = $('.cheers');
    ch.innerHTML = esc(ch.textContent).replace(/(memories|crazy moments|endless friendship)/gi, '<em>$1</em>');
  }
  let letterDuration = 6000;

  function timecode(i) {
    const s = 12 + i * 47;
    return `00:${String((s / 60) | 0).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function splitLetters(el, text, base) {
    el.innerHTML = '';
    el.style.setProperty('--base', base + 's');
    [...text].forEach((c, i) => {
      const s = document.createElement('span');
      s.className = 'ch' + (c === ' ' ? ' sp' : '');
      s.textContent = c === ' ' ? '\u00a0' : c;
      s.style.setProperty('--i', i);
      el.appendChild(s);
    });
  }

  function setImg(img, src, i, title) {
    const fallback = placeholder(i, title);
    img.onerror = () => { img.onerror = null; img.src = fallback; };
    img.src = src || fallback;
  }

  function placeholder(i, title) {
    const hues = [[38, 260], [340, 225], [200, 280], [45, 330], [270, 210]];
    const [h1, h2] = hues[i % hues.length];
    let stars = '';
    for (let k = 0; k < 40; k++) {
      stars += `<circle cx="${(Math.random() * 400) | 0}" cy="${(Math.random() * 500) | 0}" r="${(Math.random() * 1.6 + .3).toFixed(1)}" fill="#fff" opacity="${(Math.random() * .7 + .2).toFixed(2)}"/>`;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="hsl(${h2},55%,18%)"/><stop offset="1" stop-color="hsl(${h1},60%,32%)"/></linearGradient>
        <radialGradient id="r" cx=".5" cy=".42" r=".45"><stop offset="0" stop-color="hsl(${h1},90%,70%)" stop-opacity=".45"/><stop offset="1" stop-opacity="0"/></radialGradient></defs>
      <rect width="400" height="500" fill="url(#g)"/><rect width="400" height="500" fill="url(#r)"/>${stars}
      <g transform="translate(200 205)" fill="none" stroke="#ffe7a8" stroke-width="3" stroke-linejoin="round" opacity=".9">
        <rect x="-46" y="-30" width="92" height="64" rx="10"/><circle r="18"/><path d="M-18 -30l8 -12h20l8 12"/></g>
      <text x="200" y="290" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="26" fill="#fff6e3">${esc(title || 'Our memory')}</text>
      <text x="200" y="322" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" letter-spacing="2" fill="#f5c86a">ADD PHOTO ${i + 1} IN /photos</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* =====================================================
     2. AUDIO ENGINE (music + firework sounds)
     ===================================================== */
  const AudioE = (() => {
    let ctx, master, musicBus, fxBus, reverb, noiseBuf;
    let muted = false, started = false, fileAudio = null, synthTimer = null, lastBoom = 0;
    const vol = C.musicVolume == null ? 0.7 : C.musicVolume;

    function init() {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
      musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
      fxBus = ctx.createGain(); fxBus.gain.value = C.fireworkSounds === false ? 0 : 0.5; fxBus.connect(master);
      // reverb
      reverb = ctx.createConvolver();
      const len = ctx.sampleRate * 2.8, ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      reverb.buffer = ir;
      const wet = ctx.createGain(); wet.gain.value = 0.55;
      reverb.connect(wet); wet.connect(master);
      // noise
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const nd = noiseBuf.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      if (ctx.state === 'suspended') ctx.resume();
    }

    function startMusic() {
      if (!ctx || started) return;
      started = true;
      musicBus.gain.setValueAtTime(0, ctx.currentTime);
      musicBus.gain.linearRampToValueAtTime(vol, ctx.currentTime + 2.5);
      if (C.music) {
        fileAudio = new Audio(C.music);
        fileAudio.loop = true;
        fileAudio.volume = 0;
        fileAudio.muted = muted;
        const fallback = () => { if (fileAudio) { fileAudio.pause(); fileAudio = null; } startSynth(); };
        fileAudio.addEventListener('error', fallback, { once: true });
        fileAudio.play().then(() => fadeFile(vol)).catch(fallback);
      } else {
        startSynth();
      }
      updateBtn();
    }
    function fadeFile(target) {
      let v = 0;
      const t = setInterval(() => {
        if (!fileAudio) return clearInterval(t);
        v = Math.min(target, v + 0.04);
        fileAudio.volume = v;
        if (v >= target) clearInterval(t);
      }, 100);
    }

    /* ---- built-in music box "Happy Birthday" ---- */
    const SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
    const freq = n => { const m = n.match(/^([A-G]#?)(\d)$/); return 440 * Math.pow(2, ((+m[2] + 1) * 12 + SEMI[m[1]] - 69) / 12); };
    const MEL = [['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
      ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
      ['G4', .75], ['G4', .25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
      ['F5', .75], ['F5', .25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3], [null, 2]];
    const CH = { C: ['C4', 'E4', 'G4', 'C3'], G: ['B3', 'D4', 'G4', 'G2'], F: ['A3', 'C4', 'F4', 'F2'] };
    const CHORDS = [[0, 'G', 1], [1, 'C', 3], [4, 'G', 3], [7, 'G', 3], [10, 'C', 3], [13, 'C', 3], [16, 'F', 3], [19, 'F', 1], [20, 'C', 2], [22, 'G', 1], [23, 'C', 3], [26, 'C', 2]];
    const LOOP = 28, BEAT = 0.62;
    let events = [], evIdx = 0, loopStart = 0, loopN = 0;

    function buildEvents() {
      events = [];
      let t = 0;
      MEL.forEach(([n, d]) => { if (n) events.push({ t, kind: 'm', n, d }); t += d; });
      CHORDS.forEach(([t2, c, d]) => events.push({ t: t2, kind: 'c', c, d }));
      // sparkle arpeggio on long notes
      [5, 11, 18, 25].forEach(b => ['E6', 'G6', 'C7'].forEach((n, k) => events.push({ t: b + .25 + k * .2, kind: 's', n })));
      events.sort((a, b) => a.t - b.t);
    }

    function startSynth() {
      buildEvents();
      loopStart = ctx.currentTime + 0.3; evIdx = 0; loopN = 0;
      clearInterval(synthTimer);
      synthTimer = setInterval(schedule, 60);
    }
    function schedule() {
      const ahead = ctx.currentTime + 0.35;
      while (true) {
        if (evIdx >= events.length) { evIdx = 0; loopN++; loopStart += LOOP * BEAT; }
        const e = events[evIdx];
        const when = loopStart + e.t * BEAT;
        if (when > ahead) break;
        if (when > ctx.currentTime - 0.05) play(e, when);
        evIdx++;
      }
    }
    function play(e, when) {
      const up = loopN % 2 === 1;
      if (e.kind === 'm') bell(freq(e.n) * (up ? 2 : 1), when, up ? 0.16 : 0.22, Math.max(1.6, e.d * BEAT * 2.2));
      else if (e.kind === 's') bell(freq(e.n), when, 0.05, 1.4);
      else if (e.kind === 'c') pad(CH[e.c], when, e.d * BEAT);
    }
    function bell(f, t, v, dur) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      g.connect(musicBus); g.connect(reverb);
      [[1, 1, 'sine'], [2, 0.32, 'sine'], [3.01, 0.08, 'triangle'], [4.2, 0.04, 'sine']].forEach(([m, a, type]) => {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = type; o.frequency.value = f * m; og.gain.value = a;
        o.connect(og); og.connect(g);
        o.start(t); o.stop(t + dur + 0.05);
      });
    }
    function pad(notes, t, dur) {
      const g = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 1100;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.045, t + 0.35);
      g.gain.setValueAtTime(0.045, t + dur * 0.8);
      g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.6);
      lp.connect(g); g.connect(musicBus); g.connect(reverb);
      notes.forEach((n, i) => {
        [-5, 5].forEach(det => {
          const o = ctx.createOscillator();
          o.type = i === 3 ? 'sine' : 'triangle';
          o.frequency.value = freq(n); o.detune.value = det;
          const og = ctx.createGain(); og.gain.value = i === 3 ? 1.3 : 0.5;
          o.connect(og); og.connect(lp);
          o.start(t); o.stop(t + dur + 0.7);
        });
      });
    }

    /* ---- firework sounds ---- */
    function boom(size = 1) {
      if (!ctx || muted || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      if (now - lastBoom < 0.09) return;
      lastBoom = now;
      const t = now + 0.02;
      const s = ctx.createBufferSource(); s.buffer = noiseBuf;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(120, t + 1);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * size, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      s.connect(lp); lp.connect(g); g.connect(fxBus); g.connect(reverb);
      s.start(t, Math.random()); s.stop(t + 1.5);
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.5);
      og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.45 * size, t + 0.01); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(og); og.connect(fxBus); o.start(t); o.stop(t + 0.65);
      // crackle
      const n = 6 + ((Math.random() * 10) | 0);
      for (let i = 0; i < n; i++) {
        const ct = t + 0.35 + Math.random() * 0.9;
        const cs = ctx.createBufferSource(); cs.buffer = noiseBuf;
        const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500 + Math.random() * 3000;
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(0.0001, ct); cg.gain.exponentialRampToValueAtTime(0.08 * size, ct + 0.003); cg.gain.exponentialRampToValueAtTime(0.0001, ct + 0.04);
        cs.connect(hp); hp.connect(cg); cg.connect(fxBus);
        cs.start(ct, Math.random() * 1.5); cs.stop(ct + 0.05);
      }
    }
    function whoosh() {
      if (!ctx || muted) return;
      const t = ctx.currentTime;
      const s = ctx.createBufferSource(); s.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.8;
      bp.frequency.setValueAtTime(400, t); bp.frequency.exponentialRampToValueAtTime(1600, t + 0.5);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      s.connect(bp); bp.connect(g); g.connect(master);
      s.start(t); s.stop(t + 1);
    }
    function chime() {
      if (!ctx) return;
      const t = ctx.currentTime + 0.05;
      ['C6', 'E6', 'G6', 'C7'].forEach((n, i) => bell(freq(n), t + i * 0.09, 0.07, 2));
    }

    function toggle() {
      muted = !muted;
      if (ctx) master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.08);
      if (fileAudio) fileAudio.muted = muted;
      updateBtn();
    }
    function updateBtn() {
      const b = $('#muteBtn');
      b.classList.toggle('muted', muted);
      b.classList.toggle('playing', started);
      b.setAttribute('aria-label', muted ? 'Unmute music' : 'Mute music');
    }
    return { init, startMusic, boom, whoosh, chime, toggle };
  })();

  /* =====================================================
     3. STARRY SKY (stars, golden dust, shooting stars)
     ===================================================== */
  const Sky = (() => {
    const cv = $('#sky'), ctx = cv.getContext('2d');
    let W, H, dpr, stars = [], dust = [], shooters = [], nextShoot = 2000;
    const sprite = document.createElement('canvas');
    (() => {
      sprite.width = sprite.height = 64;
      const s = sprite.getContext('2d');
      const g = s.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.15, 'rgba(255,240,205,.85)');
      g.addColorStop(0.4, 'rgba(255,210,140,.18)');
      g.addColorStop(1, 'rgba(255,210,140,0)');
      s.fillStyle = g; s.fillRect(0, 0, 64, 64);
    })();

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(380, Math.round(W * H / (isMobile ? 1700 : 2600)));
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H * 1.4,
        r: Math.pow(Math.random(), 3) * 2.2 + 0.35,
        a: rand(0.35, 1), sp: rand(0.6, 2.4), ph: Math.random() * 6.28,
        z: rand(0.2, 1), gold: Math.random() < 0.28
      }));
      dust = Array.from({ length: isMobile ? 26 : 45 }, () => newDust(true));
    }
    function newDust(any) {
      return { x: Math.random() * W, y: any ? Math.random() * H : H + 10, r: rand(0.8, 2.4), vy: rand(0.12, 0.45), ph: Math.random() * 6.28, a: rand(0.25, 0.75) };
    }
    function frame(t, dt) {
      ctx.clearRect(0, 0, W, H);
      const sy = window.scrollY || 0;
      for (const s of stars) {
        const tw = 0.55 + 0.45 * Math.sin(t * 0.001 * s.sp + s.ph);
        let y = (s.y - sy * 0.06 * s.z) % (H * 1.4);
        if (y < 0) y += H * 1.4;
        if (y > H + 10) continue;
        const a = s.a * tw;
        if (s.r > 1.3) {
          const size = s.r * 7;
          ctx.globalAlpha = a;
          ctx.drawImage(sprite, s.x - size / 2, y - size / 2, size, size);
          if (s.r > 1.9) { // glint cross
            ctx.globalAlpha = a * 0.5;
            ctx.fillStyle = '#fff3d0';
            ctx.fillRect(s.x - size * 0.9, y - 0.4, size * 1.8, 0.8);
            ctx.fillRect(s.x - 0.4, y - size * 0.9, 0.8, size * 1.8);
          }
        } else {
          ctx.globalAlpha = a;
          ctx.fillStyle = s.gold ? '#ffe2a0' : '#eef2ff';
          ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, 6.283); ctx.fill();
        }
      }
      // golden dust
      for (const d of dust) {
        d.y -= d.vy * dt; d.ph += 0.01 * dt;
        const x = d.x + Math.sin(d.ph) * 12;
        if (d.y < -10) Object.assign(d, newDust(false));
        ctx.globalAlpha = d.a * (0.6 + 0.4 * Math.sin(d.ph * 2));
        const size = d.r * 6;
        ctx.drawImage(sprite, x - size / 2, d.y - size / 2, size, size);
      }
      // shooting stars
      nextShoot -= dt * 16.67;
      if (nextShoot <= 0 && !reduced) {
        nextShoot = rand(3500, 8000);
        const ang = rand(0.35, 0.7);
        shooters.push({ x: rand(W * 0.1, W * 0.9), y: rand(0, H * 0.4), vx: Math.cos(ang) * rand(9, 14) * (Math.random() < .5 ? -1 : 1), vy: Math.sin(ang) * rand(9, 14), life: 1 });
      }
      for (let i = shooters.length - 1; i >= 0; i--) {
        const s = shooters[i];
        s.x += s.vx * dt; s.y += s.vy * dt; s.life -= 0.018 * dt;
        if (s.life <= 0) { shooters.splice(i, 1); continue; }
        const tx = s.x - s.vx * 9, ty = s.y - s.vy * 9;
        const g = ctx.createLinearGradient(s.x, s.y, tx, ty);
        g.addColorStop(0, `rgba(255,248,225,${s.life})`);
        g.addColorStop(1, 'rgba(255,248,225,0)');
        ctx.globalAlpha = 1;
        ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.globalAlpha = s.life;
        ctx.drawImage(sprite, s.x - 8, s.y - 8, 16, 16);
      }
      ctx.globalAlpha = 1;
    }
    return { resize, frame };
  })();

  /* =====================================================
     4. FIREWORKS
     ===================================================== */
  const FX = (() => {
    const cv = $('#fx'), ctx = cv.getContext('2d');
    let W, H, dpr, base;
    const parts = [], rockets = [], flashes = [];
    const MAX = isMobile ? 1500 : 2800;
    const PAL = {
      gold: [[42, 100, 68], [46, 100, 78], [36, 100, 62], [50, 100, 88]],
      rose: [[345, 100, 74], [330, 95, 72], [10, 100, 72], [45, 100, 80]],
      cool: [[205, 100, 74], [265, 95, 78], [185, 90, 70], [45, 100, 85]],
      white: [[45, 50, 96], [40, 80, 88]],
      mix: [[42, 100, 68], [345, 100, 74], [205, 100, 74], [280, 90, 76], [50, 100, 88], [160, 80, 66]]
    };
    let mode = 'off', autoTimer = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.75 : 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      base = Math.max(3, Math.min(6.2, Math.min(W, H) / 140));
    }

    function add(x, y, vx, vy, o) {
      if (parts.length >= MAX) return;
      parts.push({
        x, y, px: x, py: y, vx, vy,
        h: o.h, s: o.s, l: o.l,
        life: 1, decay: o.decay || rand(0.011, 0.018),
        size: o.size || rand(1.4, 2.4),
        drag: o.drag || 0.972, g: o.g == null ? 0.045 : o.g,
        flicker: !!o.flicker, glitter: !!o.glitter
      });
    }

    function launch(opts = {}) {
      if (document.hidden) return;
      const x = opts.x != null ? opts.x : W * rand(0.15, 0.85);
      const ty = opts.y != null ? opts.y : H * rand(0.12, 0.42);
      const g = 0.075;
      const vy = -Math.sqrt(2 * g * Math.max(60, H + 10 - ty));
      const frames = -vy / g;
      const sx = opts.fromX != null ? opts.fromX : x + rand(-W * 0.08, W * 0.08);
      rockets.push({
        x: sx, y: H + 10, px: sx, py: H + 10, vx: (x - sx) / frames, vy, g,
        type: opts.type || pick(['peony', 'peony', 'ring', 'willow', 'double', 'palm', 'glitter']),
        pal: opts.pal || 'gold', size: opts.size || 1
      });
    }

    function explode(r) {
      const { x, y } = r;
      const pal = PAL[r.pal] || PAL.gold;
      const sz = r.size;
      const b = base * sz;
      const c1 = pick(pal), c2 = pick(pal);
      const sphere = (n, speed, c, o = {}) => {
        for (let i = 0; i < n; i++) {
          const u = Math.random() * 2 - 1, th = Math.random() * 6.283, rr = Math.sqrt(1 - u * u);
          const sp = speed * rand(0.92, 1.05);
          add(x, y, Math.cos(th) * rr * sp, Math.sin(th) * rr * sp, { h: c[0] + rand(-6, 6), s: c[1], l: c[2], ...o });
        }
      };
      const dens = isMobile ? 0.75 : 1;
      switch (r.type) {
        case 'ring': {
          const n = (70 * dens) | 0, tilt = rand(0, 3.14), sq = rand(0.35, 0.7);
          for (let i = 0; i < n; i++) {
            const a = (i / n) * 6.283;
            let vx = Math.cos(a) * b, vy = Math.sin(a) * b * sq;
            const cx = vx * Math.cos(tilt) - vy * Math.sin(tilt), cy = vx * Math.sin(tilt) + vy * Math.cos(tilt);
            add(x, y, cx, cy, { h: c1[0], s: c1[1], l: c1[2], decay: rand(0.012, 0.016) });
          }
          sphere((25 * dens) | 0, b * 0.35, c2, { size: 1.4 });
          break;
        }
        case 'willow':
          sphere((90 * dens) | 0, b * 0.85, [40, 100, 66], { drag: 0.982, g: 0.03, decay: rand(0.0065, 0.009), glitter: true, size: 1.6 });
          break;
        case 'double':
          sphere((90 * dens) | 0, b, c1);
          sphere((50 * dens) | 0, b * 0.5, c2 === c1 ? [345, 100, 76] : c2, { decay: 0.02 });
          break;
        case 'palm': {
          const arms = 9;
          for (let k = 0; k < arms; k++) {
            const a = (k / arms) * 6.283 + rand(-0.1, 0.1);
            for (let j = 0; j < 12 * dens; j++) {
              const sp = b * (0.45 + j * 0.055);
              add(x, y, Math.cos(a) * sp, Math.sin(a) * sp, { h: c1[0], s: c1[1], l: c1[2], drag: 0.978, g: 0.04, decay: rand(0.01, 0.014), glitter: j % 3 === 0, size: 2 });
            }
          }
          break;
        }
        case 'glitter':
          sphere((110 * dens) | 0, b, [45, 90, 82], { flicker: true, glitter: true, decay: rand(0.01, 0.014) });
          break;
        case 'heart': {
          const n = (90 * dens) | 0, sc = (b / 16) * 1.05;
          const col = r.pal === 'gold' ? [44, 100, 72] : [345, 100, 72];
          for (let i = 0; i < n; i++) {
            const t = (i / n) * 6.283;
            const hx = 16 * Math.pow(Math.sin(t), 3);
            const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            add(x, y, hx * sc, hy * sc, { h: col[0], s: col[1], l: col[2], drag: 0.968, g: 0.01, decay: 0.0105, size: 2.2 });
          }
          sphere((30 * dens) | 0, b * 0.3, [45, 100, 85], { decay: 0.02, size: 1.3 });
          break;
        }
        default: // peony
          sphere((120 * dens) | 0, b, c1);
      }
      flashes.push({ x, y, r: b * 38, a: 0.32 * Math.min(1.4, sz), h: c1[0] });
      AudioE.boom(Math.min(1.2, 0.55 + sz * 0.35));
    }

    function burstAt(x, y, type = 'peony', pal = 'gold', size = 1) { explode({ x, y, type, pal, size }); }

    function frame(dt) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = `rgba(0,0,0,${Math.min(0.5, 0.2 * dt)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';

      // flashes
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        g.addColorStop(0, `hsla(${f.h},100%,80%,${f.a})`);
        g.addColorStop(1, `hsla(${f.h},100%,60%,0)`);
        ctx.fillStyle = g;
        ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
        f.a *= Math.pow(0.82, dt);
        if (f.a < 0.01) flashes.splice(i, 1);
      }

      // rockets
      ctx.lineCap = 'round';
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.px = r.x; r.py = r.y;
        r.vy += r.g * dt; r.x += r.vx * dt; r.y += r.vy * dt;
        if (Math.random() < 0.9) add(r.x, r.y, rand(-0.4, 0.4), rand(0.3, 1.2), { h: 38, s: 100, l: 70, decay: rand(0.04, 0.07), size: 1.3, drag: 0.94, g: 0.02 });
        ctx.strokeStyle = 'hsla(45,100%,88%,1)'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(r.px, r.py); ctx.lineTo(r.x, r.y); ctx.stroke();
        if (r.vy >= -0.6) { rockets.splice(i, 1); explode(r); }
      }

      // particles
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.px = p.x; p.py = p.y;
        const dr = Math.pow(p.drag, dt);
        p.vx *= dr; p.vy *= dr; p.vy += p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        let a = Math.min(1, p.life * 1.4);
        if (p.flicker) a *= Math.random() < 0.5 ? 0.25 : 1;
        const l = p.life > 0.75 ? Math.min(96, p.l + 14) : p.l;
        ctx.strokeStyle = `hsla(${p.h},${p.s}%,${l}%,${a})`;
        ctx.lineWidth = p.size * (0.5 + p.life * 0.7);
        ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x + 0.01, p.y + 0.01); ctx.stroke();
        if (p.glitter && p.life < 0.8 && Math.random() < 0.08 * dt) {
          add(p.x, p.y, rand(-0.3, 0.3), rand(-0.1, 0.4), { h: 45, s: 100, l: 90, decay: rand(0.05, 0.09), size: 1.2, g: 0.03 });
        }
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    /* ambient modes */
    function setMode(m) {
      if (m === mode) return;
      mode = m;
      clearTimeout(autoTimer);
      if (m !== 'off') autoTimer = setTimeout(auto, m === 'celebrate' ? 300 : 1500);
    }
    function auto() {
      if (mode === 'off') return;
      let next;
      if (mode === 'celebrate') {
        launch({ pal: Math.random() < 0.7 ? 'gold' : pick(['rose', 'white', 'mix']), size: rand(0.85, 1.2) });
        if (Math.random() < 0.3) setTimeout(() => launch({ pal: 'gold', size: rand(0.7, 1) }), 250);
        next = rand(800, 1600);
      } else if (mode === 'calm') {
        launch({ pal: pick(['gold', 'gold', 'rose', 'cool']), size: rand(0.55, 0.8), y: H * rand(0.08, 0.25), type: pick(['peony', 'willow', 'ring', 'glitter']) });
        next = rand(3200, 6000);
      } else if (mode === 'party') {
        launch({ pal: pick(['gold', 'mix', 'rose', 'cool', 'white']), size: rand(0.8, 1.2) });
        next = rand(900, 1800);
      }
      if (reduced) next *= 2;
      autoTimer = setTimeout(auto, next);
    }
    function clear() { parts.length = 0; rockets.length = 0; flashes.length = 0; ctx.clearRect(0, 0, W, H); }
    return { resize, frame, launch, burstAt, setMode, clear, get W() { return W; }, get H() { return H; } };
  })();

  /* =====================================================
     5. CONFETTI
     ===================================================== */
  const Confetti = (() => {
    const cv = $('#confetti'), ctx = cv.getContext('2d');
    let W, H, dpr;
    const pieces = [];
    const COLORS = ['#f5c86a', '#ffe7a3', '#ff8fab', '#fff6e3', '#8fb8ff', '#c9a2ff', '#ffb36b'];
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(x, y, vx, vy) {
      return {
        x, y, vx, vy, w: rand(6, 11), h: rand(3, 6), rot: rand(0, 6.28), vr: rand(-0.2, 0.2),
        ph: rand(0, 6.28), vp: rand(0.08, 0.2), c: pick(COLORS), shape: Math.random() < 0.25 ? 'c' : 'r', life: 1
      };
    }
    function burst(x = W / 2, y = H * 0.55, n = 120) {
      n = isMobile ? (n * 0.7) | 0 : n;
      for (let i = 0; i < n; i++) {
        const a = rand(-Math.PI * 0.95, -Math.PI * 0.05), sp = rand(6, 15);
        pieces.push(make(x, y, Math.cos(a) * sp, Math.sin(a) * sp));
      }
    }
    function rain(n = 150) {
      n = isMobile ? (n * 0.7) | 0 : n;
      for (let i = 0; i < n; i++) pieces.push(make(rand(0, W), rand(-H * 0.6, -10), rand(-1, 1), rand(1, 3)));
    }
    function frame(dt) {
      if (!pieces.length) { return; }
      ctx.clearRect(0, 0, W, H);
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        p.vx *= Math.pow(0.97, dt); p.vy = Math.min(p.vy * Math.pow(0.97, dt) + 0.22 * dt, 3.2);
        p.ph += p.vp * dt; p.rot += p.vr * dt;
        p.x += (p.vx + Math.sin(p.ph) * 0.9) * dt; p.y += p.vy * dt;
        if (p.y > H + 20) { pieces.splice(i, 1); continue; }
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.ph));
        ctx.fillStyle = p.c;
        if (p.shape === 'c') { ctx.beginPath(); ctx.arc(0, 0, p.h * 0.7, 0, 6.28); ctx.fill(); }
        else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (!pieces.length) ctx.clearRect(0, 0, W, H);
    }
    function clear() { pieces.length = 0; ctx.clearRect(0, 0, W, H); }
    return { resize, burst, rain, frame, clear };
  })();

  /* =====================================================
     6. MAIN LOOP
     ===================================================== */
  function resizeAll() { Sky.resize(); FX.resize(); Confetti.resize(); }
  let lastT = performance.now(), lastW = innerWidth;
  function loop(t) {
    const dt = Math.min(3, (t - lastT) / 16.667);
    lastT = t;
    Sky.frame(t, dt);
    FX.frame(dt);
    Confetti.frame(dt);
    requestAnimationFrame(loop);
  }
  let rT;
  window.addEventListener('resize', () => {
    clearTimeout(rT);
    rT = setTimeout(() => {
      // avoid re-seeding stars when only the mobile URL bar shows/hides
      if (innerWidth === lastW && Math.abs(innerHeight - FX.H) < 140) { FX.resize(); Confetti.resize(); return; }
      lastW = innerWidth; resizeAll();
    }, 150);
  });

  /* =====================================================
     7. SCENES & INTERACTION
     ===================================================== */
  const body = document.body;
  const intro = $('#intro'), story = $('#story'), celebrate = $('#celebrate');
  const finale = $('#finale'), finaleMsg = $('#finaleMsg');
  let opened = false, letterOpen = false, wished = false, finaleDone = false, currentScene = null;
  const timers = [];
  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };

  function openSurprise() {
    if (opened) return;
    opened = true;
    AudioE.init();
    AudioE.startMusic();
    intro.classList.add('leaving');
    const W = FX.W, H = FX.H;
    // opening fireworks
    [0.2, 0.8, 0.35, 0.65, 0.5].forEach((fx, i) => later(() => FX.launch({ x: W * fx, y: H * rand(0.15, 0.35), pal: i % 2 ? 'rose' : 'gold', type: pick(['peony', 'double', 'ring']) }), i * 220));
    later(() => FX.launch({ x: W / 2, y: H * 0.28, type: 'heart', pal: 'rose', size: 1.25 }), 1150);
    later(() => {
      intro.classList.add('gone');
      body.classList.remove('locked');
      body.classList.add('opened');
      story.classList.add('visible');
      window.scrollTo(0, 0);
      startCelebrate();
      observeAll();
    }, 1900);
  }

  function startCelebrate() {
    celebrate.classList.remove('play');
    void celebrate.offsetWidth;
    celebrate.classList.add('play');
    spawnBalloons();
    FX.setMode('celebrate');
    later(() => {
      Confetti.burst(FX.W / 2, FX.H * 0.62, 160);
      FX.burstAt(FX.W * 0.5, FX.H * 0.22, 'double', 'gold', 1.2);
    }, 2300);
    later(() => Confetti.rain(90), 3000);
  }

  function spawnBalloons() {
    const box = $('#balloons');
    box.innerHTML = '';
    const colors = [['#ffe7a3', '#d79b35'], ['#ffb3c8', '#e0567c'], ['#fff6e3', '#cdb98f'], ['#a9c6ff', '#4166c9'], ['#f5c86a', '#a8701d'], ['#e2c2ff', '#8a54d6']];
    const n = isMobile ? 9 : 14;
    for (let i = 0; i < n; i++) {
      const b = document.createElement('span');
      const [c1, c2] = colors[i % colors.length];
      b.className = 'balloon';
      b.style.cssText = `--x:${rand(-4, 92).toFixed(1)}%;--s:${rand(38, 64).toFixed(0)}px;--dur:${rand(11, 18).toFixed(1)}s;--delay:${(i * 0.9 + rand(0, 1.2)).toFixed(1)}s;--sway:${rand(-40, 40).toFixed(0)}px;--c1:${c1};--c2:${c2}`;
      box.appendChild(b);
    }
  }

  /* reveal + scene tracking */
  let revealObs, sceneObs;
  function observeAll() {
    if (!revealObs) {
      revealObs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); } });
      }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
      sceneObs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) setScene(e.target.dataset.scene); });
      }, { rootMargin: '-48% 0px -48% 0px' });
      $$('.scene').forEach(s => sceneObs.observe(s));
    }
    $$('.reveal, .memory').forEach(el => { el.classList.remove('in'); revealObs.observe(el); });
  }

  function setScene(name) {
    currentScene = name;
    $$('#dots button').forEach(b => b.classList.toggle('active', b.dataset.target === name));
    if (!opened) return;
    if (name === 'celebrate') FX.setMode('celebrate');
    else if (name === 'finale') FX.setMode(finaleDone ? 'party' : (wished ? 'off' : 'calm'));
    else FX.setMode('calm');
  }

  /* letter */
  function openLetter() {
    if (letterOpen) return;
    letterOpen = true;
    AudioE.init();
    $('#envelope').classList.add('open');
    AudioE.chime();
    later(() => {
      $('#envelopeWrap').classList.add('opened');
      $('#letterCard').classList.add('show');
      const r = $('#envelope').getBoundingClientRect();
      FX.burstAt(r.left + r.width / 2, Math.max(80, r.top - 40), 'glitter', 'gold', 0.7);
    }, 1000);
    later(() => {
      const r = $('#letterCard').getBoundingClientRect();
      FX.burstAt(FX.W / 2, Math.max(90, Math.min(FX.H * 0.3, r.top + 40)), 'heart', 'rose', 0.9);
    }, 1000 + letterDuration);
  }

  /* finale */
  function makeWish() {
    if (wished) return;
    wished = true;
    AudioE.init();
    AudioE.whoosh();
    finale.classList.add('wished');
    $('#cake').classList.add('out');
    FX.setMode('off');
    later(runFinale, 1100);
  }

  function runFinale() {
    const W = FX.W, H = FX.H;
    const types = ['peony', 'double', 'ring', 'palm', 'willow', 'glitter'];
    const pals = ['gold', 'gold', 'mix', 'rose', 'cool', 'white'];
    // build-up
    for (let i = 0; i < 26; i++) {
      later(() => FX.launch({ pal: pick(pals), type: pick(types), size: rand(0.9, 1.3) }), i * 280 + rand(0, 150));
    }
    later(() => Confetti.rain(200), 400);
    later(() => finaleMsg.classList.add('s1'), 1400);
    later(() => FX.launch({ x: W * 0.5, y: H * 0.25, type: 'heart', pal: 'rose', size: 1.4 }), 2200);
    later(() => finaleMsg.classList.add('s2'), 3600);
    later(() => { Confetti.burst(W / 2, H * 0.7, 180); FX.launch({ x: W * 0.3, y: H * 0.22, type: 'heart', pal: 'gold', size: 1.1 }); FX.launch({ x: W * 0.7, y: H * 0.22, type: 'heart', pal: 'rose', size: 1.1 }); }, 4600);
    // grand finale salvo
    for (let k = 0; k < 3; k++) {
      later(() => {
        for (let j = 0; j < 7; j++) FX.launch({ x: W * (0.1 + j * 0.13), y: H * rand(0.1, 0.35), pal: pick(['gold', 'gold', 'white', 'mix']), type: pick(['willow', 'peony', 'glitter']), size: rand(1, 1.35) });
      }, 7600 + k * 650);
    }
    later(() => { finaleMsg.classList.add('s3'); Confetti.rain(160); }, 8200);
    later(() => {
      finaleDone = true;
      if (currentScene === 'finale') FX.setMode('party');
    }, 10500);
    // keep the message in view
    later(() => {
      const r = finaleMsg.getBoundingClientRect();
      if (r.bottom > innerHeight || r.top < 0) window.scrollBy({ top: r.top - innerHeight * 0.2, behavior: 'smooth' });
    }, 1500);
  }

  /* replay */
  function replay() {
    timers.forEach(clearTimeout); timers.length = 0;
    FX.setMode('off'); FX.clear(); Confetti.clear();
    opened = letterOpen = wished = finaleDone = false;
    window.scrollTo({ top: 0, behavior: 'instant' });
    story.classList.remove('visible');
    body.classList.add('locked'); body.classList.remove('opened');
    celebrate.classList.remove('play');
    $('#balloons').innerHTML = '';
    $('#envelope').classList.remove('open');
    $('#envelopeWrap').classList.remove('opened');
    $('#letterCard').classList.remove('show');
    $('#cake').classList.remove('out');
    finale.classList.remove('wished');
    finaleMsg.classList.remove('s1', 's2', 's3');
    intro.classList.remove('leaving', 'gone', 'run');
    void intro.offsetWidth;
    intro.classList.add('run');
  }

  /* dots nav */
  function buildDots() {
    const dots = $('#dots');
    $$('.scene').forEach(s => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.target = s.dataset.scene;
      b.setAttribute('aria-label', 'Go to ' + s.dataset.scene);
      b.addEventListener('click', () => s.scrollIntoView({ behavior: 'smooth' }));
      dots.appendChild(b);
    });
  }

  /* tap-to-launch fireworks */
  let lastTap = 0;
  function onStoryClick(e) {
    if (!opened) return;
    if (e.target.closest('button, a, .letter-card, figure')) return;
    const now = performance.now();
    if (now - lastTap < 280) return;
    lastTap = now;
    AudioE.init();
    FX.launch({ x: e.clientX, y: Math.min(e.clientY, FX.H * 0.75), fromX: e.clientX + rand(-30, 30), pal: currentScene === 'celebrate' ? 'gold' : pick(['gold', 'rose', 'mix', 'cool']), type: pick(['peony', 'double', 'ring', 'glitter', 'willow']) });
  }

  /* =====================================================
     8. INIT
     ===================================================== */
  populate();
  buildDots();
  resizeAll();
  requestAnimationFrame(loop);

  $('#openBtn').addEventListener('click', openSurprise);
  $('#envelope').addEventListener('click', openLetter);
  $('#cake').addEventListener('click', makeWish);
  $('#wishBtn').addEventListener('click', makeWish);
  $('#replayBtn').addEventListener('click', replay);
  $('#replayTop').addEventListener('click', replay);
  $('#muteBtn').addEventListener('click', e => { e.stopPropagation(); AudioE.toggle(); });
  story.addEventListener('click', onStoryClick);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) lastT = performance.now(); });
})();
