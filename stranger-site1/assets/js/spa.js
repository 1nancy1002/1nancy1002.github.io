/* ============================================================
   SPA ROUTER — 单文件多页面 hash 路由
   ============================================================ */
(function () {
  'use strict';

  var ENTERED_KEY = 'st_entered';
  var pages = [];
  var navLinks = [];
  var gate = null;

  function currentId() {
    var h = (window.location.hash || '').replace(/^#/, '');
    if (h.indexOf('p-') === 0) h = h.slice(2);
    if (!h || h === 'portal') h = 'home';
    return h;
  }

  function hasEntered() {
    try { return sessionStorage.getItem(ENTERED_KEY) === '1'; } catch (e) { return false; }
  }
  function markEntered() {
    try { sessionStorage.setItem(ENTERED_KEY, '1'); } catch (e) {}
  }

  function hideGate() {
    if (!gate) return;
    gate.classList.add('hidden');
    gate.style.display = 'none';
    document.body.style.overflow = '';
  }

  function showGate() {
    if (!gate) return;
    if (hasEntered()) { hideGate(); return; }
    gate.style.display = '';
    gate.classList.remove('hidden', 'entering');
    document.body.style.overflow = 'hidden';
  }

  // 重新触发本页的 reveal / 能力条动画
  function refreshEffects(page) {
    var els = page.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('show');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });
      els.forEach(function (el) { obs.observe(el); });
    } else {
      els.forEach(function (el) { el.classList.add('show'); });
    }
    var bars = page.querySelectorAll('.pm-fill[data-level], .skill-fill[data-level]');
    if (bars.length && 'IntersectionObserver' in window) {
      var obs2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            el.style.width = '0%';
            var lvl = el.getAttribute('data-level') + '%';
            setTimeout(function () { el.style.width = lvl; }, 60);
            obs2.unobserve(el);
          }
        });
      }, { threshold: 0.3 });
      bars.forEach(function (b) { obs2.observe(b); });
    }
  }

  function route() {
    var rawHash = (window.location.hash || '').replace(/^#/, '');
    // 首页内的 #portal 锚点：保持在首页并滚动到该区块
    if (rawHash === 'portal') {
      var home = document.getElementById('p-home');
      if (home) {
        pages.forEach(function (p) { p.classList.remove('active'); p.style.display = 'none'; });
        home.classList.add('active'); home.style.display = 'block';
        navLinks.forEach(function (a) {
          if (a.getAttribute('data-nav') === 'home') a.classList.add('active');
          else a.classList.remove('active');
        });
        showGate();
        var portal = document.getElementById('portal');
        setTimeout(function () {
          if (portal) portal.scrollIntoView({ behavior: 'smooth' });
        }, 60);
        return;
      }
    }
    var id = currentId();
    var target = document.getElementById('p-' + id);
    if (!target) { id = 'home'; target = document.getElementById('p-home'); }
    if (!target) return;

    pages.forEach(function (p) { p.classList.remove('active'); p.style.display = 'none'; });
    target.classList.add('active');
    target.style.display = 'block';

    // 导航高亮
    navLinks.forEach(function (a) {
      if (a.getAttribute('data-nav') === id) a.classList.add('active');
      else a.classList.remove('active');
    });

    // 进入门：只有首页可能需要；其它页一律隐藏
    if (id === 'home') showGate(); else hideGate();

    window.scrollTo(0, 0);
    refreshEffects(target);

    // 关闭移动端菜单
    var menu = document.querySelector('.nav-links');
    if (menu) menu.classList.remove('open');
  }

  function init() {
    pages = Array.prototype.slice.call(document.querySelectorAll('.page'));
    navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
    gate = document.getElementById('introGate');

    // 首页打字机：main.js 已在 DOMContentLoaded 初始化，这里不重复
    // 隐藏所有页，再由路由显示当前页
    pages.forEach(function (p) { p.style.display = 'none'; });

    window.addEventListener('hashchange', route);
    route();

    // 进入门点击：进入首页（与 main.js 的 gate 动画并存，这里负责跳转与标记）
    if (gate) {
      gate.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('a')) return; // 前情提要链接单独处理
        markEntered();
        // main.js 会播放进入动画；这里延时隐藏并保留 hash 为首页
        setTimeout(function () {
          hideGate();
          if (currentId() !== 'home') window.location.hash = '#p-home';
        }, 520);
      }, false);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
