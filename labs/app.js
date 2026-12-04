/* 互动实验室：整合三篇教研实践（数学可视化滑块 / 初高中化学活页实验台 / 初中数学高阶思维三面镜） */
(function () {
  'use strict';

  var ROOT = document.getElementById('labs-root');
  var state = {
    tab: 'math_viz', // 'math_viz' | 'chem_lab' | 'math_hot'
    // Tab 1: y = A sin(wx + phi) & ellipse
    A: 1.5,
    w: 1.5,
    phi: 0.0,
    ellAngle: 45,
    // Tab 2: Chem loose-leaf labs
    rustDay: 7,
    elecOn: true,
    elecTime: 60,
    ch4Angle: 25,
    // Tab 3: Piecewise bike pricing model
    bikeMins: 45
  };

  function sineSvg() {
    var W = 680, H = 240, cx = W / 2, cy = H / 2, sx = 50, sy = 34;
    var pts = [];
    for (var px = 0; px <= W; px += 3) {
      var x = (px - cx) / sx;
      var y = state.A * Math.sin(state.w * x + state.phi);
      var py = cy - y * sy;
      pts.push(px + ',' + py.toFixed(1));
    }
    var refPts = [];
    for (var rx = 0; rx <= W; rx += 4) {
      var x0 = (rx - cx) / sx;
      refPts.push(rx + ',' + (cy - Math.sin(x0) * sy).toFixed(1));
    }
    var period = (2 * Math.PI / state.w).toFixed(2);
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:680px">' +
      '<line x1="0" y1="' + cy + '" x2="' + W + '" y2="' + cy + '" stroke="#475569" stroke-width="1"/>' +
      '<line x1="' + cx + '" y1="0" x2="' + cx + '" y2="' + H + '" stroke="#475569" stroke-width="1"/>' +
      '<polyline fill="none" stroke="#64748b" stroke-dasharray="4 4" stroke-width="1.5" points="' + refPts.join(' ') + '"/>' +
      '<polyline fill="none" stroke="#38bdf8" stroke-width="3" points="' + pts.join(' ') + '"/>' +
      '<text x="14" y="24" fill="#94a3b8" font-size="12">虚线基准: y = sin(x)</text>' +
      '<text x="14" y="44" fill="#38bdf8" font-size="13" font-weight="700">当前: y = ' + state.A.toFixed(1) + ' sin(' + state.w.toFixed(1) + 'x + ' + state.phi.toFixed(1) + ')  |  周期 T ≈ ' + period + '</text>' +
      '</svg>';
  }

  function ellipseSvg() {
    var W = 540, H = 220, cx = 270, cy = 110, a = 170, b = 85;
    var c = Math.sqrt(a * a - b * b);
    var rad = state.ellAngle * Math.PI / 180;
    var px = cx + a * Math.cos(rad);
    var py = cy - b * Math.sin(rad);
    var f1x = cx - c, f2x = cx + c;
    var d1 = Math.hypot(px - f1x, py - cy) / 50;
    var d2 = Math.hypot(px - f2x, py - cy) / 50;
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:540px">' +
      '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + a + '" ry="' + b + '" fill="none" stroke="#334155" stroke-width="2" stroke-dasharray="5 4"/>' +
      '<line x1="' + f1x + '" y1="' + cy + '" x2="' + px + '" y2="' + py + '" stroke="#f59e0b" stroke-width="2.5"/>' +
      '<line x1="' + f2x + '" y1="' + cy + '" x2="' + px + '" y2="' + py + '" stroke="#10b981" stroke-width="2.5"/>' +
      '<circle cx="' + f1x + '" cy="' + cy + '" r="5" fill="#f59e0b"/>' +
      '<circle cx="' + f2x + '" cy="' + cy + '" r="5" fill="#10b981"/>' +
      '<circle cx="' + px + '" cy="' + py + '" r="6" fill="#38bdf8"/>' +
      '<text x="' + (f1x - 10) + '" y="' + (cy + 20) + '" fill="#f59e0b" font-size="12">F1</text>' +
      '<text x="' + (f2x - 6) + '" y="' + (cy + 20) + '" fill="#10b981" font-size="12">F2</text>' +
      '<text x="14" y="24" fill="#e2e8f0" font-size="13">|PF1| = ' + d1.toFixed(2) + '  +  |PF2| = ' + d2.toFixed(2) + '  =  定值 2a = ' + (d1 + d2).toFixed(2) + '</text>' +
      '</svg>';
  }

  function rustSvg() {
    var rustRatio = state.rustDay / 7;
    var nail1Color = rustRatio > 0.25 ? 'rgb(' + Math.round(120 + 65 * rustRatio) + ',' + Math.round(115 - 55 * rustRatio) + ',' + Math.round(115 - 75 * rustRatio) + ')' : '#94a3b8';
    return '<svg viewBox="0 0 600 220" width="100%" style="max-width:600px">' +
      // Tube 1: Water + Air
      '<g transform="translate(55,20)">' +
      '<rect x="20" y="20" width="56" height="145" rx="22" fill="#fff" stroke="#64748b" stroke-width="2.5"/>' +
      '<rect x="22" y="95" width="52" height="68" rx="18" fill="#bae6fd" opacity="0.75"/>' +
      '<line x1="48" y1="68" x2="48" y2="152" stroke="' + nail1Color + '" stroke-width="7" stroke-linecap="round"/>' +
      '<text x="48" y="185" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">① 水 + 空气</text>' +
      '<text x="48" y="202" text-anchor="middle" font-size="11" fill="' + (state.rustDay >= 3 ? '#b91c1c' : '#475569') + '">' + (state.rustDay >= 3 ? '明显生锈（棕红）' : '刚开始氧化') + '</text>' +
      '</g>' +
      // Tube 2: Boiled water + Oil
      '<g transform="translate(245,20)">' +
      '<rect x="20" y="20" width="56" height="145" rx="22" fill="#fff" stroke="#64748b" stroke-width="2.5"/>' +
      '<rect x="22" y="80" width="52" height="83" rx="18" fill="#bae6fd" opacity="0.75"/>' +
      '<rect x="22" y="68" width="52" height="14" fill="#fde047" opacity="0.9"/>' +
      '<line x1="48" y1="92" x2="48" y2="152" stroke="#94a3b8" stroke-width="7" stroke-linecap="round"/>' +
      '<text x="48" y="185" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">② 煮沸水 + 植物油</text>' +
      '<text x="48" y="202" text-anchor="middle" font-size="11" fill="#047857">隔绝氧气 · 不生锈</text>' +
      '</g>' +
      // Tube 3: Dry air + Desiccant
      '<g transform="translate(435,20)">' +
      '<rect x="20" y="20" width="56" height="145" rx="22" fill="#fff" stroke="#64748b" stroke-width="2.5"/>' +
      '<rect x="24" y="136" width="48" height="24" rx="10" fill="#e2e8f0"/>' +
      '<line x1="48" y1="70" x2="48" y2="132" stroke="#94a3b8" stroke-width="7" stroke-linecap="round"/>' +
      '<text x="48" y="185" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">③ 干燥剂 + 空气</text>' +
      '<text x="48" y="202" text-anchor="middle" font-size="11" fill="#047857">缺少水蒸气 · 不生锈</text>' +
      '</g>' +
      '<text x="300" y="18" text-anchor="middle" font-size="13" font-weight="700" fill="#0f766e">实验日历：第 ' + state.rustDay + ' 天（铁钉生锈必须同时接触 O₂ 与 H₂O）</text>' +
      '</svg>';
  }

  function electrolysisSvg() {
    var o2 = state.elecOn ? Math.round(state.elecTime * 0.45) : 0;
    var h2 = o2 * 2;
    return '<svg viewBox="0 0 560 210" width="100%" style="max-width:560px">' +
      '<rect x="130" y="30" width="300" height="140" rx="10" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>' +
      // Cathode (-) H2 tube
      '<rect x="180" y="20" width="46" height="125" rx="8" fill="#fff" stroke="#334155" stroke-width="2"/>' +
      '<rect x="182" y="' + (22 + h2) + '" width="42" height="' + (121 - h2) + '" fill="#bae6fd"/>' +
      '<text x="203" y="185" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">负极 (-) · H₂ 氢气</text>' +
      '<text x="203" y="202" text-anchor="middle" font-size="12" fill="#2563eb" font-weight="700">体积：' + (h2 * 0.2).toFixed(1) + ' mL</text>' +
      // Anode (+) O2 tube
      '<rect x="334" y="20" width="46" height="125" rx="8" fill="#fff" stroke="#334155" stroke-width="2"/>' +
      '<rect x="336" y="' + (22 + o2) + '" width="42" height="' + (121 - o2) + '" fill="#bae6fd"/>' +
      '<text x="357" y="185" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">正极 (+) · O₂ 氧气</text>' +
      '<text x="357" y="202" text-anchor="middle" font-size="12" fill="#dc2626" font-weight="700">体积：' + (o2 * 0.2).toFixed(1) + ' mL</text>' +
      '<text x="280" y="15" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f766e">2H₂O ==通电== 2H₂↑ + O₂↑（负氢正氧 · 体积比严格 2 : 1）</text>' +
      '</svg>';
  }

  function ch4Svg() {
    var rad = state.ch4Angle * Math.PI / 180;
    var cos = Math.cos(rad), sin = Math.sin(rad);
    var verts = [
      [0, -72, 0],
      [68, 28, 38],
      [-68, 28, 38],
      [0, 28, -76]
    ];
    var proj = verts.map(function (v) {
      var rx = v[0] * cos - v[2] * sin;
      var rz = v[0] * sin + v[2] * cos;
      return { x: 240 + rx, y: 112 + v[1], z: rz };
    });
    var lines = proj.map(function (p) {
      return '<line x1="240" y1="112" x2="' + p.x.toFixed(1) + '" y2="' + p.y.toFixed(1) + '" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>';
    }).join('');
    var atoms = proj.map(function (p, i) {
      var r = 16 + p.z * 0.05;
      return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="#f8fafc" stroke="#334155" stroke-width="2"/>' +
             '<text x="' + p.x.toFixed(1) + '" y="' + (p.y + 4).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">H' + (i + 1) + '</text>';
    }).join('');
    return '<svg viewBox="0 0 480 210" width="100%" style="max-width:480px">' +
      lines +
      '<circle cx="240" cy="112" r="24" fill="#1e293b"/>' +
      '<text x="240" y="117" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">C</text>' +
      atoms +
      '<text x="240" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#e2e8f0">甲烷 CH₄ 正四面体空间结构（键角 109°28′ · 绝非平面十字）</text>' +
      '</svg>';
  }

  function renderMathViz() {
    return '<div class="lab-card">' +
      '<h2>交互实验 1：把 y = A sin(ωx + φ) 画出来</h2>' +
      '<p class="lab-sub">告别死记“左加右减”口诀——拖动下方 A（振幅）、ω（角频率）、φ（初相）三个滑块，十秒钟亲眼看见波形长高、变密与左右平移。</p>' +
      '<div class="slider-row">' +
      '<div class="slider-item"><label><span>振幅 A</span><span>' + state.A.toFixed(1) + '</span></label><input id="sl-A" type="range" min="0.5" max="3.0" step="0.1" value="' + state.A + '"></div>' +
      '<div class="slider-item"><label><span>角频率 ω</span><span>' + state.w.toFixed(1) + '</span></label><input id="sl-w" type="range" min="0.5" max="4.0" step="0.1" value="' + state.w + '"></div>' +
      '<div class="slider-item"><label><span>初相 φ</span><span>' + state.phi.toFixed(1) + '</span></label><input id="sl-phi" type="range" min="-3.1" max="3.1" step="0.1" value="' + state.phi + '"></div>' +
      '</div><div class="lab-svg-wrap">' + sineSvg() + '</div></div>' +

      '<div class="lab-card">' +
      '<h2>交互实验 2：动态几何——椭圆双焦点“定长绳子”轨迹</h2>' +
      '<p class="lab-sub">拖动动点 P 的角度，亲眼验证到两定点 F1、F2 的距离之和 |PF1| + |PF2| 永远严格等于定值 2a。</p>' +
      '<div class="slider-row"><div class="slider-item"><label><span>动点 P 位置角度</span><span>' + state.ellAngle + '°</span></label><input id="sl-ell" type="range" min="0" max="360" step="2" value="' + state.ellAngle + '"></div></div>' +
      '<div class="lab-svg-wrap">' + ellipseSvg() + '</div>' +
      '<div class="quote-callout"><strong>教学核心边界：</strong>可视化负责让学生<strong>相信</strong>结论，证明负责让学生<strong>拥有</strong>结论。正确路径永远是「看图提出猜想 → 纸笔推理验证 → 脱开图像独立推导」。</div>' +
      '<table class="solo-table"><thead><tr><th>教学环节</th><th>可视化的角色</th><th>达成标准</th></tr></thead><tbody>' +
      '<tr><td>引入概念</td><td>动态演示定义的生成过程</td><td>学生能用自己的话复述定义</td></tr>' +
      '<tr><td>提出猜想</td><td>看图像变化提出规律</td><td>猜想由学生自己说出</td></tr>' +
      '<tr><td>推理验证</td><td>纸笔证明，板演过程</td><td>能脱开图像独立推导</td></tr>' +
      '<tr><td>巩固迁移</td><td>换参数、换情境再验证</td><td>能举一反三说出同类结构</td></tr>' +
      '</tbody></table>' +
      '<div class="source-note">灵感与教研实践参考：<a href="https://mp.weixin.qq.com/s/i3sGiimQ39_3I4f5qR-S-Q" target="_blank" rel="noopener">《把数学画出来：可视化如何改变课堂》</a></div></div>';
  }

  function renderChemLab() {
    return '<div class="lab-card">' +
      '<h2>活页实验 1（九下 · 金属腐蚀）：铁钉生锈三试管对照实验</h2>' +
      '<p class="lab-sub">控制变量法经典案例：拖动时间日历从第 0 天走到第 7 天，对比三支试管里铁钉的变化，一眼锁定铁生锈的充要条件。</p>' +
      '<div class="slider-row"><div class="slider-item"><label><span>观察天数</span><span>第 ' + state.rustDay + ' 天</span></label><input id="sl-rust" type="range" min="0" max="7" step="1" value="' + state.rustDay + '"></div></div>' +
      '<div class="lab-svg-wrap light">' + rustSvg() + '</div></div>' +

      '<div class="lab-card">' +
      '<h2>活页实验 2（九上 · 水的组成）：水的电解与 2 : 1 体积比</h2>' +
      '<p class="lab-sub">合上直流电源开关并拖动通电进度，观察负极（氢气 H₂）与正极（氧气 O₂）玻璃管内气体体积始终保持 2 : 1。</p>' +
      '<div class="slider-row" style="align-items:center">' +
      '<button type="button" id="btn-elec" class="btn-action' + (state.elecOn ? '' : ' off') + '">' + (state.elecOn ? '直流电源：已接通' : '直流电源：已断开') + '</button>' +
      '<div class="slider-item"><label><span>电解进度</span><span>' + state.elecTime + '%</span></label><input id="sl-elec" type="range" min="0" max="100" step="5" value="' + state.elecTime + '"></div>' +
      '</div><div class="lab-svg-wrap light">' + electrolysisSvg() + '</div></div>' +

      '<div class="lab-card">' +
      '<h2>活页实验 3（高中必修二）：甲烷 CH₄ 正四面体 3D 球棍模型</h2>' +
      '<p class="lab-sub">打破纸面“平面十字结构式”的错觉——拖动视角旋转模型，看清四个氢原子在三维空间里如何以 109°28′ 对称排布。</p>' +
      '<div class="slider-row"><div class="slider-item"><label><span>空间旋转视角</span><span>' + state.ch4Angle + '°</span></label><input id="sl-ch4" type="range" min="0" max="360" step="5" value="' + state.ch4Angle + '"></div></div>' +
      '<div class="lab-svg-wrap">' + ch4Svg() + '</div>' +
      '<div class="source-note">灵感与活页课本参考：<a href="https://mp.weixin.qq.com/s/vdiUM1uMpIFmzB8Y5e0P1Q" target="_blank" rel="noopener">《初高中化学活页课本（离线版，含7册人教版教材）》</a></div></div>';
  }

  function renderMathHot() {
    var m = state.bikeMins;
    var costA = m <= 30 ? 1.0 : 1.0 + (m - 30) * 0.1;
    var costB = 2.0 + Math.max(0, m - 60) * 0.05;
    var winner = costA < costB ? '方案 A 更划算（省 ' + (costB - costA).toFixed(2) + ' 元）'
      : (costB < costA ? '方案 B 更划算（省 ' + (costA - costB).toFixed(2) + ' 元）' : '两家费用完全相等（反转临界点！）');

    return '<div class="lab-card">' +
      '<h2>让思维被看见：初中数学高阶学习的三面镜子</h2>' +
      '<p class="lab-sub">高阶思维不是“难题思维”，而是从「算对、套模板」走向「抽象、推理、建模、评价与创造」。</p>' +
      '<div class="grid-3">' +
      '<div class="mini-card"><h3>第一面镜子：布鲁姆（定目标层）</h3><p>低阶：记忆、理解、套步骤应用。<br><strong>高阶：分析关系、评价解法优劣、构造模型与跨情境迁移。</strong></p></div>' +
      '<div class="mini-card" style="border-top-color:#2563eb"><h3>第二面镜子：SOLO 五层（看深度）</h3><p>前结构 → 单点 → 多点 → <strong>关联结构（串起完整逻辑链）</strong> → <strong>抽象拓展（提炼通用模型与边界）</strong>。</p></div>' +
      '<div class="mini-card" style="border-top-color:#7c3aed"><h3>第三面镜子：马扎诺（看动力）</h3><p>自我系统（愿不愿试错）+ 元认知（知道自己在推理还是套模板、卡住时能主动换路）。</p></div>' +
      '</div></div>' +

      '<div class="lab-card">' +
      '<h2>高阶课例互动：一次函数分段计费建模（何时结论反转？）</h2>' +
      '<p class="lab-sub">传统低阶问法只考“代入求值”；高阶建模让学生抽象两家共享单车的分段函数，并找到谁更划算的<strong>反转临界点（40 分钟）</strong>。</p>' +
      '<div class="slider-row"><div class="slider-item"><label><span>拖动骑行时长</span><span>' + m + ' 分钟</span></label><input id="sl-bike" type="range" min="10" max="90" step="5" value="' + m + '"></div></div>' +
      '<div class="grid-2">' +
      '<div class="mini-card"><h3>方案 A：前 30 分钟 1 元，超出每分钟 0.1 元</h3><p>当前费用：<strong>' + costA.toFixed(2) + ' 元</strong></p></div>' +
      '<div class="mini-card" style="border-top-color:#d97706"><h3>方案 B：前 60 分钟 2 元，超出每分钟 0.05 元</h3><p>当前费用：<strong>' + costB.toFixed(2) + ' 元</strong></p></div>' +
      '</div>' +
      '<div class="quote-callout"><strong>决策结论（' + m + ' 分钟）：</strong>' + winner + '（临界交点在 x = 40 分钟，费用均为 2.00 元）</div>' +

      '<h3 style="margin:16px 0 8px;font-size:15px">课堂高阶提问升级清单（把“选哪个”换成“说思路”）</h3>' +
      '<table class="solo-table"><thead><tr><th>低阶提问</th><th>高阶思维提问</th></tr></thead><tbody>' +
      '<tr><td>已知 y = 2x + 3，求 x = 1 时 y 的值</td><td>这个分段计费模型里，斜率 k 的现实意义是什么？什么条件下更省方案会反转？</td></tr>' +
      '<tr><td>求证这两条线段相等</td><td>图形在旋转，什么在变、什么不变？旋转角任意取，你的辅助线还成立吗？</td></tr>' +
      '<tr><td>这道题选 A 还是选 B？</td><td>两种解法结果矛盾了，是计算错，还是模型前提选错了？</td></tr>' +
      '</tbody></table>' +
      '<div class="source-note">教研框架参考：<a href="https://mp.weixin.qq.com/s/I5PrDiS71jY2qYnIwtJnQw" target="_blank" rel="noopener">《让思维被看见：初中数学课堂里的高阶学习，长什么样》</a></div></div>';
  }

  function render() {
    var html = [];
    html.push('<section class="labs-hero">');
    html.push('<h1>互动可视化实验室 × 化学活页台 × 数学高阶思维镜</h1>');
    html.push('<p>把「想象一下」变成「亲眼看见」：亲手拖动函数与几何滑块、操作初高中化学对照实验，并用布鲁姆 × SOLO 五层框架打通数学建模高阶思维。</p>');
    html.push('</section>');

    html.push('<div class="labs-tabs" role="tablist">');
    [
      { id: 'math_viz', label: '① 数学可视化实验室（函数/椭圆）' },
      { id: 'chem_lab', label: '② 化学活页实验台（生锈/电解/CH₄）' },
      { id: 'math_hot', label: '③ 数学高阶思维与 SOLO 镜' }
    ].forEach(function (t) {
      html.push('<button type="button" class="labs-tab' + (state.tab === t.id ? ' on' : '') + '" data-ltab="' + t.id + '">' + t.label + '</button>');
    });
    html.push('</div>');

    html.push(state.tab === 'math_viz' ? renderMathViz() : (state.tab === 'chem_lab' ? renderChemLab() : renderMathHot()));
    ROOT.innerHTML = html.join('');

    ROOT.querySelectorAll('[data-ltab]').forEach(function (btn) {
      btn.addEventListener('click', function () { state.tab = btn.getAttribute('data-ltab'); render(); });
    });

    function bindRange(id, key, parseFn) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', function () { state[key] = parseFn(el.value); render(); });
    }
    bindRange('sl-A', 'A', parseFloat);
    bindRange('sl-w', 'w', parseFloat);
    bindRange('sl-phi', 'phi', parseFloat);
    bindRange('sl-ell', 'ellAngle', parseInt);
    bindRange('sl-rust', 'rustDay', parseInt);
    bindRange('sl-elec', 'elecTime', parseInt);
    bindRange('sl-ch4', 'ch4Angle', parseInt);
    bindRange('sl-bike', 'bikeMins', parseInt);

    var btnElec = document.getElementById('btn-elec');
    if (btnElec) btnElec.addEventListener('click', function () { state.elecOn = !state.elecOn; render(); });
  }

  render();
})();
