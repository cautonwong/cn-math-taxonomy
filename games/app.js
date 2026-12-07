/* 互动游戏馆逻辑：读取 data/games-catalog.json，支持站内嵌入试玩与全屏独立打开 */
(function () {
  'use strict';

  var ROOT = document.getElementById('games-root');
  var state = { data: null, query: '', playing: null, lxyLocal: false };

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

    html.push('<section class="game-card" style="--g-color:#e11d48;margin-bottom:16px">');
    html.push('<div class="game-top"><span class="game-subj" style="background:#fff1f2;color:#be123c">英语词汇闯关 · 外部联动（Git源宝）</span><span class="game-time">' + (state.lxyLocal ? '● 本机 Docker 已挂载' : '支持本机 Docker 卷挂载 / 官方在线试玩') + '</span></div>');
    html.push('<h3>《刘晓艳行动》词汇闯关（内置中高考 / 四六级 / 考研词书）</h3>');
    html.push('<p class="game-goal">Godot 4 打造的英语刷词闯关游戏，支持导入自定义 CSV 词表——可在「<a href="../vocab/">词境</a>」板块一键导出高频微故事词表或牛津 3000 词表直接导入刷关！</p>');
    html.push('<div class="game-actions" style="max-width:560px">');
    if (state.lxyLocal) {
      html.push('<a class="game-btn" style="background:#0f766e;border-color:#0f766e" href="../liuxiaoyan/" target="_blank" rel="noopener">本机离线直玩 →</a>');
    }
    html.push('<a class="game-btn" style="background:#e11d48;border-color:#e11d48" href="https://gityuanbao.github.io/liuxiaoyan-action/" target="_blank" rel="noopener">官方免安装试玩 ↗</a>');
    html.push('<a class="game-btn sec" style="color:#be123c;border-color:#e11d48" href="https://www.bilibili.com/toy/liuxiaoyan-action/index.html" target="_blank" rel="noopener">B 站官方入口 ↗</a>');
    html.push('</div></section>');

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

  fetch('../liuxiaoyan/index.html', { method: 'HEAD' })
    .then(function (r) { if (r.ok) { state.lxyLocal = true; if (state.data) render(); } })
    .catch(function () { /* not mounted locally */ });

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
