/* ============================================================
   STRANGER THINGS THEME — INTERACTIONS
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 1. Floating ash particles ---------- */
  function initParticles() {
    var canvas = document.getElementById('particles');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var particles = [];
    var count = window.innerWidth < 700 ? 45 : 90;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    function makeParticle(randomY) {
      return {
        x: Math.random() * window.innerWidth,
        y: randomY ? Math.random() * window.innerHeight : window.innerHeight + 10,
        r: Math.random() * 1.8 + 0.4,
        vy: -(Math.random() * 0.45 + 0.12),
        vx: (Math.random() - 0.5) * 0.25,
        a: Math.random() * 0.5 + 0.12,
        red: Math.random() < 0.16,
        phase: Math.random() * Math.PI * 2
      };
    }
    function init() {
      particles = [];
      for (var i = 0; i < count; i++) particles.push(makeParticle(true));
    }
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.phase) * 0.15;
        p.phase += 0.01;
        if (p.y < -10) particles[i] = makeParticle(false);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.red
          ? 'rgba(229,9,20,' + p.a + ')'
          : 'rgba(201,182,182,' + p.a + ')';
        if (p.red) { ctx.shadowBlur = 8; ctx.shadowColor = '#e50914'; }
        else { ctx.shadowBlur = 0; }
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      requestAnimationFrame(draw);
    }
    resize(); init(); draw();
    window.addEventListener('resize', function () { resize(); init(); });
  }

  /* ---------- 2. Typewriter ---------- */
  function initTypewriter() {
    var el = document.querySelector('[data-type]');
    if (!el) return;
    var text = el.getAttribute('data-type');
    var speed = parseInt(el.getAttribute('data-speed') || '55', 10);
    el.innerHTML = '<span class="typed-text"></span><span class="typed-cursor">_</span>';
    var target = el.querySelector('.typed-text');
    var i = 0;
    function type() {
      if (i <= text.length) {
        target.textContent = text.slice(0, i);
        i++;
        setTimeout(type, speed);
      }
    }
    setTimeout(type, 600);
  }

  /* ---------- 3. Scroll reveal ---------- */
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (e) { e.classList.add('show'); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { obs.observe(el); });
  }

  /* ---------- 4. Skill bars ---------- */
  function initSkills() {
    var bars = document.querySelectorAll('.skill-fill[data-level], .pm-fill[data-level]');
    if (!bars.length) return;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.width = entry.target.getAttribute('data-level') + '%';
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    bars.forEach(function (b) { obs.observe(b); });
  }

  /* ---------- 5. Active nav highlighting ---------- */
  function initNav() {
    var links = document.querySelectorAll('.nav-links a');
    var path = window.location.pathname.split('/').pop() || 'index.html';
    links.forEach(function (a) {
      var href = a.getAttribute('href').split('/').pop();
      if (href === path) a.classList.add('active');
    });
    // mobile toggle
    var toggle = document.querySelector('.nav-toggle');
    var menu = document.querySelector('.nav-links');
    if (toggle && menu) {
      toggle.addEventListener('click', function () { menu.classList.toggle('open'); });
      menu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () { menu.classList.remove('open'); });
      });
    }
  }

  /* ---------- 6. Background music ---------- */
  var music = null;
  var musicOn = false;
  var MUSIC_KEY = 'st_music_on';

  function initMusic() {
    var btn = document.getElementById('musicToggle');
    if (!btn) return;

    // Create a single looping audio element
    music = new Audio('assets/audio/bgm-sunshine.mp3');
    music.loop = true;
    music.volume = 0.35;
    music.preload = 'none';

    // Restore desired state from previous page (best effort; autoplay may be blocked)
    var saved;
    try { saved = sessionStorage.getItem(MUSIC_KEY); } catch (e) {}
    if (saved === '1') {
      musicOn = true;
      tryPlay();
    } else {
      musicOn = false;
      updateBtn();
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleMusic();
    });
  }

  function tryPlay() {
    if (!music) return;
    var p = music.play();
    if (p && typeof p.catch === 'function') {
      p.then(function () { musicOn = true; updateBtn(); })
       .catch(function () { musicOn = false; updateBtn(); });
    } else {
      musicOn = true; updateBtn();
    }
  }

  function toggleMusic() {
    if (musicOn) {
      music.pause();
      musicOn = false;
      try { sessionStorage.setItem(MUSIC_KEY, '0'); } catch (e) {}
      updateBtn();
    } else {
      try { sessionStorage.setItem(MUSIC_KEY, '1'); } catch (e) {}
      tryPlay();
    }
  }

  function startMusicOnEnter() {
    // Called from the intro gate click (a valid user gesture for autoplay)
    if (musicOn) return;
    try { sessionStorage.setItem(MUSIC_KEY, '1'); } catch (e) {}
    tryPlay();
  }

  function updateBtn() {
    var btn = document.getElementById('musicToggle');
    if (!btn) return;
    if (musicOn) {
      btn.classList.add('playing');
      btn.innerHTML = '<span class="music-icon">&#9835;</span>';
      btn.setAttribute('aria-label', '关闭背景音乐');
      btn.title = '背景音乐播放中 · 点击关闭';
    } else {
      btn.classList.remove('playing');
      btn.innerHTML = '<span class="music-icon">&#9834;</span>';
      btn.setAttribute('aria-label', '开启背景音乐');
      btn.title = '点击开启背景音乐';
    }
  }

  /* ---------- 7. Intro gate: click logo to enter ---------- */
  function initGate() {
    var gate = document.getElementById('introGate');
    if (!gate) return;
    var entered = false;
    function enter() {
      if (entered) return;
      entered = true;
      // zap sound via WebAudio (no external file needed)
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          var ctx = new AC();
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(90, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 0.18);
          gain.gain.setValueAtTime(0.0001, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(); osc.stop(ctx.currentTime + 0.55);
        }
      } catch (e) {}
      // start background music on this user gesture
      startMusicOnEnter();
      // cinematic flash-white dive, then reveal the site
      gate.classList.add('entering');
      setTimeout(function () {
        gate.classList.add('hidden');
        document.body.style.overflow = '';
      }, 520);
    }
    gate.addEventListener('click', function (e) {
      // let links (e.g. 前情提要) navigate without entering the world
      if (e.target.closest && e.target.closest('a')) return;
      enter();
    });
    document.body.style.overflow = 'hidden';
  }

  /* ---------- 7. Alphabet lights: click a letter to light it up ---------- */
  function initAlphabet() {
    var wrap = document.getElementById('alphabetWrap');
    if (!wrap) return;
    var letters = wrap.querySelectorAll('.alpha-key');
    var msg = document.getElementById('alphaMsg');
    var resetBtn = document.getElementById('alphaReset');
    var colors = ['#ff3b30', '#ffd24a', '#34d35a', '#3aa0ff', '#b06cff', '#ff8a3d'];
    var litOrder = []; // 按点击顺序记录点亮的字母
    // assign a string-light color to each key deterministically
    letters.forEach(function (key, i) {
      key.style.setProperty('--bulb', colors[i % colors.length]);
      key.addEventListener('click', function () {
        var letter = key.getAttribute('data-letter');
        if (key.classList.toggle('lit')) {
          litOrder.push(letter);
        } else {
          var idx = litOrder.indexOf(letter);
          if (idx !== -1) litOrder.splice(idx, 1);
        }
        updateMsg();
      });
    });
    function updateMsg() {
      if (!msg) return;
      var base = msg.getAttribute('data-base') || '';
      msg.innerHTML = litOrder.length
        ? base + ' <b>' + litOrder.join(' · ') + '</b>'
        : base;
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        letters.forEach(function (k) { k.classList.remove('lit'); });
        litOrder.length = 0;
        if (msg) { msg.classList.remove('flash'); void msg.offsetWidth; }
        updateMsg();
      });
    }
    updateMsg();
  }

  /* ---------- 8. Click glow: click anywhere to emit a glow ---------- */
  function initClickGlow() {
    var last = 0;
    document.addEventListener('click', function (e) {
      // skip clicks on the intro gate (it has its own transition)
      if (e.target.closest && e.target.closest('#introGate')) return;
      var now = Date.now();
      if (now - last < 60) return; // lightweight throttle
      last = now;
      var glow = document.createElement('div');
      glow.className = 'click-glow';
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
      document.body.appendChild(glow);
      setTimeout(function () { if (glow.parentNode) glow.parentNode.removeChild(glow); }, 950);
    }, true);
  }

  document.addEventListener('DOMContentLoaded', function () {
    initParticles();
    initTypewriter();
    initReveal();
    initSkills();
    initNav();
    initMusic();
    initGate();
    initAlphabet();
    initClickGlow();
  });
})();
