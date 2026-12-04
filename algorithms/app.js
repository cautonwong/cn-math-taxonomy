/* 统治世界的十大算法交互逻辑：含本地掌握进度 + SHA-256 雪崩实验室 + 哈夫曼实时编码实验室 */
(function () {
  'use strict';

  var ROOT = document.getElementById('algo-root');
  var STORE_KEY = 'cnmAlgo.local.v1';
  var state = {
    data: null,
    selectedId: 'sorting',
    hashInput: 'Hello World',
    huffInput: 'ABRACADABRA'
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderRich(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  function readDone() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORE_KEY));
      return (raw && typeof raw === 'object' && raw.done) ? raw.done : {};
    } catch (e) {
      return {};
    }
  }

  function toggleDone(id) {
    var done = readDone();
    if (done[id]) delete done[id];
    else done[id] = new Date().toISOString();
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, done: done }));
    } catch (e) { /* ignore */ }
  }

  function buildHuffman(text) {
    if (!text) return { codes: {}, bits: 0, origBits: 0 };
    var freq = {};
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      freq[ch] = (freq[ch] || 0) + 1;
    }
    var nodes = Object.keys(freq).map(function (ch) { return { w: freq[ch], pairs: [[ch, '']] }; });
    if (nodes.length === 1) {
      nodes[0].pairs[0][1] = '0';
    }
    while (nodes.length > 1) {
      nodes.sort(function (a, b) { return a.w - b.w; });
      var lo = nodes.shift();
      var hi = nodes.shift();
      lo.pairs.forEach(function (p) { p[1] = '0' + p[1]; });
      hi.pairs.forEach(function (p) { p[1] = '1' + p[1]; });
      nodes.push({ w: lo.w + hi.w, pairs: lo.pairs.concat(hi.pairs) });
    }
    var codes = {};
    nodes[0].pairs.forEach(function (p) { codes[p[0]] = p[1]; });
    var bits = 0;
    for (var j = 0; j < text.length; j++) bits += codes[text[j]].length;
    return { codes: codes, bits: bits, origBits: text.length * 8 };
  }

  async function updateShaLab(text) {
    var outEl = document.getElementById('sha-lab-out');
    if (!outEl) return;
    try {
      if (window.crypto && window.crypto.subtle) {
        var enc = new TextEncoder().encode(text);
        var buf = await window.crypto.subtle.digest('SHA-256', enc);
        var hex = Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
        outEl.textContent = 'SHA-256: ' + hex;
      } else {
        outEl.textContent = '当前浏览器环境不支持 Web Crypto API（需 HTTPS 或 localhost）。';
      }
    } catch (e) {
      outEl.textContent = '计算失败：' + e.message;
    }
  }

  function render() {
    var d = state.data;
    if (!d) return;
    var algos = d.algorithms || [];
    var doneMap = readDone();
    var doneCount = Object.keys(doneMap).length;
    var cur = algos.find(function (a) { return a.id === state.selectedId; }) || algos[0];
    if (!cur) return;

    var html = [];
    html.push('<section class="algo-hero">');
    html.push('<div class="algo-hero-kicker">TOP 10 ALGORITHMS THAT RULE THE WORLD</div>');
    html.push('<h1>统治世界的十大算法 · 第一性原理精讲</h1>');
    html.push('<p>从 O(n log n) 排序、FFT、Dijkstra 导航、RSA 加密、SHA-256、因式分解、PageRank、PID 自控、哈夫曼压缩到随机数生成——拆透支撑现代文明的十大底层算法。</p>');
    html.push('<div class="algo-hero-stats">');
    html.push('<span class="algo-stat"><strong>10</strong>大传奇算法</span>');
    html.push('<span class="algo-stat"><strong>' + doneCount + ' / 10</strong>已吃透</span>');
    html.push('</div></section>');

    html.push('<div class="algo-layout">');
    html.push('<aside class="algo-nav" aria-label="十大算法目录">');
    algos.forEach(function (a) {
      var on = a.id === cur.id ? ' on' : '';
      var done = !!doneMap[a.id];
      html.push('<button type="button" class="algo-nav-item' + on + '" data-algo="' + esc(a.id) + '">');
      html.push('<span class="algo-rank-badge" style="background:' + esc(a.color) + '">' + a.rank + '</span>');
      html.push('<span class="algo-nav-text"><div class="algo-nav-name">' + esc(a.name) + '</div><div class="algo-nav-sub">' + esc(a.domain) + ' · ' + esc(a.complexity) + '</div></span>');
      html.push('<span class="algo-nav-tick">' + (done ? '✓' : '') + '</span>');
      html.push('</button>');
    });
    html.push('</aside>');

    var isDone = !!doneMap[cur.id];
    html.push('<article class="algo-detail" style="--algo-color:' + esc(cur.color) + '">');
    html.push('<div class="algo-detail-banner" style="background:linear-gradient(135deg,' + esc(cur.color) + ' 0%,#0f172a 100%)">');
    html.push('<div class="algo-banner-top"><span class="algo-meta-pill">#' + String(cur.rank).padStart(2, '0') + ' · ' + esc(cur.domain) + ' · ' + esc(cur.complexity) + '</span>');
    html.push('<button type="button" id="algo-done-btn" class="algo-done-btn' + (isDone ? ' done' : '') + '">' + (isDone ? '✓ 已吃透' : '标记已吃透') + '</button></div>');
    html.push('<h2>' + cur.rank + '. ' + esc(cur.name) + '</h2>');
    html.push('<div class="algo-detail-en">' + esc(cur.en) + '</div>');
    html.push('<p class="algo-detail-tag">' + esc(cur.tagline) + '</p>');
    html.push('</div>');

    html.push('<div class="algo-body">');
    html.push('<div class="why-card"><strong>为什么它能统治世界：</strong>' + renderRich(cur.whyRule) + '</div>');

    html.push('<h3 class="sec-h3">核心原理四步拆解</h3><div class="steps-grid">');
    (cur.steps || []).forEach(function (s, idx) {
      html.push('<div class="step-card"><span class="step-num">STEP 0' + (idx + 1) + '</span><div>' + renderRich(s) + '</div></div>');
    });
    html.push('</div>');

    html.push('<h3 class="sec-h3">费曼情景对话</h3>');
    (cur.dialogue || []).forEach(function (turn, idx) {
      var cls = idx % 2 === 0 ? 'stu' : 'tch';
      html.push('<div class="dlg-box ' + cls + '"><div class="dlg-spk">' + esc(turn.speaker) + '</div><div>' + renderRich(turn.text) + '</div></div>');
    });

    html.push('<div class="feynman-card">费曼一句话金句：' + renderRich(cur.feynmanQuote) + '</div>');

    html.push('<h3 class="sec-h3">核心代码骨架</h3>');
    html.push('<pre class="code-pre"><code>' + esc(cur.code) + '</code></pre>');

    if (cur.id === 'hash') {
      html.push('<div class="lab-panel"><h4>互动实验：亲眼见证 SHA-256 雪崩效应（随便改 1 个字母试试）</h4>');
      html.push('<input id="sha-lab-in" class="lab-input" type="text" value="' + esc(state.hashInput) + '">');
      html.push('<div id="sha-lab-out" class="lab-out">计算中…</div></div>');
    } else if (cur.id === 'huffman') {
      var hres = buildHuffman(state.huffInput);
      var mapStr = Object.keys(hres.codes).map(function (k) { return "'" + k + "':" + hres.codes[k]; }).join('  ');
      var ratio = hres.origBits ? Math.round((1 - hres.bits / hres.origBits) * 100) : 0;
      html.push('<div class="lab-panel"><h4>互动实验：实时哈夫曼最优前缀编码</h4>');
      html.push('<input id="huff-lab-in" class="lab-input" type="text" value="' + esc(state.huffInput) + '">');
      html.push('<div class="lab-out">编码表：' + esc(mapStr) + '<br>原始 ASCII：' + hres.origBits + ' bits → 哈夫曼：' + hres.bits + ' bits（节省 ' + ratio + '%）</div></div>');
    }

    html.push('<div class="two-col">');
    html.push('<div class="info-card warn"><strong>工程防坑与边界陷阱</strong><p>' + renderRich(cur.pitfalls) + '</p></div>');
    html.push('<div class="info-card app"><strong>现实世界核心应用</strong><p>' + renderRich(cur.apps) + '</p></div>');
    html.push('</div>');

    html.push('</div></article></div>');

    ROOT.innerHTML = html.join('');

    ROOT.querySelectorAll('.algo-nav-item').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.selectedId = btn.getAttribute('data-algo');
        history.replaceState(null, '', '#' + encodeURIComponent(state.selectedId));
        render();
      });
    });
    var doneBtn = document.getElementById('algo-done-btn');
    if (doneBtn) {
      doneBtn.addEventListener('click', function () {
        toggleDone(cur.id);
        render();
      });
    }
    var shaIn = document.getElementById('sha-lab-in');
    if (shaIn) {
      updateShaLab(state.hashInput);
      shaIn.addEventListener('input', function () {
        state.hashInput = shaIn.value;
        updateShaLab(state.hashInput);
      });
    }
    var huffIn = document.getElementById('huff-lab-in');
    if (huffIn) {
      huffIn.addEventListener('input', function () {
        state.huffInput = huffIn.value;
        render();
        var nh = document.getElementById('huff-lab-in');
        if (nh) { nh.focus(); nh.setSelectionRange(nh.value.length, nh.value.length); }
      });
    }
  }

  var hashId = window.location.hash.replace(/^#/, '');
  if (hashId) state.selectedId = decodeURIComponent(hashId);

  fetch('../data/algorithms-top10.json')
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (d) { state.data = d; render(); })
    .catch(function (err) {
      ROOT.innerHTML = '<div class="algo-loading">加载失败：' + esc(err.message) + '</div>';
    });
})();
