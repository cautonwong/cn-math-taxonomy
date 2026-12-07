#!/usr/bin/env node
/* 费曼精讲独立板块与软联动测试 */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// Mock localStorage for learn-progress.js
const mem = {};
global.localStorage = {
  getItem: (k) => (Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null),
  setItem: (k, v) => { mem[k] = String(v); },
  removeItem: (k) => { delete mem[k]; }
};

const Learn = require(path.join(ROOT, 'assets/learn-progress.js'));

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('  ok   ' + name);
}

test('CnmLearn 初始状态为空且可记录完成进度', () => {
  assert.equal(Learn.totalDone(), 0);
  assert.equal(Learn.isDone('junior/math', 'j01_1_1'), false);
  assert.equal(Learn.toggleDone('junior/math', 'j01_1_1'), true);
  assert.equal(Learn.isDone('junior/math', 'j01_1_1'), true);
  assert.equal(Learn.countDoneInPack('junior/math'), 1);
  assert.equal(Learn.totalDone(), 1);
  assert.equal(Learn.toggleDone('junior/math', 'j01_1_1'), false);
  assert.equal(Learn.totalDone(), 0);
});

test('CnmLearn 记录最近阅读位置', () => {
  Learn.noteLast('advanced/elec_control', 'ec01_1_1', '水路类比第一课');
  const last = Learn.getLast();
  assert.ok(last);
  assert.equal(last.pack, 'advanced/elec_control');
  assert.equal(last.lesson, 'ec01_1_1');
  assert.equal(last.title, '水路类比第一课');
});

test('tutorial-index.json 包含全部 3 个学段与 21 册精讲', () => {
  const idx = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/tutorial-index.json'), 'utf8'));
  assert.equal(idx.totalBooks, 21);
  assert.ok(idx.totalLessons >= 3200);
  const stages = new Set(idx.stages.map((s) => s.id));
  assert.ok(stages.has('junior') && stages.has('senior') && stages.has('advanced'));
  const packIds = new Set(idx.books.map((b) => b.packId));
  assert.ok(packIds.has('advanced/prob_stats_causal'));
  assert.ok(packIds.has('advanced/elec_control'));
});

test('tutorial-map.json 存在且关联到真实知识点', () => {
  const tmap = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/tutorial-map.json'), 'utf8'));
  assert.ok(tmap.mappedTopics >= 400);
  const sampleTid = Object.keys(tmap.byTopic)[0];
  assert.ok(sampleTid && tmap.byTopic[sampleTid].length > 0);
});

test('核心页面导航均包含精讲独立板块入口', () => {
  for (const rel of ['index.html', 'explore/index.html', 'diagnose/index.html', 'children/index.html', 'learn/index.html']) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.match(html, /精讲/, rel + ' 缺少精讲入口');
  }
});

test('vocab-stories.json 包含完整情景词库且所有页面导航含词境入口', () => {
  const v = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/vocab-stories.json'), 'utf8'));
  assert.ok(v.totalStories >= 40);
  assert.ok(v.totalWords >= 200);
  for (const rel of ['index.html', 'explore/index.html', 'diagnose/index.html', 'learn/index.html', 'vocab/index.html', 'algorithms/index.html', 'children/index.html']) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.match(html, /词境/, rel + ' 缺少词境入口');
    assert.match(html, /算法/, rel + ' 缺少算法入口');
  }
});

test('algorithms-top10.json 包含完整的 10 大算法', () => {
  const a = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/algorithms-top10.json'), 'utf8'));
  assert.equal(a.totalAlgorithms, 10);
  assert.equal(a.algorithms.length, 10);
  a.algorithms.forEach((item, i) => {
    assert.equal(item.rank, i + 1);
    assert.ok(item.code && item.feynmanQuote && item.dialogue.length >= 2);
  });
});

test('牛津 3000 词表与 66 组双语对话数据完整', () => {
  const oxw = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/oxford-3000.json'), 'utf8'));
  const oxd = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/oxford-dialogues.json'), 'utf8'));
  assert.ok(oxw.total >= 2900);
  assert.equal(oxd.totalThemes, 10);
  assert.equal(oxd.totalScenes, 66);
});

test('互动实验室板块与 Docker 本地部署文件齐全', () => {
  for (const rel of ['labs/index.html', 'labs/app.js', 'labs/style.css', 'Dockerfile', 'docker-compose.yml', 'nginx.conf', '.dockerignore']) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), '缺少 ' + rel);
  }
  const df = fs.readFileSync(path.join(ROOT, 'Dockerfile'), 'utf8');
  assert.match(df, /COPY learn/);
  assert.match(df, /COPY vocab/);
  assert.match(df, /COPY algorithms/);
  assert.match(df, /COPY labs/);
  for (const rel of ['index.html', 'explore/index.html', 'diagnose/index.html', 'learn/index.html', 'vocab/index.html', 'algorithms/index.html', 'labs/index.html', 'children/index.html']) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.match(html, /实验室/, rel + ' 缺少实验室入口');
  }
});

test('Ohmwork 源码与 Game-Anything 16 款静态游戏已正确合入', () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'apps/ohmwork/package.json')));
  assert.ok(fs.existsSync(path.join(ROOT, 'apps/ohmwork/vite.config.ts')));
  assert.ok(fs.existsSync(path.join(ROOT, 'circuits/index.html')));
  const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/games-catalog.json'), 'utf8'));
  assert.equal(cat.total, 16);
  cat.games.forEach((g) => {
    assert.ok(fs.existsSync(path.join(ROOT, 'games', g.playPath)), '缺少游戏入口: ' + g.playPath);
  });
  const df = fs.readFileSync(path.join(ROOT, 'Dockerfile'), 'utf8');
  assert.match(df, /ohmwork-builder/);
  assert.match(df, /COPY games/);
});

console.log('\n' + passed + ' passed');
