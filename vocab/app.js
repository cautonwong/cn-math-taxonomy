/* 情景秒记高频词 × 牛津 3000 交互逻辑：三大视图（情景微故事 / 牛津 3000 双语对话 / 牛津 3000 词表速查） */
(function () {
  'use strict';

  var ROOT = document.getElementById('vocab-root');
  var STORE_KEY = 'cnmVocab.local.v1';
  var state = {
    tab: 'stories', // 'stories' | 'oxford_dlg' | 'oxford_list'
    storiesData: null,
    oxDlgData: null,
    oxWordsData: null,
    theme: 'all',
    oxThemeId: 'ox_01',
    oxLevel: 'all',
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

  function toggleDone(key) {
    var done = readDone();
    if (done[key]) delete done[key];
    else done[key] = new Date().toISOString();
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, done: done }));
    } catch (e) { /* ignore */ }
  }

  function speakText(text) {
    try {
      if (typeof window === 'undefined' || !window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  async function ensureOxfordDlg() {
    if (state.oxDlgData) return state.oxDlgData;
    var r = await fetch('../data/oxford-dialogues.json');
    if (!r.ok) throw new Error('HTTP ' + r.status);
    state.oxDlgData = await r.json();
    return state.oxDlgData;
  }

  async function ensureOxfordWords() {
    if (state.oxWordsData) return state.oxWordsData;
    var r = await fetch('../data/oxford-3000.json');
    if (!r.ok) throw new Error('HTTP ' + r.status);
    state.oxWordsData = await r.json();
    return state.oxWordsData;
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

  function renderTabsHeader() {
    var d = state.storiesData;
    var doneMap = readDone();
    var doneCount = Object.keys(doneMap).length;
    var html = [];
    html.push('<section class="vocab-hero">');
    html.push('<div class="vocab-hero-top">秒记高频词 × THE OXFORD 3000™ · 情景记单词</div>');
    html.push('<h1>中英混排微故事 × 牛津 3000 全量情景库</h1>');
    html.push('<p>一边用暖黄微故事点词秒记高考/四六级/职场高频词，一边刷完 66 组牛津 3000 美式双语对话与近 3,000 条 A1–B2 完整词表，全程支持点击发音。</p>');
    html.push('<div class="vocab-stats">');
    html.push('<span class="vocab-stat"><strong>' + d.totalStories + '</strong>篇中英微故事</span>');
    html.push('<span class="vocab-stat"><strong>66</strong>组牛津 3000 对话</span>');
    html.push('<span class="vocab-stat"><strong>2972</strong>条牛津 A1–B2 词目</span>');
    html.push('<span class="vocab-stat"><strong>' + doneCount + '</strong>项已掌握</span>');
    html.push('</div></section>');

    html.push('<div class="vocab-mode-tabs" role="tablist" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px">');
    [
      { id: 'stories', label: '① 中英混排微故事（50 篇）' },
      { id: 'oxford_dlg', label: '② 牛津 3000 情景对话（66 组）' },
      { id: 'oxford_list', label: '③ 牛津 3000 词表速查（A1–B2）' }
    ].forEach(function (tb) {
      var cls = 'mode-btn' + (state.tab === tb.id ? ' on' : '');
      html.push('<button type="button" class="' + cls + '" data-vtab="' + tb.id + '">' + tb.label + '</button>');
    });
    html.push('<button type="button" id="export-csv-btn" class="mode-btn" style="border-color:#0f766e;color:#0f766e;background:#f0fdfa">⬇ 导出 CSV 词书（可导入《刘晓艳行动》）</button>');
    html.push('</div>');
    return html.join('');
  }

  function renderStoriesView(doneMap) {
    var d = state.storiesData;
    var q = state.query.trim().toLowerCase();
    var filtered = (d.stories || []).filter(function (st) {
      if (state.theme !== 'all' && st.theme !== state.theme) return false;
      if (!q) return true;
      var hay = (st.title + ' ' + st.themeName + ' ' + st.body + ' ' + st.words.map(function (w) { return w.word + ' ' + w.meaning; }).join(' ')).toLowerCase();
      return hay.indexOf(q) >= 0;
    });

    var html = [];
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
        html.push('<div class="story-dock"><div class="dock-info">');
        html.push('<span class="dock-dot">●</span><span class="dock-word">' + esc(activeObj.word) + '</span>');
        html.push('<span class="dock-ipa">' + esc(activeObj.ipa) + '</span><span class="dock-pos">' + esc(activeObj.pos) + '</span>');
        html.push('<span>' + esc(activeObj.meaning) + '</span><span class="dock-note">· ' + esc(activeObj.note) + '</span>');
        html.push('</div><button type="button" class="speak-btn" data-speak="' + esc(activeObj.word) + '">🔊 发音</button></div>');
      }
      html.push('</article>');
    });
    html.push('</div>');
    return html.join('');
  }

  function renderOxfordDlgView(doneMap) {
    var d = state.oxDlgData;
    if (!d) return '<div class="vocab-loading">正在加载牛津 3000 情景对话…</div>';
    var themes = d.themes || [];
    var cur = themes.find(function (t) { return t.id === state.oxThemeId; }) || themes[0];
    var html = [];
    html.push('<div class="vocab-themes" style="margin-bottom:14px">');
    themes.forEach(function (t) {
      var label = String(t.num).padStart(2, '0') + ' ' + t.title.split(' ')[0];
      html.push('<button type="button" class="theme-pill' + (t.id === cur.id ? ' on' : '') + '" data-oxtheme="' + esc(t.id) + '">' + esc(label) + ' (' + t.scenes.length + ')</button>');
    });
    html.push('</div>');

    if (cur) {
      cur.scenes.forEach(function (sc) {
        var key = 'oxscene::' + sc.code;
        var isDone = !!doneMap[key];
        html.push('<article class="story-card" style="margin-bottom:14px;background:#fff;border-color:#cbd5e1">');
        html.push('<div class="story-card-head" style="background:#0f766e">');
        html.push('<div class="story-head-left"><span class="story-tag" style="background:rgba(255,255,255,0.2);color:#fff">' + esc(sc.code) + '</span><span class="story-title">' + esc(sc.title) + '</span></div>');
        html.push('<button type="button" class="story-done-btn' + (isDone ? ' done' : '') + '" data-done="' + esc(key) + '">' + (isDone ? '✓ 已学完' : '标记学完') + '</button>');
        html.push('</div><div style="padding:14px 16px;display:flex;flex-direction:column;gap:10px">');
        sc.turns.forEach(function (t) {
          html.push('<div style="background:#f8fafc;border-left:4px solid #0f766e;border-radius:8px;padding:10px 12px">');
          html.push('<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><div style="font-size:14.5px;line-height:1.6;color:#0f172a"><strong>' + esc(t.speaker) + ':</strong> ' + esc(t.en) + '</div>');
          html.push('<button type="button" class="speak-btn" style="background:#eef6f4;color:#0f766e;border-color:#99f6e4" data-speak="' + esc(t.en) + '">🔊</button></div>');
          if (t.zh) html.push('<div style="font-size:13.5px;color:#475569;margin-top:4px;line-height:1.55">' + esc(t.zh) + '</div>');
          html.push('</div>');
        });
        html.push('</div></article>');
      });
    }
    return html.join('');
  }

  function renderOxfordListView(doneMap) {
    var d = state.oxWordsData;
    if (!d) return '<div class="vocab-loading">正在加载牛津 3000 完整词表…</div>';
    var q = state.query.trim().toLowerCase();
    var filtered = (d.words || []).filter(function (w) {
      if (state.oxLevel !== 'all' && w.level !== state.oxLevel) return false;
      if (!q) return true;
      return w.word.toLowerCase().indexOf(q) >= 0 || w.posLevel.toLowerCase().indexOf(q) >= 0;
    });

    var html = [];
    html.push('<div class="vocab-toolbar">');
    html.push('<div class="vocab-themes">');
    ['all', 'A1', 'A2', 'B1', 'B2'].forEach(function (lv) {
      html.push('<button type="button" class="theme-pill' + (state.oxLevel === lv ? ' on' : '') + '" data-oxlvl="' + lv + '">' + (lv === 'all' ? '全部等级' : lv) + '</button>');
    });
    html.push('</div>');
    html.push('<div class="vocab-actions"><input id="vocab-q" class="vocab-search" type="search" placeholder="搜索牛津 3000 单词（共 ' + filtered.length + ' 条）…" value="' + esc(state.query) + '"></div></div>');

    var slice = filtered.slice(0, 240);
    html.push('<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px">');
    slice.forEach(function (w) {
      var key = 'oxw::' + w.word.toLowerCase();
      var isDone = !!doneMap[key];
      html.push('<div style="background:' + (isDone ? '#ecfdf5' : '#fff') + ';border:1px solid ' + (isDone ? '#86efac' : '#e2e8f0') + ';border-radius:10px;padding:9px 11px;display:flex;justify-content:space-between;align-items:center;gap:6px">');
      html.push('<div><div style="font-weight:700;font-size:14.5px;color:#0f172a">' + esc(w.word) + ' <span style="font-size:11px;background:#eef6f4;color:#0f766e;padding:1px 6px;border-radius:999px">' + esc(w.level) + '</span></div><div style="font-size:11.5px;color:#64748b">' + esc(w.posLevel) + '</div></div>');
      html.push('<div style="display:flex;gap:4px"><button type="button" class="speak-btn" style="padding:3px 7px;background:#f1f5f9;color:#0f172a;border-color:#cbd5e1" data-speak="' + esc(w.word) + '">🔊</button>');
      html.push('<button type="button" class="story-done-btn' + (isDone ? ' done' : '') + '" style="color:#0f172a;border-color:#cbd5e1" data-done="' + esc(key) + '">' + (isDone ? '✓' : '○') + '</button></div></div>');
    });
    html.push('</div>');
    if (filtered.length > 240) {
      html.push('<div class="vocab-loading" style="padding:18px">当前显示前 240 条（共匹配 ' + filtered.length + ' 条），请输入关键字进一步筛选。</div>');
    }
    return html.join('');
  }

  function render() {
    if (!state.storiesData) return;
    var doneMap = readDone();
    var body = state.tab === 'stories'
      ? renderStoriesView(doneMap)
      : (state.tab === 'oxford_dlg' ? renderOxfordDlgView(doneMap) : renderOxfordListView(doneMap));

    ROOT.innerHTML = renderTabsHeader() + body;

    ROOT.querySelectorAll('[data-vtab]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        state.tab = btn.getAttribute('data-vtab');
        state.query = '';
        render();
        if (state.tab === 'oxford_dlg' && !state.oxDlgData) {
          await ensureOxfordDlg();
          render();
        } else if (state.tab === 'oxford_list' && !state.oxWordsData) {
          await ensureOxfordWords();
          render();
        }
      });
    });
    ROOT.querySelectorAll('.theme-pill[data-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () { state.theme = btn.getAttribute('data-theme'); render(); });
    });
    ROOT.querySelectorAll('[data-oxtheme]').forEach(function (btn) {
      btn.addEventListener('click', function () { state.oxThemeId = btn.getAttribute('data-oxtheme'); render(); });
    });
    ROOT.querySelectorAll('[data-oxlvl]').forEach(function (btn) {
      btn.addEventListener('click', function () { state.oxLevel = btn.getAttribute('data-oxlvl'); render(); });
    });
    var qt = document.getElementById('quiz-toggle');
    if (qt) qt.addEventListener('click', function () { state.quizMode = !state.quizMode; render(); });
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
        speakText(w);
        render();
      });
    });
    ROOT.querySelectorAll('.speak-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { speakText(btn.getAttribute('data-speak') || ''); });
    });
    var expBtn = document.getElementById('export-csv-btn');
    if (expBtn) {
      expBtn.addEventListener('click', async function () {
        var rows = ['word,meaning'];
        var filename = 'context_vocab_stories.csv';
        if (state.tab === 'oxford_list' || state.tab === 'oxford_dlg') {
          var ox = await ensureOxfordWords();
          filename = 'oxford_3000_wordlist.csv';
          (ox.words || []).forEach(function (w) {
            rows.push('"' + String(w.word).replace(/"/g, '""') + '","' + String(w.posLevel).replace(/"/g, '""') + '"');
          });
        } else {
          var seen = {};
          (state.storiesData.stories || []).forEach(function (st) {
            (st.words || []).forEach(function (w) {
              var k = w.word.toLowerCase();
              if (seen[k]) return;
              seen[k] = true;
              rows.push('"' + String(w.word).replace(/"/g, '""') + '","' + String(w.pos + ' ' + w.meaning).replace(/"/g, '""') + '"');
            });
          });
        }
        var blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });
    }

    ROOT.querySelectorAll('.story-done-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { toggleDone(btn.getAttribute('data-done')); render(); });
    });
  }

  fetch('../data/vocab-stories.json')
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (d) { state.storiesData = d; render(); })
    .catch(function (err) {
      ROOT.innerHTML = '<div class="vocab-loading">加载失败：' + esc(err.message) + '</div>';
    });
})();
