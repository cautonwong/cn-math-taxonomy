/* 情景秒记高频词交互逻辑：支持自测隐藏释义、点词高亮音标、Web Speech 朗读与本地进度 */
(function () {
  'use strict';

  var ROOT = document.getElementById('vocab-root');
  var STORE_KEY = 'cnmVocab.local.v1';
  var state = {
    data: null,
    theme: 'all',
    query: '',
    quizMode: true,
    activeWordByStory: {},
    revealed: {}
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function readDone() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORE_KEY));
      return (raw && typeof raw === 'object' && raw.done) ? raw.done : {};
    } catch (e) {
      return {};
    }
  }

  function toggleStoryDone(sid) {
    var done = readDone();
    if (done[sid]) delete done[sid];
    else done[sid] = new Date().toISOString();
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, done: done }));
    } catch (e) { /* ignore */ }
  }

  function speakWord(word) {
    try {
      if (typeof window === 'undefined' || !window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(word);
      u.lang = 'en-US';
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  function renderStoryBody(st) {
    var wmap = {};
    (st.words || []).forEach(function (w) { wmap[w.word.toLowerCase()] = w; });
    var activeWord = state.activeWordByStory[st.id] || (st.words[0] ? st.words[0].word : '');

    return esc(st.body).replace(/\[\[([^\]]+)\]\]/g, function (_, rawWord) {
      var info = wmap[rawWord.toLowerCase()];
      var isAct = activeWord.toLowerCase() === rawWord.toLowerCase();
      var isRev = !!state.revealed[st.id + '::' + rawWord.toLowerCase()];
      var cls = 'w-btn' + (isAct ? ' active' : '') + (isRev ? ' revealed' : '');
      var gloss = info ? '<span class="w-gloss">' + esc(info.pos + ' ' + info.meaning) + '</span>' : '';
      return '<button type="button" class="' + cls + '" data-story="' + esc(st.id) + '" data-word="' + esc(rawWord) + '"><span class="w-en">' + esc(rawWord) + '</span>' + gloss + '</button>';
    });
  }

  function render() {
    var d = state.data;
    if (!d) return;
    var doneMap = readDone();
    var doneCount = Object.keys(doneMap).length;
    var q = state.query.trim().toLowerCase();

    var filtered = (d.stories || []).filter(function (st) {
      if (state.theme !== 'all' && st.theme !== state.theme) return false;
      if (!q) return true;
      var hay = (st.title + ' ' + st.themeName + ' ' + st.body + ' ' + st.words.map(function (w) { return w.word + ' ' + w.meaning; }).join(' ')).toLowerCase();
      return hay.indexOf(q) >= 0;
    });

    var html = [];
    html.push('<section class="vocab-hero">');
    html.push('<div class="vocab-hero-top">秒记高频词 · 高考 / 四六级 / 考研 / 职场 · 情景记单词</div>');
    html.push('<h1>中英混排情景微故事 · 点词秒记</h1>');
    html.push('<p>点击故事中任意黄色高亮单词，下方深色栏即时显示音标、词性、地道搭配并自动发音。默认开启「自测模式」，先凭语境猜词义，点一下立刻揭晓。</p>');
    html.push('<div class="vocab-stats">');
    html.push('<span class="vocab-stat"><strong>' + d.totalThemes + '</strong>大主题</span>');
    html.push('<span class="vocab-stat"><strong>' + d.totalStories + '</strong>篇微故事</span>');
    html.push('<span class="vocab-stat"><strong>' + d.totalWords + '</strong>个核心高频词</span>');
    html.push('<span class="vocab-stat"><strong>' + doneCount + '</strong>篇已掌握</span>');
    html.push('</div></section>');

    html.push('<div class="vocab-toolbar">');
    html.push('<div class="vocab-themes">');
    html.push('<button type="button" class="theme-pill' + (state.theme === 'all' ? ' on' : '') + '" data-theme="all">全部主题</button>');
    (d.themes || []).forEach(function (t) {
      html.push('<button type="button" class="theme-pill' + (state.theme === t.id ? ' on' : '') + '" data-theme="' + esc(t.id) + '">' + esc(t.name) + '</button>');
    });
    html.push('</div>');
    html.push('<div class="vocab-actions">');
    html.push('<input id="vocab-q" class="vocab-search" type="search" placeholder="搜索英文词或中文情景…" value="' + esc(state.query) + '">');
    html.push('<button type="button" id="quiz-toggle" class="mode-btn' + (state.quizMode ? ' on' : '') + '">' + (state.quizMode ? '自测模式：点词揭晓' : '速览模式：全显释义') + '</button>');
    html.push('</div></div>');

    html.push('<div class="story-grid' + (state.quizMode ? ' quiz-mode' : '') + '">');
    filtered.forEach(function (st) {
      var activeName = state.activeWordByStory[st.id] || (st.words[0] ? st.words[0].word : '');
      var activeObj = (st.words || []).find(function (w) { return w.word.toLowerCase() === activeName.toLowerCase(); }) || st.words[0];
      var isDone = !!doneMap[st.id];

      html.push('<article class="story-card">');
      html.push('<div class="story-card-head">');
      html.push('<div class="story-head-left"><span class="story-tag">' + esc(st.themeName) + '</span><span class="story-title">' + esc(st.title) + '</span></div>');
      html.push('<button type="button" class="story-done-btn' + (isDone ? ' done' : '') + '" data-done="' + esc(st.id) + '">' + (isDone ? '✓ 已掌握' : '标记掌握') + '</button>');
      html.push('</div>');
      html.push('<div class="story-body">' + renderStoryBody(st) + '</div>');
      if (activeObj) {
        html.push('<div class="story-dock">');
        html.push('<div class="dock-info">');
        html.push('<span class="dock-dot">●</span>');
        html.push('<span class="dock-word">' + esc(activeObj.word) + '</span>');
        html.push('<span class="dock-ipa">' + esc(activeObj.ipa) + '</span>');
        html.push('<span class="dock-pos">' + esc(activeObj.pos) + '</span>');
        html.push('<span>' + esc(activeObj.meaning) + '</span>');
        html.push('<span class="dock-note">· ' + esc(activeObj.note) + '</span>');
        html.push('</div>');
        html.push('<button type="button" class="speak-btn" data-speak="' + esc(activeObj.word) + '">🔊 发音</button>');
        html.push('</div>');
      }
      html.push('</article>');
    });
    html.push('</div>');

    if (!filtered.length) {
      html.push('<div class="vocab-loading">没有匹配的情景故事，换个关键词试试。</div>');
    }

    ROOT.innerHTML = html.join('');

    ROOT.querySelectorAll('.theme-pill').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.theme = btn.getAttribute('data-theme') || 'all';
        render();
      });
    });
    var qt = document.getElementById('quiz-toggle');
    if (qt) {
      qt.addEventListener('click', function () {
        state.quizMode = !state.quizMode;
        render();
      });
    }
    var qEl = document.getElementById('vocab-q');
    if (qEl) {
      qEl.addEventListener('input', function () {
        state.query = qEl.value;
        render();
        var nq = document.getElementById('vocab-q');
        if (nq) { nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length); }
      });
    }
    ROOT.querySelectorAll('.w-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sid = btn.getAttribute('data-story');
        var w = btn.getAttribute('data-word');
        state.activeWordByStory[sid] = w;
        state.revealed[sid + '::' + w.toLowerCase()] = true;
        speakWord(w);
        render();
      });
    });
    ROOT.querySelectorAll('.speak-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        speakWord(btn.getAttribute('data-speak') || '');
      });
    });
    ROOT.querySelectorAll('.story-done-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        toggleStoryDone(btn.getAttribute('data-done'));
        render();
      });
    });
  }

  fetch('../data/vocab-stories.json')
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (d) { state.data = d; render(); })
    .catch(function (err) {
      ROOT.innerHTML = '<div class="vocab-loading">加载失败：' + esc(err.message) + '</div>';
    });
})();
