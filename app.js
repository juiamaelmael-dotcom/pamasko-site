(function () {
  'use strict';

  // Set this to the public link of the page so "I-SHARE" sends the right address.
  var SHARE_URL = 'https://juiamaelmael-dotcom.github.io/pamasko-site/';

  var $ = function (s) { return document.querySelector(s); };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = Math.min(window.innerWidth, window.innerHeight) < 600 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, reduced ? 0 : ms); }); };

  /* ================= Christmas lights ================= */
  var lightsEl = $('#lights');
  var lightColors = ['#ff3b4e', '#ffd24a', '#37d67a', '#43a8ff', '#ff8a2b', '#ff5fb0', '#fff0b8'];
  var lightsW = 0;
  function buildLights() {
    var w = Math.max(320, window.innerWidth);
    lightsW = window.innerWidth;
    var n = Math.max(10, Math.round(w / 34));
    var step = w / n, d = 'M0 8', bulbs = '';
    for (var i = 0; i < n; i++) {
      var x0 = i * step, mx = x0 + step / 2;
      d += ' Q' + mx.toFixed(1) + ' 30 ' + (x0 + step).toFixed(1) + ' 8';
      var ci = (i + Math.floor(Math.random() * 2)) % lightColors.length, c = lightColors[ci];
      var style = '--c:' + c + ';--d:' + rand(1.4, 4.4).toFixed(2) + 's;--dl:-' + rand(0, 4).toFixed(2) + 's;--lo:' + rand(0.35, 0.65).toFixed(2);
      bulbs += '<g style="' + style + '">' +
        '<circle class="halo" fill="url(#h' + ci + ')" cx="' + mx.toFixed(1) + '" cy="30" r="16"/>' +
        '<rect class="sock" x="' + (mx - 3).toFixed(1) + '" y="17" width="6" height="6" rx="1"/>' +
        '<ellipse class="bulb" cx="' + mx.toFixed(1) + '" cy="29" rx="5.2" ry="7.2"/>' +
        '</g>';
    }
    lightsEl.innerHTML = '<svg viewBox="0 0 ' + w + ' 64" preserveAspectRatio="xMidYMin slice">' +
      '<defs>' + lightColors.map(function (col, k) { return '<radialGradient id="h' + k + '"><stop offset="0" stop-color="' + col + '" stop-opacity=".85"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></radialGradient>'; }).join('') + '</defs>' +
      '<path class="wire" d="' + d + '"/>' + bulbs + '</svg>';
  }

  /* ================= Floating decorations ================= */
  function buildFloaters() {
    var host = $('#floaters');
    var kinds = ['tree', 'gift', 'cane', 'star', 'orn', 'holly', 'star', 'tree', 'gift', 'orn', 'cane', 'star'];
    if (isMobile) kinds = kinds.slice(0, 9);
    var w = window.innerWidth, h = window.innerHeight, html = '';
    var colPx = 460, side = Math.max(0, (w - colPx) / 2);
    kinds.forEach(function (k, i) {
      var size = rand(26, 44), left, left2 = i % 2 === 0;
      if (side > 120) {
        left = left2 ? rand(10, Math.max(20, side - size - 20)) : rand(w - side + 10, w - size - 10);
      } else {
        left = left2 ? rand(0, 22) : rand(w - 44 - 6, w - 30);
      }
      var top = (i + 0.5) / kinds.length * h * 0.9 + rand(-20, 20);
      html += '<svg class="fl" style="left:' + left.toFixed(0) + 'px;top:' + top.toFixed(0) + 'px;width:' + size.toFixed(0) + 'px;height:' + size.toFixed(0) +
        'px;--dur:' + rand(5, 9).toFixed(1) + 's;--del:-' + rand(0, 6).toFixed(1) + 's;--rot:' + rand(4, 14).toFixed(0) + 'deg;--dx:' + rand(-18, 18).toFixed(0) + 'px">' +
        '<use href="#i-' + k + '"/></svg>';
    });
    host.innerHTML = html;
  }

  /* ================= Canvas sizing ================= */
  var bg = $('#bg'), bctx = bg.getContext('2d');
  var fx = $('#fx'), fctx = fx.getContext('2d');
  var W = 0, H = 0, dpr = 1;
  function sizeCanvases() {
    W = window.innerWidth; H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    [[bg, bctx], [fx, fctx]].forEach(function (p) {
      p[0].width = Math.round(W * dpr); p[0].height = Math.round(H * dpr);
      p[1].setTransform(dpr, 0, 0, dpr, 0, 0);
    });
  }

  /* ================= Background: twinkling stars + golden particles ================= */
  var stars = [], motes = [], sprite = document.createElement('canvas');
  (function makeSprite() {
    sprite.width = sprite.height = 32;
    var c = sprite.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,240,180,1)'); g.addColorStop(.35, 'rgba(246,215,122,.7)'); g.addColorStop(1, 'rgba(232,184,74,0)');
    c.fillStyle = g; c.fillRect(0, 0, 32, 32);
  })();
  function seedBg() {
    var ns = isMobile ? 45 : 90, nm = isMobile ? 22 : 46;
    stars = []; motes = [];
    for (var i = 0; i < ns; i++) stars.push({ x: rand(0, W), y: rand(0, H), r: rand(.4, 1.5), ph: rand(0, 6.28), sp: rand(.6, 2.2), big: i < 8 });
    for (var j = 0; j < nm; j++) motes.push({ x: rand(0, W), y: rand(0, H), s: rand(5, 14), vy: rand(.12, .4), ph: rand(0, 6.28), a: rand(.35, .9) });
  }
  function drawBg(t) {
    bctx.clearRect(0, 0, W, H);
    var i, s, a;
    for (i = 0; i < stars.length; i++) {
      s = stars[i];
      a = reduced ? .6 : .35 + .65 * (.5 + .5 * Math.sin(t * .001 * s.sp + s.ph));
      bctx.globalAlpha = a; bctx.fillStyle = '#fff6e2';
      if (s.big) {
        var L = 4 + 3 * a;
        bctx.fillRect(s.x - L, s.y - .5, L * 2, 1); bctx.fillRect(s.x - .5, s.y - L, 1, L * 2);
      }
      bctx.beginPath(); bctx.arc(s.x, s.y, s.r, 0, 6.283); bctx.fill();
    }
    for (i = 0; i < motes.length; i++) {
      s = motes[i];
      if (!reduced) { s.y -= s.vy; s.x += Math.sin(t * .0007 + s.ph) * .25; if (s.y < -20) { s.y = H + 20; s.x = rand(0, W); } }
      bctx.globalAlpha = s.a * (reduced ? .7 : .6 + .4 * Math.sin(t * .002 + s.ph));
      bctx.drawImage(sprite, s.x - s.s / 2, s.y - s.s / 2, s.s, s.s);
    }
    bctx.globalAlpha = 1;
  }
  var bgRaf = 0;
  function bgLoop(t) { if (!document.hidden) drawBg(t); bgRaf = requestAnimationFrame(bgLoop); }

  /* ================= FX engine: sparks, confetti, stars, fireworks ================= */
  var parts = [], fxRunning = false, lastT = 0;
  var MAXP = isMobile ? 430 : 720, MAXC = isMobile ? 120 : 220, nConf = 0;
  var confettiCols = ['#e22a3d', '#ff5a6b', '#f6d77a', '#e8b84a', '#2fb36f', '#7be0a8', '#fff6e2', '#43a8ff', '#ff5fb0'];
  var goldCols = ['#fff0b8', '#f6d77a', '#e8b84a', '#ffd24a', '#fff6e2'];
  var fwSets = [['#ff3b4e', '#ff8a95'], ['#ffd24a', '#fff0b8'], ['#37d67a', '#b4f2cf'], ['#43a8ff', '#b5dcff'], ['#ff5fb0', '#ffc2e0'], ['#fff6e2', '#f6d77a']];

  function add(p) {
    if (p.t === 'confetti') { if (nConf >= MAXC) return; nConf++; }
    else if (p.t === 'rocket') { parts.push(p); return; }   // rockets are never dropped
    if (parts.length < MAXP) parts.push(p);
  }
  function starPath(c, r) {
    c.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r;
      if (i) c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    c.closePath();
  }
  function startFx() { if (!fxRunning) { fxRunning = true; lastT = performance.now(); requestAnimationFrame(fxStep); } }

  function explode(x, y, set, n) {
    for (var i = 0; i < n; i++) {
      var a = (i / n) * 6.283 + rand(-.08, .08), sp = rand(2.2, 5.6) * (i % 3 === 0 ? .6 : 1);
      add({ t: 's', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: rand(60, 100), size: rand(2, 3.4), col: pick(set), drag: .978, grav: .035, add: true });
    }
    for (var k = 0; k < 6; k++) add({ t: 'star', x: x, y: y, vx: rand(-2.4, 2.4), vy: rand(-2.4, 1), life: 0, max: rand(60, 90), size: rand(5, 8), col: set[1], rot: rand(0, 6), vr: rand(-.1, .1), drag: .98, grav: .03, add: true });
  }

  function fxStep(t) {
    var dt = Math.min(2.2, (t - lastT) / 16.67); lastT = t;
    fctx.clearRect(0, 0, W, H);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i], dead = false;
      p.life += dt;
      if (p.t === 'rocket') {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .012 * dt;
        if (p.life % 2 < dt) add({ t: 's', x: p.x, y: p.y, vx: rand(-.3, .3), vy: rand(.2, .8), life: 0, max: 22, size: 1.4, col: '#ffe9a0', drag: .96, grav: .01, add: true });
        if (p.y <= p.ty || p.vy > -.8) { explode(p.x, p.y, p.set, isMobile ? 56 : 80); dead = true; }
        else { fctx.globalCompositeOperation = 'lighter'; fctx.globalAlpha = 1; fctx.fillStyle = '#fff3c0'; fctx.beginPath(); fctx.arc(p.x, p.y, 2.2, 0, 6.283); fctx.fill(); }
      } else if (p.t === 'confetti') {
        p.vx *= Math.pow(p.drag, dt); p.vy += p.grav * dt; if (p.vy > p.term) p.vy = p.term;
        p.ph += .1 * dt; p.x += (p.vx + Math.sin(p.ph) * .7) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        if (p.y > H + 20) { dead = true; nConf--; }
        else {
          fctx.globalCompositeOperation = 'source-over'; fctx.globalAlpha = 1; fctx.fillStyle = p.col;
          fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.rot); fctx.scale(1, Math.cos(p.ph * 1.3));
          fctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); fctx.restore();
        }
      } else {
        p.vx *= Math.pow(p.drag, dt); p.vy = p.vy * Math.pow(p.drag, dt) + p.grav * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        var k = p.life / p.max;
        if (k >= 1) dead = true;
        else {
          var al = k < .15 ? k / .15 : 1 - Math.pow((k - .15) / .85, 1.4);
          fctx.globalCompositeOperation = p.add ? 'lighter' : 'source-over'; fctx.globalAlpha = Math.max(0, al); fctx.fillStyle = p.col;
          if (p.t === 'star') {
            p.rot += p.vr * dt; fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.rot); starPath(fctx, p.size * (.6 + .4 * al)); fctx.fill(); fctx.restore();
          } else {
            var rr = p.size * (.5 + .5 * al);
            if (p.add && p.size > 1.9) { fctx.globalAlpha = Math.max(0, al) * .12; fctx.beginPath(); fctx.arc(p.x, p.y, rr * 2.6, 0, 6.283); fctx.fill(); fctx.globalAlpha = Math.max(0, al); }
            fctx.beginPath(); fctx.arc(p.x, p.y, rr, 0, 6.283); fctx.fill();
          }
        }
      }
      if (dead) { parts[i] = parts[parts.length - 1]; parts.pop(); }
    }
    fctx.globalAlpha = 1; fctx.globalCompositeOperation = 'source-over';
    if (parts.length) requestAnimationFrame(fxStep);
    else { fxRunning = false; nConf = 0; fctx.clearRect(0, 0, W, H); }
  }

  function centerOf(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }

  function sparkBurst(x, y, n, spread) {
    if (reduced) return;
    n = isMobile ? Math.round(n * .7) : n;
    for (var i = 0; i < n; i++) {
      var a = rand(0, 6.283), sp = rand(1.5, 7) * (spread || 1);
      add({ t: 's', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.2, life: 0, max: rand(45, 95), size: rand(1.4, 3.4), col: pick(goldCols), drag: .965, grav: .06, add: true });
    }
    for (var j = 0; j < 8; j++) {
      var b = rand(0, 6.283), s2 = rand(1.5, 5);
      add({ t: 'star', x: x, y: y, vx: Math.cos(b) * s2, vy: Math.sin(b) * s2 - 1.5, life: 0, max: rand(55, 90), size: rand(5, 10), col: pick(goldCols), rot: rand(0, 6), vr: rand(-.12, .12), drag: .97, grav: .05, add: true });
    }
    startFx();
  }

  function confettiRain(count, ms) {
    if (reduced) return;
    count = isMobile ? Math.round(count * .6) : count;
    var batches = 12, per = Math.ceil(count / batches);
    for (var b = 0; b < batches; b++) {
      setTimeout(function () {
        for (var i = 0; i < per; i++) {
          add({ t: 'confetti', x: rand(0, W), y: rand(-30, -6), vx: rand(-.8, .8), vy: rand(1, 3), grav: .02, term: rand(2.2, 3.8), drag: .99, ph: rand(0, 6.28), rot: rand(0, 6.28), vr: rand(-.15, .15), w: rand(6, 11), h: rand(3, 6), col: pick(confettiCols), life: 0, max: 9999 });
        }
        startFx();
      }, b * (ms / batches));
    }
  }
  function confettiCannon(x, y, n) {
    if (reduced) return;
    n = isMobile ? Math.round(n * .6) : n;
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + rand(-1.1, 1.1), sp = rand(4, 11);
      add({ t: 'confetti', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, grav: .22, term: rand(2.2, 3.6), drag: .965, ph: rand(0, 6.28), rot: rand(0, 6.28), vr: rand(-.2, .2), w: rand(6, 11), h: rand(3, 6), col: pick(confettiCols), life: 0, max: 9999 });
    }
    startFx();
  }
  function starShower(n, ms) {
    if (reduced) return;
    for (var i = 0; i < n; i++) {
      setTimeout(function () {
        add({ t: 'star', x: rand(0, W), y: rand(-20, H * .25), vx: rand(-.6, .6), vy: rand(.6, 1.6), life: 0, max: rand(110, 170), size: rand(8, 15), col: pick(goldCols), rot: rand(0, 6), vr: rand(-.05, .05), drag: .995, grav: .004, add: true });
        startFx();
      }, rand(0, ms));
    }
  }
  function fireworks(shows, gap) {
    if (reduced) return;
    for (var i = 0; i < shows; i++) {
      setTimeout(function () {
        var x = rand(W * .15, W * .85);
        add({ t: 'rocket', x: x, y: H + 10, vx: rand(-.4, .4), vy: -rand(8, 11), ty: rand(H * .14, H * .42), life: 0, set: pick(fwSets) });
        startFx();
      }, i * gap + rand(0, 200));
    }
  }

  /* ================= Video ================= */
  var vid = $('#vid'), vsound = $('#vsound'), vicon = $('#vsound-icon'), vplay = $('#vplay');
  var autoMuted = false;
  function soundUI() {
    var on = !vid.muted;
    vsound.classList.toggle('unmuted', on);
    vsound.classList.toggle('needs', !on && autoMuted);
    vicon.textContent = on ? '🔊' : '🔇';
    vsound.setAttribute('aria-label', on ? 'Mute video' : 'Unmute video');
  }
  function playUI() { vplay.textContent = vid.paused ? '▶' : '⏸'; vplay.setAttribute('aria-label', vid.paused ? 'Play video' : 'Pause video'); }
  function startVideo() {
    vid.muted = false; vid.volume = 1;
    var p = vid.play();
    var fallback = function () { autoMuted = true; vid.muted = true; var q = vid.play(); if (q && q.catch) q.catch(function () {}); soundUI(); };
    if (p && p.then) p.then(soundUI, fallback); else soundUI();
  }
  vsound.addEventListener('click', function () {
    autoMuted = false; vid.muted = !vid.muted;
    if (vid.paused) { var q = vid.play(); if (q && q.catch) q.catch(function () {}); }
    soundUI();
  });
  vplay.addEventListener('click', function () {
    if (vid.paused) { var q = vid.play(); if (q && q.catch) q.catch(function () {}); } else vid.pause();
  });
  vid.addEventListener('play', playUI); vid.addEventListener('pause', playUI);

  var music = $('#bg-music'), musicToggle = $('#music-toggle'), musicIcon = $('#music-icon');
  function updateMusicUI() {
    var playing = !music.paused;
    musicIcon.textContent = playing ? 'Ⅱ' : '▶';
    musicToggle.classList.toggle('is-playing', playing);
    musicToggle.setAttribute('aria-label', playing ? 'Pause background music' : 'Play background music');
  }
  function playMusic() {
    var p = music.play();
    if (p && p.catch) p.catch(function () {});
  }
  musicToggle.addEventListener('click', function () {
    if (music.paused) playMusic(); else music.pause();
  });
  music.addEventListener('play', updateMusicUI);
  music.addEventListener('pause', updateMusicUI);

  // Browsers only allow sound after a tap, so the first tap anywhere turns it on.
  function firstGesture(e) {
    if (e.target && e.target.closest && e.target.closest('#vsound, #vplay')) { cleanup(); return; }
    playMusic();
    if (autoMuted && vid.muted) { vid.muted = false; autoMuted = false; var q = vid.play(); if (q && q.catch) q.catch(function () {}); soundUI(); }
    cleanup();
  }
  function cleanup() { ['pointerup', 'keydown', 'touchend'].forEach(function (n) { document.removeEventListener(n, firstGesture, true); }); }
  ['pointerup', 'keydown', 'touchend'].forEach(function (n) { document.addEventListener(n, firstGesture, true); });

  /* ================= Toast ================= */
  var toastEl = $('#toast'), toastT = 0;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2800);
  }

  /* ================= Gift sequence ================= */
  var gift = $('#gift'), zone = $('#giftzone'), reveal = $('#reveal'), opened = false;
  function smoothTo(el, block) { try { el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: block || 'center' }); } catch (e) { el.scrollIntoView(); } }

  function showScreen(name) {
    var screens = document.querySelectorAll('[data-screen]');
    screens.forEach(function (screen) {
      var active = screen.dataset.screen === name;
      screen.hidden = !active;
      screen.classList.toggle('is-active', active);
    });
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }

  $('#btn-video-next').addEventListener('click', function () {
    showScreen('gift');
    if (location.hash !== '#gift') location.hash = 'gift';
  });

  gift.addEventListener('click', async function () {
    if (opened) return; opened = true; gift.disabled = true;
    gift.classList.add('is-shaking');                    // 2. shakes when clicked
    await wait(760);
    gift.classList.remove('is-shaking'); gift.classList.add('is-ribbon');   // 3. ribbon opens
    await wait(560);
    gift.classList.add('is-open');                       // 4. lid flies upward
    var c = centerOf(gift);
    sparkBurst(c.x, c.y - 10, 90, 1.1);                  // 5. golden particles burst out
    confettiCannon(c.x, c.y - 20, 70);
    await wait(450);
    confettiRain(150, 2600);                             // 6. confetti falls
    await wait(300);
    reveal.hidden = false; void reveal.offsetWidth; reveal.classList.add('show');   // 7. big text
    zone.classList.add('opened');
    await wait(500);
    smoothTo(reveal, 'center');
  });

  /* ================= Buttons ================= */
  var btnYes = $('#btn-yes'), btnNo = $('#btn-no'), funny = $('#funny'), qrzone = $('#qrzone'), qrcard = $('#qrcard');
  var lines = [
    'Sige po, noted with thanks. HAHAHA!',
    'Baka may sukli pa sa wallet? 😭',
    'Okay lang po, bawi na lang sa New Year!',
    'Blessings na lang muna. 😂',
    'Walang problema po! Prayers are also accepted. 🙏',
    'Sige, ililista ko na lang sa “Utang na Loob 2027”. 📒',
    'Aray ko po! Pero Pasko pa rin naman. 🎄',
    'Ay sayang. Pero love pa rin kita, ha! ❤️',
    'Wala man pamasko, may Noche Buena naman sana? 🍖😂',
    'Hmp! Joke lang po. Merry Christmas pa rin! 😆',
  ];
  var bag = [], lastLine = -1;
  function nextLine() {
    if (!bag.length) { bag = lines.map(function (_, i) { return i; }).sort(function () { return Math.random() - .5; }); if (bag[bag.length - 1] === lastLine) bag.unshift(bag.pop()); }
    lastLine = bag.pop(); return lines[lastLine];
  }
  btnNo.addEventListener('click', function () {
    funny.classList.remove('pop'); void funny.offsetWidth;
    funny.textContent = nextLine(); funny.classList.add('pop');
    btnNo.classList.remove('nudge'); void btnNo.offsetWidth; btnNo.classList.add('nudge');
  });

  btnYes.addEventListener('click', function () {
    funny.textContent = ''; funny.classList.remove('pop');
    var b = centerOf(btnYes);
    sparkBurst(b.x, b.y, 50, .9);
    showScreen('qr');
    if (location.hash !== '#qr') location.hash = 'qr';
    void qrzone.offsetWidth;
    qrzone.classList.add('in');
    setTimeout(function () { var c = centerOf(qrcard); sparkBurst(c.x, c.y, 80, 1.2); }, reduced ? 0 : 700);
  });

  $('#btn-thanks').addEventListener('click', function () {
    var fin = $('#finale');
    showScreen('finale');
    if (location.hash !== '#finale') location.hash = 'finale';
    void fin.offsetWidth; fin.classList.add('show');   // 8. grand finale
    fireworks(7, 650);
    confettiRain(190, 3000);
    starShower(14, 4000);
    var c = centerOf($('#btn-thanks'));
    confettiCannon(c.x, c.y, 60);
  });

  /* ================= Share ================= */
  $('#btn-share').addEventListener('click', async function () {
    var url = SHARE_URL || location.href.split('#')[0];
    var data = { title: 'Online Pamasko', text: 'NAMAMASKO POOOO!!! 🎄😂 Tingnan mo ‘to:', url: url };
    try { if (navigator.share) { await navigator.share(data); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(data.text + ' ' + url); toast('Na-copy na ang link! I-paste sa GC 📋'); return; } catch (e2) {}
    try {
      var ta = document.createElement('textarea'); ta.value = url; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); document.body.removeChild(ta);
      if (ok) { toast('Na-copy na ang link! I-paste sa GC 📋'); return; }
    } catch (e3) {}
    toast(url);
  });

  /* ================= Boot ================= */
  buildLights(); sizeCanvases(); seedBg(); buildFloaters();
  if (reduced) drawBg(0); else bgRaf = requestAnimationFrame(bgLoop);
  startVideo(); playUI();

  function readHashScreen() {
    var name = location.hash.replace(/^#/, '');
    showScreen(['gift', 'qr', 'finale'].indexOf(name) >= 0 ? name : 'video');
  }
  window.addEventListener('hashchange', readHashScreen);
  readHashScreen();

  var rT = 0;
  window.addEventListener('resize', function () {
    clearTimeout(rT);
    rT = setTimeout(function () {
      sizeCanvases(); seedBg(); if (reduced) drawBg(0);
      if (Math.abs(window.innerWidth - lightsW) > 30) { buildLights(); buildFloaters(); }
    }, 200);
  });
  window.__fx = { count: function () { return parts.length; } };
})();
