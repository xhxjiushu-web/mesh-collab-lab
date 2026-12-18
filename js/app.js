/* ============================================================
   应用主控：路由、渲染总览与课程页、进度保存、速查表弹窗
   ============================================================ */
(function () {
  const DATA = window.MeshLab.DATA;
  const Sims = window.MeshLab.Sims;
  const STORAGE_KEY = "mesh_collab_lab_done_v1";

  let currentRoute = "home"; // "home" 或 lesson.id (如 "1-1")
  let doneSet = loadDoneSet();

  function loadDoneSet() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveDoneSet() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(doneSet)));
    } catch (_) {}
  }

  function getLesson(id) {
    return DATA.lessons.find(l => l.id === id);
  }

  function getCategoryLessons(catId) {
    return DATA.lessons.filter(l => l.cat === catId);
  }

  // ---------------- 更新顶部导航与进度计数 ----------------
  function updateHeaderState() {
    const total = DATA.lessons.length;
    document.getElementById("progress-num").textContent = `${doneSet.size} / ${total}`;

    DATA.categories.forEach(c => {
      const list = getCategoryLessons(c.id);
      const doneCnt = list.filter(l => doneSet.has(l.id)).length;
      const el = document.getElementById(`cnt-${c.id}`);
      if (el) el.textContent = `${doneCnt}/${list.length}`;
    });

    const activeCat = currentRoute === "home" ? "home" : (getLesson(currentRoute)?.cat || "home");
    document.querySelectorAll("#top-nav .nav-tab").forEach(tab => {
      tab.classList.toggle("active", tab.dataset.route === activeCat);
    });
  }

  // ---------------- 渲染总览工作台 ----------------
  function renderHome(root) {
    const kpiHtml = DATA.kpis.map(k => `
      <div class="kpi-box">
        <div class="kpi-label">${k.label}</div>
        <div class="kpi-val ${k.cls}">${k.val}</div>
        <div class="kpi-sub">${k.sub}</div>
      </div>`).join("");

    const pillarHtml = DATA.categories.map(c => {
      const list = getCategoryLessons(c.id);
      const doneCnt = list.filter(l => doneSet.has(l.id)).length;
      return `
        <button class="pillar-card" data-open-lesson="${list[0].id}">
          <h3><span>${c.shortTitle}</span><span class="badge-mono">${doneCnt}/${list.length}</span></h3>
          <p>${c.subtitle}</p>
        </button>`;
    }).join("");

    const matrixHtml = DATA.categories.map(c => {
      const list = getCategoryLessons(c.id);
      return `
        <div class="cat-col">
          <div class="cat-col-head">
            <h3>${c.title}</h3>
            <span class="badge-tag badge-orange">${c.badge}</span>
          </div>
          <div class="lesson-list">
            ${list.map(l => {
              const isDone = doneSet.has(l.id);
              return `
                <button class="lesson-item ${isDone ? 'done' : ''}" data-open-lesson="${l.id}">
                  <div>
                    <div class="lesson-item-title"><span class="lesson-num">${l.num}</span>${l.title}</div>
                    <div class="lesson-item-sub">${l.summary}</div>
                  </div>
                  <span class="lesson-status ${isDone ? 'done' : 'todo'}">${isDone ? '已掌握' : '学习'}</span>
                </button>`;
            }).join("")}
          </div>
        </div>`;
    }).join("");

    const tableRowsHtml = DATA.benchmarkRows.map(r => `
      <tr>
        <td><strong>${r.scene}</strong></td>
        <td style="color:var(--text-sub);">${r.metric}</td>
        <td class="num-mono hl-best">${r.ours}</td>
        <td class="num-mono">${r.strongBase}</td>
        <td class="num-mono hl-bad">${r.tradBase}</td>
        <td style="color:var(--text-sub);font-size:12.5px;">${r.note}</td>
      </tr>`).join("");

    root.innerHTML = `
      <div class="hero-grid">
        <!-- 左侧主 Hero -->
        <section class="panel">
          <div class="panel-header">
            <div class="kicker"><span class="sq-orange"></span>Blender 4.5 多人协同网格编辑 · 语义重放合并</div>
            <span class="badge-mono">rev6 / 64,872 runs</span>
          </div>
          <h1 class="hero-title">把多人协同网格合并拆开来看</h1>
          <p class="hero-desc">
            面向无锁并发三维建模的交互式算法实验台。包含 <strong>3 大栏目、9 节大白话核心课、6 个离线实时模拟器、5 道自测与 8 张导师追问翻牌卡</strong>，带你从“两人改同一张桌子为什么打架”一路看透 6 步合并流水线、v2 三项升级与 5 万顶点原型实测。
          </p>
          <div class="viewport-frame">
            ${Sims.renderViewportHeroSVG()}
            <div class="viewport-caption">
              <span class="badge-tag badge-cyan">语义重放示意</span>
              <span>不传整块死坐标、不加排他锁：客户端只发轻量操作，服务端按依赖重放并下发 0.3ms 局部增量补丁。</span>
            </div>
          </div>
          <div class="pillar-cards">${pillarHtml}</div>
        </section>

        <!-- 右侧：指标看板 + 迷你探针 -->
        <div class="right-stack">
          <section class="panel">
            <div class="panel-header">
              <div class="kicker"><span class="sq-orange"></span>rev6 实测数据看板（全量可复现）</div>
              <span class="badge-mono">0 报错</span>
            </div>
            <div class="kpi-grid">${kpiHtml}</div>
          </section>

          <section class="panel">
            <div class="panel-header">
              <div class="kicker"><span class="sq-orange"></span>一分钟直觉探针：覆盖 vs 过时 vs 语义重放</div>
              <span class="badge-tag badge-green">可直接点</span>
            </div>
            <div id="home-mini-probe"></div>
          </section>
        </div>
      </div>

      <!-- 9 节核心课程矩阵 -->
      <section class="section-block">
        <div class="section-title-row">
          <h2>全站 9 节渐进课程矩阵</h2>
          <span>点击任意一节进入交互实验台 · 支持键盘 ← / → 方向键切课</span>
        </div>
        <div class="matrix-grid">${matrixHtml}</div>
      </section>

      <!-- 全场景实测对照大表 -->
      <section class="section-block panel">
        <div class="panel-header">
          <div class="kicker"><span class="sq-orange"></span>多场景实测对照总表（11 组实验 · 64,872 次运行）</div>
          <span class="badge-mono">rev6_main / meshlib / bench_rev4</span>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>测试场景</th>
                <th>核心指标</th>
                <th>我们的算法 (v2)</th>
                <th>最强对照基线</th>
                <th>传统基线 / 瓶颈</th>
                <th>关键说明</th>
              </tr>
            </thead>
            <tbody>${tableRowsHtml}</tbody>
          </table>
        </div>
      </section>

      <footer class="site-footer">
        <span>协同网格合并实验室 · 纯本地静态交互实验台（零外部依赖，离线可用）</span>
        <span>全部数据取自 rev6 仿真与 Blender 4.5 原型实测</span>
      </footer>
    `;

    Sims.mount("sim-probe-mini", document.getElementById("home-mini-probe"));
    root.querySelectorAll("[data-open-lesson]").forEach(el => {
      el.addEventListener("click", () => navigate(el.dataset.openLesson));
    });
  }

  // ---------------- 渲染课程详情页 ----------------
  function renderLesson(root, lessonId) {
    const lesson = getLesson(lessonId);
    if (!lesson) return renderHome(root);

    const idx = DATA.lessons.findIndex(l => l.id === lessonId);
    const prevLesson = idx > 0 ? DATA.lessons[idx - 1] : null;
    const nextLesson = idx < DATA.lessons.length - 1 ? DATA.lessons[idx + 1] : null;
    const isDone = doneSet.has(lesson.id);

    const sidebarHtml = DATA.categories.map(c => {
      const list = getCategoryLessons(c.id);
      return `
        <div class="sidebar-group-title">${c.shortTitle}</div>
        ${list.map(l => `
          <button class="side-link ${l.id === lesson.id ? 'active' : ''}" data-open-lesson="${l.id}">
            <span>${l.num} ${l.title}</span>
            ${doneSet.has(l.id) ? `<span class="side-check">✓</span>` : ""}
          </button>`).join("")}`;
    }).join("");

    const mechHtml = lesson.mechanisms.map(m => `
      <div class="mech-card">
        <h4>${m.title}</h4>
        <p>${m.body}</p>
      </div>`).join("");

    root.innerHTML = `
      <div class="lesson-layout">
        <aside class="sidebar-track">
          ${sidebarHtml}
          <div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;">
            <button class="btn" id="btn-back-home" style="padding:5px 10px;font-size:12px;">← 返回总览</button>
            <button class="btn" id="btn-reset-prog" style="padding:5px 10px;font-size:12px;color:var(--text-muted);">重置进度</button>
          </div>
        </aside>

        <article class="lesson-main">
          <!-- 标题与 30 秒直觉锚点 -->
          <section class="panel">
            <div class="panel-header">
              <div class="kicker"><span class="sq-orange"></span>第 ${lesson.num} 节 · ${DATA.categories.find(c => c.id === lesson.cat).title}</div>
              <span class="badge-tag ${isDone ? 'badge-green' : 'badge-orange'}">${isDone ? '✓ 已掌握' : '学习中'}</span>
            </div>
            <h1 style="margin:0 0 14px;font-size:25px;line-height:1.3;">${lesson.title}</h1>
            <div class="anchor-box">
              <div class="anchor-label">⚡ 30 秒大白话直觉锚点</div>
              <p>${lesson.anchor}</p>
            </div>
            <div class="mech-grid">${mechHtml}</div>
          </section>

          <!-- 交互模拟器区 -->
          ${lesson.simId ? `
            <section class="panel">
              <div class="panel-header">
                <div class="kicker"><span class="sq-orange"></span>${lesson.simTitle}</div>
                <span class="badge-tag badge-cyan">实时交互</span>
              </div>
              <div class="sim-box" id="lesson-sim-mount"></div>
            </section>
          ` : ""}

          <!-- 可展开底层细节 + 诚实边界 -->
          <section class="panel" style="display:flex;flex-direction:column;gap:14px;">
            <details class="deep-dive">
              <summary>🔍 ${lesson.deepDiveTitle}</summary>
              <div class="deep-dive-body">
                <p style="margin:0 0 8px;">${lesson.deepDiveText}</p>
                <pre class="code-block"><code>${escapeHtml(lesson.deepDiveCode)}</code></pre>
              </div>
            </details>
            <div class="boundary-box">
              <strong>⚠ 边界与坦诚说明：</strong>${lesson.boundary}
            </div>
          </section>

          <!-- 底部打卡与翻页 -->
          <div class="lesson-footer">
            <button class="btn ${isDone ? 'green' : 'primary'}" id="btn-toggle-done">
              ${isDone ? '✓ 本节已标记掌握（点击取消）' : '✓ 标记本节已掌握'}
            </button>
            <div style="display:flex;gap:8px;">
              ${prevLesson ? `<button class="btn" id="btn-prev-lesson">← 上一节 (${prevLesson.num})</button>` : ""}
              ${nextLesson ? `<button class="btn primary" id="btn-next-lesson">下一节 (${nextLesson.num}) →</button>` : `<button class="btn green" id="btn-finish-home">完成全部 · 回总览</button>`}
            </div>
          </div>
        </article>
      </div>
    `;

    if (lesson.simId) {
      Sims.mount(lesson.simId, document.getElementById("lesson-sim-mount"));
    }

    root.querySelectorAll("[data-open-lesson]").forEach(el => {
      el.addEventListener("click", () => navigate(el.dataset.openLesson));
    });
    document.getElementById("btn-back-home").addEventListener("click", () => navigate("home"));
    document.getElementById("btn-reset-prog").addEventListener("click", () => {
      doneSet.clear();
      saveDoneSet();
      renderCurrent();
    });
    document.getElementById("btn-toggle-done").addEventListener("click", () => {
      if (doneSet.has(lesson.id)) doneSet.delete(lesson.id);
      else doneSet.add(lesson.id);
      saveDoneSet();
      renderCurrent();
    });
    const prevBtn = document.getElementById("btn-prev-lesson");
    if (prevBtn && prevLesson) prevBtn.addEventListener("click", () => navigate(prevLesson.id));
    const nextBtn = document.getElementById("btn-next-lesson");
    if (nextBtn && nextLesson) nextBtn.addEventListener("click", () => navigate(nextLesson.id));
    const finBtn = document.getElementById("btn-finish-home");
    if (finBtn) finBtn.addEventListener("click", () => navigate("home"));
  }

  // ---------------- 渲染速查对照表弹窗 ----------------
  function renderCheatsheet() {
    const body = document.getElementById("cheatsheet-body");
    body.innerHTML = `
      <div>
        <div style="font-weight:700;margin-bottom:8px;color:var(--accent);">一、8 个核心实测黄金数字（rev6 + 原型）</div>
        <div class="cheat-num-grid">
          ${DATA.cheatNumbers.map(n => `
            <div class="cheat-num-card">
              <div class="val">${n.val}</div>
              <div class="lbl">${n.lbl}</div>
              <div class="desc">${n.desc}</div>
            </div>`).join("")}
        </div>
      </div>

      <div class="mech-grid">
        <div class="mech-card">
          <h4>二、6 步合并流水线速记口诀</h4>
          <p><strong>1 锚 ID</strong>（持久身份证 + 实测读写集）→ <strong>2 建图</strong>（W 单向 + RB 读集 + DAG 偏序）→ <strong>3 取舍</strong>（精确优化少丢修改）→ <strong>4 执行重算</strong>（局部差分重推导）→ <strong>5 重定位</strong>（邻面救活）→ <strong>6 下发补丁</strong>（0.3ms 全员一致）。</p>
        </div>
        <div class="mech-card">
          <h4>三、30 秒纯算法开场白</h4>
          <p>“我做的是 Blender 多人同时改同一个网格的无锁语义合并算法：不传死模型而是传操作，到服务端排顺序重放，并用局部重算压低过时。刚跑完 20 个物体 6 万多次对比，丢失率 4.89%、过时率 2.04%，5 万顶点原型核心合并只要 10ms 左右。”</p>
        </div>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function navigate(route) {
    currentRoute = route;
    window.location.hash = route === "home" ? "" : route;
    renderCurrent();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderCurrent() {
    const root = document.getElementById("app-root");
    updateHeaderState();
    if (currentRoute === "home") renderHome(root);
    else renderLesson(root, currentRoute);
  }

  // ---------------- 全局事件绑定 ----------------
  function init() {
    renderCheatsheet();

    document.getElementById("btn-home").addEventListener("click", () => navigate("home"));
    document.querySelectorAll("#top-nav .nav-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        const r = tab.dataset.route;
        if (r === "home") navigate("home");
        else {
          const first = getCategoryLessons(r)[0];
          if (first) navigate(first.id);
        }
      });
    });

    const modal = document.getElementById("cheatsheet-modal");
    document.getElementById("btn-cheatsheet").addEventListener("click", () => modal.classList.remove("hidden"));
    document.getElementById("btn-close-modal").addEventListener("click", () => modal.classList.add("hidden"));
    modal.addEventListener("click", e => {
      if (e.target === modal) modal.classList.add("hidden");
    });

    // 键盘快捷键：左右键切课，Esc 关弹窗
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        modal.classList.add("hidden");
        return;
      }
      if (currentRoute === "home" || !modal.classList.contains("hidden")) return;
      const idx = DATA.lessons.findIndex(l => l.id === currentRoute);
      if (e.key === "ArrowRight" && idx >= 0 && idx < DATA.lessons.length - 1) {
        navigate(DATA.lessons[idx + 1].id);
      } else if (e.key === "ArrowLeft" && idx > 0) {
        navigate(DATA.lessons[idx - 1].id);
      }
    });

    // 支持直接带 hash 打开
    const h = window.location.hash.replace(/^#/, "");
    if (h && getLesson(h)) currentRoute = h;
    renderCurrent();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
