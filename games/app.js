/* 互动游戏馆逻辑：读取 data/games-catalog.json，支持站内嵌入试玩与全屏独立打开 */
(function () {
  'use strict';

  var ROOT = document.getElementById('games-root');
  var state = { data: null, query: '', playing: null };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function render() {
    var d = state.data;
    if (!d) return;

    if (state.playing) {
      var g = state.playing;
      ROOT.innerHTML =
        '<div class="player-bar">' +
        '<div><strong>' + esc(g.titleZh) + '</strong> <span style="opacity:0.75;font-size:13px">(' + esc(g.titleEn) + ' · ' + esc(g.subject) + ')</span></div>' +
        '<div style="display:flex;gap:8px">' +
        '<a class="game-btn sec" style="flex:none;padding:5px 12px" href="' + esc(g.playPath) + '" target="_blank" rel="noopener">新标签全屏 ↗</a>' +
        '<button type="button" id="back-games" class="game-btn" style="flex:none;padding:5px 12px">← 返回游戏馆</button>' +
        '</div></div>' +
        '<iframe class="player-frame" src="' + esc(g.playPath) + '" title="' + esc(g.titleZh) + '" allow="autoplay; fullscreen"></iframe>';
      document.getElementById('back-games').addEventListener('click', function () {
        state.playing = null;
        history.replaceState(null, '', './');
        render();
      });
      return;
    }

    var q = state.query.trim().toLowerCase();
    var list = (d.games || []).filter(function (g) {
      if (!q) return true;
      return (g.titleZh + ' ' + g.titleEn + ' ' + g.subject + ' ' + g.goalZh).toLowerCase().indexOf(q) >= 0;
    });

    var html = [];
    html.push('<section class="games-hero">');
    html.push('<h1>把知识点做成能玩的小游戏（Game-Anything 精选 16 款）</h1>');
    html.push('<p>「想学什么，就玩什么」——涵盖电路、排序算法、化学配平、孟德尔遗传、桁架力学、轨道力学、汉字六书、气象锋面、货币政策等 16 款完整可玩 HTML5 游戏，无需安装，点开即玩。</p>');
    html.push('<div class="games-credit">开源致谢：<a href="https://github.com/HKUDS/Game-Anything" target="_blank" rel="noopener">HKUDS/Game-Anything</a>（MIT License）</div>');
    html.push('</section>');

    html.push('<div class="games-toolbar">');
    html.push('<div style="font-size:14px;color:#475569">共 <strong>' + list.length + '</strong> 款纯静态离线可玩游戏</div>');
    html.push('<input id="games-q" class="games-search" type="search" placeholder="搜索学科或知识点，如 电路、排序、化学…" value="' + esc(state.query) + '">');
    html.push('</div>');

    html.push('<div class="games-grid">');
    list.forEach(function (g) {
      html.push('<article class="game-card" style="--g-color:' + esc(g.color) + '">');
      html.push('<div class="game-top"><span class="game-subj">' + esc(g.subject) + '</span><span class="game-time">' + esc(g.minutes) + '</span></div>');
      html.push('<h3>' + esc(g.titleZh) + '</h3>');
      html.push('<div class="game-en">' + esc(g.titleEn) + '</div>');
      html.push('<p class="game-goal">' + esc(g.goalZh) + '</p>');
      html.push('<div class="game-actions">');
      html.push('<button type="button" class="game-btn" data-play="' + esc(g.id) + '">立即开玩</button>');
      html.push('<a class="game-btn sec" href="' + esc(g.playPath) + '" target="_blank" rel="noopener">全屏 ↗</a>');
      html.push('</div></article>');
    });
    html.push('</div>');

    ROOT.innerHTML = html.join('');

    var qEl = document.getElementById('games-q');
    if (qEl) {
      qEl.addEventListener('input', function () {
        state.query = qEl.value;
        render();
        var nq = document.getElementById('games-q');
        if (nq) { nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length); }
      });
    }
    ROOT.querySelectorAll('[data-play]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-play');
        state.playing = (d.games || []).find(function (x) { return x.id === id; }) || null;
        if (state.playing) history.replaceState(null, '', '#' + encodeURIComponent(id));
        render();
      });
    });
  }

  fetch('../data/games-catalog.json')
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (d) {
      state.data = d;
      var h = window.location.hash.replace(/^#/, '');
      if (h) state.playing = (d.games || []).find(function (x) { return x.id === decodeURIComponent(h); }) || null;
      render();
    })
    .catch(function (err) {
      ROOT.innerHTML = '<div class="games-loading">加载失败：' + esc(err.message) + '</div>';
    });
})();
