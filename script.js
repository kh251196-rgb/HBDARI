/* Happy Birthday, Ari: interactions */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hearts, sparkles, confetti (one shared canvas) ---------- */
  const canvas = $('#fx'), ctx = canvas.getContext('2d');
  let bits = [], running = false;
  const COLORS = ['#ffd3e0', '#c3103d', '#fff4e8', '#ee6c9b', '#c5cad8', '#ffd36a'];

  function size() {
    const r = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * r;
    canvas.height = innerHeight * r;
    ctx.setTransform(r, 0, 0, r, 0, 0);
  }
  addEventListener('resize', size);
  size();

  function add(list) {
    if (calm) return;
    bits.push(...list);
    if (!running) { running = true; requestAnimationFrame(draw); }
  }
  const pick = i => COLORS[i % COLORS.length];

  function hearts(x, y, n = 8) {
    add(Array.from({ length: n }, (_, i) => ({
      x, y, vx: (Math.random() - .5) * 4, vy: -Math.random() * 3 - 1, g: .03, life: 1, fade: .014,
      s: 14 + Math.random() * 16, c: pick(i), t: i % 3 ? '♥' : '✦'
    })));
  }

  function confetti() {
    add(Array.from({ length: 180 }, (_, i) => {
      const left = i % 2;
      return {
        x: left ? 0 : innerWidth, y: innerHeight * .7,
        vx: (left ? 1 : -1) * (2 + Math.random() * innerWidth / 110), vy: -6 - Math.random() * 11,
        g: .22, life: 1, fade: .007, s: 6 + Math.random() * 8, c: pick(i), a: Math.random() * 6
      };
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    bits = bits.filter(b => b.life > 0 && b.y < innerHeight + 40);
    for (const b of bits) {
      b.x += b.vx; b.y += b.vy; b.vy += b.g; b.vx *= .985; b.life -= b.fade;
      ctx.globalAlpha = Math.max(0, Math.min(1, b.life * 1.6));
      ctx.fillStyle = b.c;
      if (b.t) {
        ctx.font = `${b.s}px serif`;
        ctx.fillText(b.t, b.x, b.y);
      } else {
        b.a += .15;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
        ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2 * Math.abs(Math.cos(b.a)) + 1);
        ctx.restore();
      }
    }
    running = bits.length > 0;
    if (running) requestAnimationFrame(draw);
  }

  addEventListener('pointerdown', e => {
    if (!e.target.closest('button, a, dialog')) hearts(e.clientX, e.clientY, 5);
  });

  const centre = el => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 3];
  };

  // pause decorations that are off screen
  const watcher = new IntersectionObserver(list =>
    list.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)));
  $$('section').forEach(s => watcher.observe(s));

  /* ---------- photo viewer ---------- */
  const viewer = $('#viewer'), vimg = $('#vimg'), shots = $$('.shot');
  let current = 0;
  function show(i) {
    current = (i + shots.length) % shots.length;
    const img = $('img', shots[current]);
    vimg.src = img.getAttribute('src');
    vimg.alt = img.alt;
    $('#vcap').textContent = $('figcaption', shots[current]).textContent;
  }
  shots.forEach((s, i) => $('button', s).addEventListener('click', () => { show(i); viewer.showModal(); }));
  $('.x').addEventListener('click', () => viewer.close());
  $('.p').addEventListener('click', () => show(current - 1));
  $('.n').addEventListener('click', () => show(current + 1));
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
  let x0 = null;
  viewer.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  viewer.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* ---------- message ---------- */
  const wrap = $('.note-wrap'), cover = $('#cover');
  cover.addEventListener('click', () => {
    wrap.classList.add('open');
    cover.setAttribute('aria-expanded', 'true');
    hearts(...centre(cover), 24);
    setTimeout(() => $('#note').focus({ preventScroll: true }), 400);
  });

  /* ---------- little surprises ---------- */
  const popup = $('#popup');
  let popTimer;
  $$('.gift').forEach(g => g.addEventListener('click', () => {
    g.classList.add('opened');
    $('.tag', g).textContent = 'opened ♡';
    hearts(...centre(g), 20);
    clearTimeout(popTimer);
    popTimer = setTimeout(() => {
      $('#ptitle').textContent = g.dataset.title;
      $('#pmsg').textContent = g.dataset.msg;
      if (!popup.open) popup.showModal();
    }, calm ? 0 : 550);
  }));

  const candy = $$('.candy button');
  const candyWords = candy.map(b => $('span', b).textContent);
  candy.forEach(b => b.addEventListener('click', () => {
    $('span', b).textContent = b.dataset.say;
    hearts(...centre(b), 6);
  }));

  const secretBtn = $('#secretBtn'), secret = $('#secretText');
  function setSecret(open) {
    secret.hidden = !open;
    secretBtn.setAttribute('aria-expanded', open);
    secretBtn.textContent = open ? 'Hide the secret' : 'Press for a secret';
  }
  secretBtn.addEventListener('click', () => {
    setSecret(secret.hidden);
    if (!secret.hidden) hearts(...centre(secretBtn), 16);
  });

  let love = 0;
  function setLove(v) {
    love = v;
    $('#fill').style.width = v + '%';
    $('#loveText').textContent = v === 0 ? 'Tap the heart to fill the love meter'
      : v < 100 ? `${v}% loved. Keep going` : 'Full! Ari is officially adored ♡';
  }
  $('#love').addEventListener('click', e => {
    setLove(Math.min(100, love + 20));
    hearts(...centre(e.currentTarget), love === 100 ? 30 : 4);
  });

  /* ---------- cake ---------- */
  const tray = $('#candles'), status = $('#status'), relight = $('#relight');
  // [left %, top %] of each candle's base on the cake
  const SPOTS = [[24, 27], [37, 33], [50, 39], [63, 33], [76, 27]];
  function light() {
    tray.innerHTML = '';
    relight.hidden = true;
    status.textContent = `${SPOTS.length} candles waiting for your wish`;
    SPOTS.forEach(([x, y], i) => {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'candle';
      c.style.left = x + '%';
      c.style.top = y + '%';
      c.setAttribute('aria-label', `Blow out candle ${i + 1}`);
      c.innerHTML = '<span class="flame"></span>';
      c.addEventListener('click', () => {
        if (c.classList.contains('out')) return;
        c.classList.add('out');
        c.setAttribute('aria-label', `Candle ${i + 1} is out`);
        const left = SPOTS.length - $$('.out', tray).length;
        status.textContent = left ? `${left} to go` : 'Yay! May your wish come true ♡';
        if (!left) { relight.hidden = false; confetti(); }
      });
      tray.appendChild(c);
    });
  }
  relight.addEventListener('click', light);
  light();

  /* ---------- replay ---------- */
  $('#replay').addEventListener('click', () => {
    bits = [];
    wrap.classList.remove('open');
    cover.setAttribute('aria-expanded', 'false');
    $$('.gift').forEach(g => { g.classList.remove('opened'); $('.tag', g).textContent = 'open me'; });
    candy.forEach((b, i) => { $('span', b).textContent = candyWords[i]; });
    setSecret(false);
    setLove(0);
    light();
    scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  });
})();
