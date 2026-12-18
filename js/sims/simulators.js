/* ============================================================
   交互式算法模拟器集合 (零外部依赖，兼容 file:// 与 http://)
   ============================================================ */
window.MeshLab = window.MeshLab || {};

window.MeshLab.Sims = (function () {
  // ------------------------------------------------------------
  // 0. 首页 Blender 协同视口精密 SVG 示意图
  // ------------------------------------------------------------
  function renderViewportHeroSVG() {
    return `
    <svg viewBox="0 0 760 300" width="100%" style="display:block;background:#0e1116;">
      <defs>
        <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1b2029" stroke-width="1"/>
        </pattern>
        <linearGradient id="meshTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2c3545"/>
          <stop offset="100%" stop-color="#1e242f"/>
        </linearGradient>
      </defs>
      <!-- 视口网格背景 -->
      <rect width="540" height="300" fill="url(#grid)"/>
      <!-- 地平透视线 -->
      <line x1="0" y1="215" x2="540" y2="215" stroke="#28303e" stroke-dasharray="4 4"/>
      <line x1="270" y1="120" x2="40" y2="290" stroke="#232a36"/>
      <line x1="270" y1="120" x2="500" y2="290" stroke="#232a36"/>

      <!-- 3D 共享网格示意（桌台 + 挤出凸台） -->
      <g transform="translate(175,92)">
        <!-- 底座侧面 -->
        <polygon points="20,100 105,135 190,100 190,132 105,167 20,132" fill="#1b202a" stroke="#475368" stroke-width="1.5"/>
        <!-- 顶面 F#104（被 Alice 平移高亮） -->
        <polygon points="20,100 105,65 190,100 105,135" fill="url(#meshTop)" stroke="#4cc2ff" stroke-width="2"/>
        <!-- Bob 挤出凸台（对齐在最新顶面上） -->
        <polygon points="75,88 105,75 135,88 105,101" fill="rgba(245,121,42,0.28)" stroke="#f5792a" stroke-width="2"/>
        <polygon points="75,54 105,41 135,54 105,67" fill="rgba(245,121,42,0.45)" stroke="#f5792a" stroke-width="2"/>
        <line x1="75" y1="88" x2="75" y2="54" stroke="#f5792a" stroke-width="1.8"/>
        <line x1="135" y1="88" x2="135" y2="54" stroke="#f5792a" stroke-width="1.8"/>
        <line x1="105" y1="101" x2="105" y2="67" stroke="#f5792a" stroke-width="1.8"/>
        <!-- 持久 ID 锚点 -->
        <circle cx="105" cy="135" r="3.5" fill="#4cc2ff"/>
        <text x="113" y="140" fill="#4cc2ff" font-size="11" font-family="monospace">F#104 (PID)</text>
        <circle cx="105" cy="41" r="3.5" fill="#f5792a"/>
        <text x="142" y="54" fill="#f5792a" font-size="11" font-family="monospace">F#201 挤出对齐</text>
      </g>

      <!-- Alice 视锥（左侧青色） -->
      <g>
        <polygon points="48,74 96,52 96,96" fill="rgba(76,194,255,0.12)" stroke="#4cc2ff" stroke-width="1.5"/>
        <line x1="96" y1="74" x2="210" y2="175" stroke="#4cc2ff" stroke-width="1.3" stroke-dasharray="5 3"/>
        <rect x="20" y="34" width="160" height="24" rx="4" fill="#15222c" stroke="#4cc2ff"/>
        <text x="30" y="50" fill="#4cc2ff" font-size="11.5" font-weight="bold">Alice · 平移顶面 +2cm</text>
      </g>

      <!-- Bob 视锥（右侧橙色） -->
      <g>
        <polygon points="492,70 444,48 444,92" fill="rgba(245,121,42,0.14)" stroke="#f5792a" stroke-width="1.5"/>
        <line x1="444" y1="70" x2="310" y2="138" stroke="#f5792a" stroke-width="1.3" stroke-dasharray="5 3"/>
        <rect x="360" y="28" width="166" height="24" rx="4" fill="#2b1c14" stroke="#f5792a"/>
        <text x="370" y="44" fill="#f5792a" font-size="11.5" font-weight="bold">Bob · 挤出凸台 +2cm</text>
      </g>

      <!-- 底部视口状态角标 -->
      <rect x="14" y="264" width="286" height="24" rx="4" fill="rgba(16,19,24,0.88)" stroke="#2e343e"/>
      <circle cx="26" cy="276" r="4" fill="#3dd68c"/>
      <text x="36" y="280" fill="#a9b2c0" font-size="11" font-family="monospace">Blender 4.5 · 语义重放合并 · 零锁阻塞</text>

      <!-- 右侧仿真 Blender N-Panel 侧栏 -->
      <rect x="540" y="0" width="220" height="300" fill="#191c22"/>
      <line x1="540" y1="0" x2="540" y2="300" stroke="#2e343e"/>
      <rect x="554" y="14" width="192" height="26" rx="4" fill="#1d3326" stroke="#3dd68c"/>
      <circle cx="568" cy="27" r="4" fill="#3dd68c"/>
      <text x="579" y="31" fill="#3dd68c" font-size="11.5" font-family="monospace" font-weight="bold">MERGE-SERVER ONLINE</text>

      <text x="556" y="62" fill="#768091" font-size="11" font-weight="bold">本轮并发操作队列</text>
      <rect x="554" y="70" width="192" height="36" rx="4" fill="#22262d" stroke="#2e343e"/>
      <text x="564" y="85" fill="#4cc2ff" font-size="11.5" font-family="monospace">op1 · Alice MOVE F#104</text>
      <text x="564" y="100" fill="#768091" font-size="10.5">读写集: 1-ring (4 顶点)</text>

      <rect x="554" y="112" width="192" height="36" rx="4" fill="#22262d" stroke="#2e343e"/>
      <text x="564" y="127" fill="#f5792a" font-size="11.5" font-family="monospace">op2 · Bob EXTRUDE F#104</text>
      <text x="564" y="142" fill="#768091" font-size="10.5">触发排序: op1 → op2</text>

      <text x="556" y="172" fill="#768091" font-size="11" font-weight="bold">合并结果实时遥测</text>
      <rect x="554" y="180" width="192" height="104" rx="4" fill="#121418" stroke="#2e343e"/>
      <text x="564" y="200" fill="#a9b2c0" font-size="11.5">保留操作: <tspan fill="#3dd68c" font-weight="bold">2 / 2 (丢失 0%)</tspan></text>
      <text x="564" y="220" fill="#a9b2c0" font-size="11.5">过时状态: <tspan fill="#3dd68c" font-weight="bold">已对齐最新位置</tspan></text>
      <text x="564" y="240" fill="#a9b2c0" font-size="11.5">核心合并: <tspan fill="#4cc2ff" font-family="monospace">9.4 ms</tspan></text>
      <text x="564" y="260" fill="#a9b2c0" font-size="11.5">补丁下发: <tspan fill="#f7c948" font-family="monospace">0.31 ms</tspan></text>
    </svg>`;
  }

  // ------------------------------------------------------------
  // 1. 交互实验 #1：双人并发冲突与「过时」探针 (支持迷你版 & 完整版)
  // ------------------------------------------------------------
  function mountProbeSim(container, isMini) {
    let mode = "init";

    const states = {
      init: {
        badge: "初始状态",
        badgeCls: "badge-cyan",
        tableX: 70,
        bossX: 118,
        bossShow: false,
        bossGhost: false,
        statusColor: "#4cc2ff",
        statusText: "初始桌面 F#104（未编辑）",
        logs: [
          { cls: "info", txt: "[t=0] Alice 与 Bob 同步同一张桌子（顶面 PID = F#104）。" },
          { cls: "info", txt: "[t=1] Alice 本地操作：把桌面 F#104 整体往右平移 +60px。" },
          { cls: "info", txt: "[t=1] Bob 本地操作：基于旧位置，把 F#104 中间往上挤出凸台。" }
        ]
      },
      lww: {
        badge: "直接覆盖 (LWW)",
        badgeCls: "badge-red",
        tableX: 130,
        bossX: 118,
        bossShow: false,
        bossGhost: true,
        statusColor: "#ff5c6c",
        statusText: "Bob 的挤出被整块覆盖丢失！",
        logs: [
          { cls: "warn", txt: "[策略] 直接覆盖（谁后提交听谁的，传整块死坐标）。" },
          { cls: "err", txt: "[后果] Alice 的最终网格覆盖了 Bob，Bob 辛苦做的凸台彻底消失！" },
          { cls: "err", txt: "[实测] 该策略在主实验中平均丢失率高达 52.82%。" }
        ]
      },
      stale: {
        badge: "静态硬拼 (过时错位)",
        badgeCls: "badge-orange",
        tableX: 130,
        bossX: 118,
        bossShow: true,
        bossGhost: false,
        staleWarn: true,
        statusColor: "#f5792a",
        statusText: "操作虽未丢，但凸台停在旧位置（过时/穿帮）！",
        logs: [
          { cls: "warn", txt: "[策略] 强行拼合双方静态几何增量，不按依赖重放。" },
          { cls: "err", txt: "[后果] 桌面已移到右边，但 Bob 的凸台还悬停在左边旧坐标！" },
          { cls: "warn", txt: "[定义] 这就是“过时”：操作保留了，但没跟上别人最新的改动。" }
        ]
      },
      ours: {
        badge: "语义重放合并 (我们的算法)",
        badgeCls: "badge-green",
        tableX: 130,
        bossX: 178,
        bossShow: true,
        bossGhost: false,
        statusColor: "#3dd68c",
        statusText: "先平移再挤出：0 丢失 + 0 过时，完美对齐！",
        logs: [
          { cls: "info", txt: "[步骤1] 识别读写集交集：Alice(写 F#104) 与 Bob(读 F#104)。" },
          { cls: "ok", txt: "[步骤2] 单向排布：排成 Alice平移 → Bob挤出，不判冲突。" },
          { cls: "ok", txt: "[步骤3] 服务端语义重放：Bob 的凸台自动长在右移后的新桌面上！" }
        ]
      }
    };

    function render() {
      const s = states[mode];
      const svg = `
        <svg viewBox="0 0 360 175" width="100%" style="display:block;">
          <rect width="360" height="175" fill="#0d0f13"/>
          <line x1="16" y1="145" x2="344" y2="145" stroke="#262c36" stroke-width="1.5"/>
          <!-- 旧位置虚线参考框 -->
          <rect x="70" y="96" width="140" height="22" fill="none" stroke="#363f4e" stroke-dasharray="4 3" rx="2"/>
          <text x="72" y="133" fill="#5d6675" font-size="10">旧位置参考</text>

          <!-- 当前桌面 -->
          <rect x="${s.tableX}" y="96" width="140" height="22" fill="#263242" stroke="#4cc2ff" stroke-width="2" rx="3"/>
          <line x1="${s.tableX + 16}" y1="118" x2="${s.tableX + 16}" y2="145" stroke="#4cc2ff" stroke-width="3"/>
          <line x1="${s.tableX + 124}" y1="118" x2="${s.tableX + 124}" y2="145" stroke="#4cc2ff" stroke-width="3"/>
          <text x="${s.tableX + 42}" y="111" fill="#d7f0ff" font-size="11" font-family="monospace">F#104</text>

          <!-- 被丢弃的幽灵凸台（LWW） -->
          ${s.bossGhost ? `
            <rect x="${s.bossX}" y="58" width="44" height="38" fill="rgba(255,92,108,0.1)" stroke="#ff5c6c" stroke-dasharray="4 3" stroke-width="1.6" rx="2"/>
            <line x1="${s.bossX + 8}" y1="66" x2="${s.bossX + 36}" y2="88" stroke="#ff5c6c" stroke-width="2"/>
            <line x1="${s.bossX + 36}" y1="66" x2="${s.bossX + 8}" y2="88" stroke="#ff5c6c" stroke-width="2"/>
            <text x="${s.bossX - 8}" y="49" fill="#ff5c6c" font-size="10.5" font-weight="bold">Bob 凸台丢失</text>
          ` : ""}

          <!-- 保留下来的凸台 -->
          ${s.bossShow ? `
            <rect x="${s.bossX}" y="58" width="44" height="38" fill="${s.staleWarn ? 'rgba(245,121,42,0.22)' : 'rgba(61,214,140,0.22)'}" stroke="${s.staleWarn ? '#f5792a' : '#3dd68c'}" stroke-width="2" rx="2"/>
            <text x="${s.bossX + 6}" y="81" fill="#edf0f5" font-size="10.5" font-family="monospace">凸台</text>
            ${s.staleWarn ? `<text x="${s.bossX - 18}" y="48" fill="#f5792a" font-size="10.5" font-weight="bold">⚠ 停在旧位(过时)</text>` : `<text x="${s.bossX - 12}" y="48" fill="#3dd68c" font-size="10.5" font-weight="bold">✓ 自动对齐</text>`}
          ` : ""}

          <!-- 顶部状态条 -->
          <text x="16" y="22" fill="${s.statusColor}" font-size="12" font-weight="bold">${s.statusText}</text>
        </svg>`;

      container.innerHTML = `
        <div class="sim-toolbar">
          <button class="btn ${mode === 'init' ? 'active' : ''}" data-m="init">1. 并发起点</button>
          <button class="btn ${mode === 'lww' ? 'active' : ''}" data-m="lww">2. 直接覆盖</button>
          <button class="btn ${mode === 'stale' ? 'active' : ''}" data-m="stale">3. 静态硬拼</button>
          <button class="btn ${mode === 'ours' ? 'primary' : ''}" data-m="ours">4. 语义重放 (推荐)</button>
        </div>
        ${isMini ? `
          <div class="sim-canvas-card" style="margin-bottom:10px;">${svg}</div>
          <div class="sim-log-card" style="max-height:130px;">
            ${s.logs.map(l => `<div class="log-line ${l.cls}">${l.txt}</div>`).join("")}
          </div>
        ` : `
          <div class="sim-stage">
            <div class="sim-canvas-card">${svg}</div>
            <div class="sim-log-card">
              <div style="margin-bottom:4px;"><span class="badge-tag ${s.badgeCls}">${s.badge}</span></div>
              ${s.logs.map(l => `<div class="log-line ${l.cls}">${l.txt}</div>`).join("")}
            </div>
          </div>
        `}
      `;

      container.querySelectorAll("button[data-m]").forEach(btn => {
        btn.addEventListener("click", () => {
          mode = btn.dataset.m;
          render();
        });
      });
    }

    render();
  }

  // ------------------------------------------------------------
  // 2. 交互实验 #2：rev6 真实数据基线对比仪 (1.3)
  // ------------------------------------------------------------
  function mountMetricsSim(container) {
    let sceneKey = "main_loss";

    const scenes = {
      main_loss: {
        title: "主实验丢失率（越低越好 · 2~4人，1,080配置）",
        max: 55,
        unit: "%",
        note: "我们的方法（4.89%）在全部 12/12 场景格中显著低于所有基线，包括特意加强过的 CRDT 对手（6.24%）。",
        bars: [
          { name: "我们的算法 (意图优先 v2)", val: 4.89, color: "#3dd68c" },
          { name: "我们的算法 (可串行 v2)", val: 5.00, color: "#4cc2ff" },
          { name: "加强版 CRDT 基线", val: 6.24, color: "#f7c948" },
          { name: "普通 CRDT 基线", val: 8.14, color: "#f5792a" },
          { name: "历史重放 (MeshHisto)", val: 10.66, color: "#e67e22" },
          { name: "整块覆盖 (LWW)", val: 52.82, color: "#ff5c6c" }
        ]
      },
      main_stale: {
        title: "主实验严格过时率（越低越好 · 合并口径）",
        max: 6,
        unit: "%",
        note: "不仅丢得最少，留下来的修改也最少出现“没跟上别人最新改动”的过时错位。",
        bars: [
          { name: "我们的算法 (意图优先 v2)", val: 2.04, color: "#3dd68c" },
          { name: "我们的算法 (可串行 v2)", val: 2.50, color: "#4cc2ff" },
          { name: "加强版 CRDT 基线", val: 2.66, color: "#f7c948" },
          { name: "历史重放 (MeshHisto)", val: 4.17, color: "#f5792a" },
          { name: "普通 CRDT 基线", val: 4.45, color: "#ff5c6c" }
        ]
      },
      common_40k: {
        title: "共同保留 40,965 次衍生操作公平过时率（越低越好）",
        max: 4,
        unit: "%",
        note: "只拿所有算法都共同留下的那 40,965 次操作比拼，彻底排除“丢得多显得过时少”的偏差，我们 0.94% 仍第一。",
        bars: [
          { name: "我们的算法 (意图优先 v2)", val: 0.94, color: "#3dd68c" },
          { name: "我们的算法 (v1 旧版)", val: 1.01, color: "#4cc2ff" },
          { name: "加强版 CRDT 基线", val: 1.17, color: "#f7c948" },
          { name: "历史重放 (MeshHisto)", val: 2.43, color: "#f5792a" },
          { name: "普通 CRDT 基线", val: 3.23, color: "#ff5c6c" }
        ]
      },
      users_68: {
        title: "高并发压测丢失率（6~8人同时改同一物体）",
        max: 32,
        unit: "%",
        note: "人数翻倍到 6~8 人高强度并发时，历史重放丢失飙到 28.51%，我们依然控制在 13.62%（6/6 全显著）。",
        bars: [
          { name: "我们的算法 (意图优先 v2)", val: 13.62, color: "#3dd68c" },
          { name: "加强版 CRDT 基线", val: 17.11, color: "#f7c948" },
          { name: "普通 CRDT 基线", val: 22.40, color: "#f5792a" },
          { name: "历史重放 (MeshHisto)", val: 28.51, color: "#ff5c6c" }
        ]
      }
    };

    function render() {
      const sc = scenes[sceneKey];
      container.innerHTML = `
        <div class="sim-toolbar">
          <button class="btn ${sceneKey === 'main_loss' ? 'primary' : ''}" data-s="main_loss">主实验·丢失率</button>
          <button class="btn ${sceneKey === 'main_stale' ? 'primary' : ''}" data-s="main_stale">主实验·过时率</button>
          <button class="btn ${sceneKey === 'common_40k' ? 'primary' : ''}" data-s="common_40k">4万次公平子集</button>
          <button class="btn ${sceneKey === 'users_68' ? 'primary' : ''}" data-s="users_68">6~8人高并发</button>
        </div>
        <div style="font-weight:700;margin-bottom:12px;color:#edf0f5;">${sc.title}</div>
        <div>
          ${sc.bars.map(b => {
            const pct = Math.min(100, (b.val / sc.max) * 100);
            return `
              <div class="bar-row">
                <div style="color:#c7d0dd;font-size:12.5px;">${b.name}</div>
                <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${b.color};"></div></div>
                <div class="num-mono" style="text-align:right;color:${b.color};">${b.val.toFixed(2)}${sc.unit}</div>
              </div>`;
          }).join("")}
        </div>
        <div class="log-line info" style="margin-top:12px;">💡 结论：${sc.note}</div>
      `;

      container.querySelectorAll("button[data-s]").forEach(btn => {
        btn.addEventListener("click", () => {
          sceneKey = btn.dataset.s;
          render();
        });
      });
    }
    render();
  }

  // ------------------------------------------------------------
  // 3. 交互实验 #3：服务端 merge_round 6 步流水线步进器 (2.1)
  // ------------------------------------------------------------
  function mountPipelineSim(container) {
    let step = 0;

    const steps = [
      {
        title: "第 1 步：持久 ID 锚定与读写集读取",
        short: "1. 持久 ID 摸底",
        detail: "收到 Alice 的 op1（移点）、Bob 的 op2（倒角）、Carol 的 op3（挤出）。用持久 ID 锁定各自目标，并读取 1~2 环实测读写集。",
        logs: [
          { cls: "info", txt: "op1 (Alice): 移动 F#104，写集={V1..4}" },
          { cls: "info", txt: "op2 (Bob):   倒角 E#12，读集={V1..4, E#12}（与 op1 相交）" },
          { cls: "info", txt: "op3 (Carol): 挤出 F#302，读写集独立（无相交）" }
        ]
      },
      {
        title: "第 2 步：操作分类与单向依赖建图",
        short: "2. 依赖图构建",
        detail: "触发 W 单向排布规则：op1(移动) 与 op2(倒角) 不判冲突，连出有向边 op1 → op2；同用户内部只按真实数据依赖连边（DAG）。",
        logs: [
          { cls: "ok", txt: "[W 规则生效] 建立单向边：op1(移动) → op2(倒角)" },
          { cls: "ok", txt: "[DAG 规则] 无假时间链，op3 保持独立分支" },
          { cls: "info", txt: "当前依赖图无死循环，冲突边数 = 0" }
        ]
      },
      {
        title: "第 3 步：精确冲突检测与最大保留取舍",
        short: "3. 最大保留取舍",
        detail: "如果局部存在不可调和的真冲突（如两人同时删/改同一条边）或依赖环，交给 plan_exact 求解最大保留子集，尽量少丢修改。",
        logs: [
          { cls: "ok", txt: "扫描局部连通分量：本轮无需丢弃任何操作！" },
          { cls: "info", txt: "保留集 kept = {op1, op2, op3}，丢弃集 dropped = ∅" }
        ]
      },
      {
        title: "第 4 步：双模式执行与差分重推导 (DRD)",
        short: "4. 执行与重推导",
        detail: "按拓扑顺序重放操作。在意图优先模式下，若某衍生操作受并发修改影响，只抠出 1~2 环局部子网格做差分重推导，把位置拉齐。",
        logs: [
          { cls: "ok", txt: "按序执行 op1 → op2，同时并行执行 op3" },
          { cls: "info", txt: "局部子网格差分重推导检查：输出几何与最新基准严格对齐" }
        ]
      },
      {
        title: "第 5 步：补救式重定位",
        short: "5. 补救重定位",
        detail: "检查是否有操作因为目标面刚好被别人删除而悬空。若有，尝试沿拓扑邻接寻找合理替代位置救活，实在救不活才放弃。",
        logs: [
          { cls: "ok", txt: "所有保留操作目标有效，无需触发重定位补救" },
          { cls: "info", txt: "注：主实验中该步在必要时可救活数百次悬空操作" }
        ]
      },
      {
        title: "第 6 步：局部增量补丁下发",
        short: "6. 增量下发",
        detail: "不传输整张 5 万顶点大网格，只把本轮变动的那几十个点/边/面打包成增量补丁广播，所有客户端 0.3ms 内完成同步并严格一致。",
        logs: [
          { cls: "ok", txt: "生成局部增量补丁：变动 14 顶点 / 18 边 / 7 面" },
          { cls: "ok", txt: "全员广播完成 · Alice / Bob / Carol 网格哈希严格一致！" }
        ]
      }
    ];

    function render() {
      const cur = steps[step];
      const svgNodes = steps.map((st, idx) => {
        const x = 18 + (idx % 3) * 116;
        const y = idx < 3 ? 22 : 106;
        const isCur = idx === step;
        const isDone = idx < step;
        const stroke = isCur ? "#f5792a" : (isDone ? "#3dd68c" : "#363f4e");
        const fill = isCur ? "rgba(245,121,42,0.18)" : (isDone ? "rgba(61,214,140,0.1)" : "#161a21");
        return `
          <g style="cursor:pointer;" data-jump="${idx}">
            <rect x="${x}" y="${y}" width="102" height="46" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="${isCur ? 2.2 : 1.3}"/>
            <text x="${x + 51}" y="${y + 27}" text-anchor="middle" fill="${isCur ? '#fff' : '#c7d0dd'}" font-size="11" font-weight="${isCur ? 'bold' : 'normal'}">${st.short}</text>
          </g>`;
      }).join("");

      const svg = `
        <svg viewBox="0 0 364 172" width="100%" style="display:block;">
          <rect width="364" height="172" fill="#0d0f13"/>
          <!-- 连接箭头 -->
          <line x1="120" y1="45" x2="134" y2="45" stroke="#475368" stroke-width="2"/>
          <line x1="236" y1="45" x2="250" y2="45" stroke="#475368" stroke-width="2"/>
          <path d="M 301 68 L 301 86 L 69 86 L 69 106" fill="none" stroke="#475368" stroke-width="1.8" stroke-dasharray="4 3"/>
          <line x1="120" y1="129" x2="134" y2="129" stroke="#475368" stroke-width="2"/>
          <line x1="236" y1="129" x2="250" y2="129" stroke="#475368" stroke-width="2"/>
          ${svgNodes}
        </svg>`;

      container.innerHTML = `
        <div class="sim-toolbar">
          <button class="btn" id="pipe-prev" ${step === 0 ? 'disabled' : ''}>← 上一步</button>
          <button class="btn primary" id="pipe-next">${step === 5 ? '重新从第 1 步开始' : '下一步 →'}</button>
          <span class="badge-mono">步骤 ${step + 1} / 6（也可直接点图上节点跳转）</span>
        </div>
        <div class="sim-stage">
          <div class="sim-canvas-card">${svg}</div>
          <div class="sim-log-card">
            <div style="font-weight:700;color:#f5792a;margin-bottom:4px;">${cur.title}</div>
            <div style="font-family:var(--font-sans);color:#c7d0dd;margin-bottom:6px;line-height:1.5;">${cur.detail}</div>
            ${cur.logs.map(l => `<div class="log-line ${l.cls}">${l.txt}</div>`).join("")}
          </div>
        </div>
      `;

      container.querySelector("#pipe-prev").addEventListener("click", () => {
        if (step > 0) { step--; render(); }
      });
      container.querySelector("#pipe-next").addEventListener("click", () => {
        step = (step + 1) % 6;
        render();
      });
      container.querySelectorAll("g[data-jump]").forEach(g => {
        g.addEventListener("click", () => {
          step = Number(g.dataset.jump);
          render();
        });
      });
    }
    render();
  }

  // ------------------------------------------------------------
  // 4. 交互实验 #4：v2 三项升级开关消融实验室 (2.2)
  // ------------------------------------------------------------
  function mountAblationSim(container) {
    let cfg = { W: true, RB: true, DAG: true };

    function computeMetrics() {
      // 基于 rev6_main / rev6_ablation 真实消融方向与锚点数字
      const loss = 4.89 + (cfg.W ? 0 : 0.78) + (cfg.DAG ? 0 : 0.06);
      const serialStale = 2.46 + (cfg.RB ? 0 : 0.21) + (cfg.W ? 0 : 0.05);
      const drdCount = 6561 + (cfg.DAG ? 0 : 3644) + (cfg.RB ? 0 : 273);
      const serialRate300 = 53.74 - (cfg.DAG ? 0 : 12.15) - (cfg.W ? 0 : 1.1);
      const rescued = cfg.W ? 8032 : 0;
      return {
        loss: loss.toFixed(2) + "%",
        serialStale: serialStale.toFixed(2) + "%",
        drdCount: drdCount.toLocaleString(),
        serialRate300: serialRate300.toFixed(2) + "%",
        rescued: rescued.toLocaleString() + " 对"
      };
    }

    function render() {
      const m = computeMetrics();
      const notes = [];
      if (cfg.W) notes.push({ cls: "ok", txt: "[W 开启] 移动 vs 倒角排成单向边，主实验多救回 8,032 对操作，丢失率直降 ~0.78%。" });
      else notes.push({ cls: "err", txt: "[W 关闭] 移动与倒角直接判互斥冲突，白白多丢 8,032 对可共存操作！" });

      if (cfg.RB) notes.push({ cls: "ok", txt: "[RB 开启] 用 1~2 环实测读集建边，可串行过时率压至 2.46%，省去 273 次无谓重推导。" });
      else notes.push({ cls: "warn", txt: "[RB 关闭] 仅凭目标面粗略排序，可串行过时率恶化至 2.67%（p = 0.00083）。" });

      if (cfg.DAG) notes.push({ cls: "ok", txt: "[DAG 开启] 拆掉同用户假时间链，差分重推导骤降 35.7%，长间隔可串行率达 53.74%。" });
      else notes.push({ cls: "err", txt: "[DAG 关闭] 同用户操作强行串成死链，假死循环激增，重推导暴涨回 10,205 次！" });

      container.innerHTML = `
        <div class="sim-toolbar">
          <button class="btn primary" id="ab-all-on">一键全开 (v2 完整版)</button>
          <button class="btn" id="ab-all-off">一键全关 (退回 v1 旧版)</button>
          <span class="badge-mono">点击下方卡片单独开关任意一项</span>
        </div>
        <div class="toggle-row">
          <button class="toggle-card ${cfg.W ? 'on' : ''}" data-k="W">
            <div class="toggle-head"><span>W · 单向排布</span><span class="switch-pill">${cfg.W ? 'ON' : 'OFF'}</span></div>
            <div style="font-size:12px;color:#a9b2c0;">移动与倒角排成“先移后倒”，不再直接判冲突</div>
          </button>
          <button class="toggle-card ${cfg.RB ? 'on' : ''}" data-k="RB">
            <div class="toggle-head"><span>RB · 实测读集</span><span class="switch-pill">${cfg.RB ? 'ON' : 'OFF'}</span></div>
            <div style="font-size:12px;color:#a9b2c0;">按 1~2 环实测读集连边，减少误判与重算</div>
          </button>
          <button class="toggle-card ${cfg.DAG ? 'on' : ''}" data-k="DAG">
            <div class="toggle-head"><span>DAG · 同用户偏序</span><span class="switch-pill">${cfg.DAG ? 'ON' : 'OFF'}</span></div>
            <div style="font-size:12px;color:#a9b2c0;">同人改不同部位不硬串链，消除假死循环</div>
          </button>
        </div>

        <div class="kpi-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:12px;">
          <div class="kpi-box">
            <div class="kpi-label">主实验丢失率</div>
            <div class="kpi-val ${cfg.W ? 'c-green' : 'c-orange'}" style="font-size:21px;">${m.loss}</div>
            <div class="kpi-sub">救回操作：${m.rescued}</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">可串行过时率</div>
            <div class="kpi-val ${cfg.RB ? 'c-cyan' : 'c-orange'}" style="font-size:21px;">${m.serialStale}</div>
            <div class="kpi-sub">越低代表排序越准</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">差分重推导次数</div>
            <div class="kpi-val ${cfg.DAG ? 'c-green' : 'c-orange'}" style="font-size:21px;">${m.drdCount}</div>
            <div class="kpi-sub">全开时压降 35.7%</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">长间隔整轮可串行率</div>
            <div class="kpi-val ${cfg.DAG ? 'c-yellow' : 'c-orange'}" style="font-size:21px;">${m.serialRate300}</div>
            <div class="kpi-sub">Δ=300s 高难度场景</div>
          </div>
        </div>

        <div class="sim-log-card">
          ${notes.map(n => `<div class="log-line ${n.cls}">${n.txt}</div>`).join("")}
        </div>
      `;

      container.querySelector("#ab-all-on").addEventListener("click", () => { cfg = { W: true, RB: true, DAG: true }; render(); });
      container.querySelector("#ab-all-off").addEventListener("click", () => { cfg = { W: false, RB: false, DAG: false }; render(); });
      container.querySelectorAll(".toggle-card").forEach(card => {
        card.addEventListener("click", () => {
          const k = card.dataset.k;
          cfg[k] = !cfg[k];
          render();
        });
      });
    }
    render();
  }

  // ------------------------------------------------------------
  // 5. 交互实验 #5：差分重推导 & 补救式重定位沙盒 (2.3)
  // ------------------------------------------------------------
  function mountDrdSim(container) {
    let tab = "drd";
    let drdOn = true;
    let retargetTriggered = false;

    function render() {
      if (tab === "drd") {
        const rate = drdOn ? 33.54 : 79.30;
        container.innerHTML = `
          <div class="sim-toolbar">
            <button class="btn primary" data-t="drd">子实验 A：差分重推导 (DRD)</button>
            <button class="btn" data-t="retarget">子实验 B：补救式重定位</button>
          </div>
          <div class="sim-toolbar">
            <button class="btn ${!drdOn ? 'active' : ''}" id="btn-drd-off">关闭重推导（可串行模式）</button>
            <button class="btn ${drdOn ? 'green' : ''}" id="btn-drd-on">开启局部差分重推导（意图优先模式）</button>
          </div>
          <div class="sim-stage">
            <div class="sim-canvas-card">
              <div style="font-size:13px;color:#a9b2c0;margin-bottom:8px;">483 次真实触发局部重算的子集 · 严格过时率</div>
              <div class="kpi-val ${drdOn ? 'c-green' : 'c-orange'}" style="font-size:36px;margin-bottom:10px;">${rate.toFixed(2)}%</div>
              <div class="bar-track" style="height:22px;margin-bottom:12px;">
                <div class="bar-fill" style="width:${rate}%;background:${drdOn ? '#3dd68c' : '#ff5c6c'};"></div>
              </div>
              <div style="font-size:12.5px;color:#a9b2c0;">
                ${drdOn
                  ? "✓ 修好了 <strong style='color:#3dd68c;'>238 次</strong> 过时，仅新引入 <strong style='color:#f5792a;'>17 次</strong>（收益比 14 : 1）！"
                  : "⚠ 不做局部重推导时，这 483 次交叉衍生操作有近八成（79.30%）会出现过时错位。"}
              </div>
            </div>
            <div class="sim-log-card">
              <div class="log-line info">[范围] 仅抠出受影响的 1~2 环微型子网格重算，不碰整张大网格。</div>
              <div class="log-line ${drdOn ? 'ok' : 'warn'}">[实测] 全部 45,578 次公共衍生操作整体过时率：2.49% → 1.97%（修 283 vs 引 48）。</div>
              <div class="log-line ok">[稳定性] 主实验 rev6_main 中差分重推导失败次数 drd_fail = 0。</div>
            </div>
          </div>
        `;
        container.querySelector("#btn-drd-off").addEventListener("click", () => { drdOn = false; render(); });
        container.querySelector("#btn-drd-on").addEventListener("click", () => { drdOn = true; render(); });
      } else {
        container.innerHTML = `
          <div class="sim-toolbar">
            <button class="btn" data-t="drd">子实验 A：差分重推导 (DRD)</button>
            <button class="btn primary" data-t="retarget">子实验 B：补救式重定位</button>
          </div>
          <div class="sim-toolbar">
            <button class="btn ${!retargetTriggered ? 'active' : ''}" id="btn-rt-reset">1. 目标面 F#104 被 Alice 删除</button>
            <button class="btn ${retargetTriggered ? 'green' : ''}" id="btn-rt-go">2. 触发补救式重定位救活 Bob 操作</button>
          </div>
          <div class="sim-stage">
            <div class="sim-canvas-card">
              <svg viewBox="0 0 340 140" width="100%" style="display:block;">
                <rect width="340" height="140" fill="#0d0f13"/>
                <rect x="26" y="38" width="84" height="64" rx="4" fill="#1e242e" stroke="#475368"/>
                <text x="48" y="74" fill="#a9b2c0" font-size="11" font-family="monospace">F#103</text>

                <rect x="128" y="38" width="84" height="64" rx="4" fill="rgba(255,92,108,0.12)" stroke="#ff5c6c" stroke-dasharray="4 3"/>
                <text x="142" y="68" fill="#ff5c6c" font-size="11" font-family="monospace">F#104(已删)</text>

                <rect x="230" y="38" width="84" height="64" rx="4" fill="${retargetTriggered ? 'rgba(61,214,140,0.22)' : '#1e242e'}" stroke="${retargetTriggered ? '#3dd68c' : '#475368'}" stroke-width="${retargetTriggered ? 2.2 : 1}"/>
                <text x="248" y="74" fill="${retargetTriggered ? '#3dd68c' : '#a9b2c0'}" font-size="11" font-family="monospace">F#105(邻面)</text>

                ${retargetTriggered ? `<path d="M 170 34 Q 220 8 268 34" fill="none" stroke="#3dd68c" stroke-width="2" marker-end="url(#arr)"/>` : ""}
              </svg>
            </div>
            <div class="sim-log-card">
              <div class="log-line err">[冲突] Bob 计划对 F#104 挤出，但 Alice 在同轮删掉了 F#104。</div>
              ${retargetTriggered
                ? `<div class="log-line ok">[重定位] 沿拓扑邻接检测到存活的共享边邻面 F#105，成功救活 Bob 的编辑意图！</div>
                   <div class="log-line info">[数据] W 升级上线后，很多原本靠重定位硬救的案例被提前优雅排好，重定位触发从 1,116 次降为 625 次。</div>`
                : `<div class="log-line warn">[等待] 点击上方“触发补救式重定位”，查看系统如何沿拓扑邻接寻找替代位置。</div>`}
            </div>
          </div>
        `;
        container.querySelector("#btn-rt-reset").addEventListener("click", () => { retargetTriggered = false; render(); });
        container.querySelector("#btn-rt-go").addEventListener("click", () => { retargetTriggered = true; render(); });
      }

      container.querySelectorAll("button[data-t]").forEach(btn => {
        btn.addEventListener("click", () => { tab = btn.dataset.t; render(); });
      });
    }
    render();
  }

  // ------------------------------------------------------------
  // 6. 交互模块地图：Blender 4.5 原型结构与 5 万顶点耗时透视 (3.1)
  // ------------------------------------------------------------
  function mountPerfSim(container) {
    let optMode = "current";
    let activeMod = "c1_round";

    const modules = {
      c1_server: { name: "c1_server.py", role: "服务端主控", desc: "接收多客户端并发操作包、按同步间隔打包轮次、维护权威 Blender BMesh 状态并广播增量补丁。" },
      c1_round: { name: "c1_round.py", role: "每轮核心合并引擎", desc: "实现 6 步流水线：持久 ID 锚定、读写集提取、依赖建图、双模式重放、选择性撤销阻断检查（undo_blocker）。" },
      plan_exact: { name: "plan_exact.py", role: "精确冲突取舍求解器", desc: "针对发生互相咬合的局部冲突连通分量，求解最大化保留操作数的精确方案，避免启发式乱丢修改。" },
      sim_collab: { name: "sim_collab.py", role: "大规模多基线仿真器", desc: "驱动 11 组实验 64,872 次自动化测试，内置用户行为模型、5 种基线对照与独立过时验证器。" },
      client_addon: { name: "Blender 客户端插件", role: "视口操作捕获", desc: "挂接在建模师本地 Blender 4.5 中，无感记录每次语义操作参数与目标持久 ID，本地零等待流畅操作。" },
      patch_apply: { name: "局部补丁安装器", role: "0.3ms 极速同步", desc: "收到服务端增量补丁后，仅按持久 ID 局部更新变动点/边/面，5 万顶点模型下实测仅 0.25~0.36 ms。" }
    };

    function render() {
      const isOpt = optMode === "optimized";
      const mod = modules[activeMod];

      container.innerHTML = `
        <div class="sim-toolbar">
          <button class="btn ${!isOpt ? 'primary' : ''}" id="pf-cur">当前调试版实测 (180~220 ms)</button>
          <button class="btn ${isOpt ? 'green' : ''}" id="pf-opt">改增量快照 + 关调试自检 (~15 ms)</button>
        </div>

        <div style="font-size:13px;color:#a9b2c0;margin-bottom:4px;">
          ${isOpt
            ? "优化后预期耗时构成（移除整网全量备份与调试期全网巡检）：总计约 <strong style='color:#3dd68c;'>12 ~ 18 ms</strong>"
            : "50,000 顶点实测耗时构成（box90, 2~8人并发）：中位数 <strong style='color:#f5792a;'>180 ~ 220 ms</strong>"}
        </div>

        ${isOpt ? `
          <div class="stacked-bar">
            <div class="stacked-seg" style="width:65%;background:#3dd68c;">核心局部合并 7.8~12.9ms</div>
            <div class="stacked-seg" style="width:25%;background:#4cc2ff;">增量快照 ~3ms</div>
            <div class="stacked-seg" style="width:10%;background:#f7c948;">补丁 0.3ms</div>
          </div>
        ` : `
          <div class="stacked-bar">
            <div class="stacked-seg" style="width:71%;background:#ff5c6c;color:#fff;">调试期整网快照 71% (132~156ms)</div>
            <div class="stacked-seg" style="width:18%;background:#f5792a;color:#111;">全网自检 18%</div>
            <div class="stacked-seg" style="width:7%;background:#3dd68c;">核心 5%</div>
            <div class="stacked-seg" style="width:4%;background:#4cc2ff;">其他</div>
          </div>
        `}

        <div style="margin-top:16px;font-weight:700;font-size:13.5px;margin-bottom:8px;">点选下方 6 个原型模块查看职责：</div>
        <div class="sim-toolbar" style="margin-bottom:10px;">
          ${Object.keys(modules).map(k => `
            <button class="btn ${activeMod === k ? 'active' : ''}" data-mod="${k}">${modules[k].name}</button>
          `).join("")}
        </div>
        <div class="log-line info">
          <strong>${mod.name}（${mod.role}）</strong>：${mod.desc}
        </div>
      `;

      container.querySelector("#pf-cur").addEventListener("click", () => { optMode = "current"; render(); });
      container.querySelector("#pf-opt").addEventListener("click", () => { optMode = "optimized"; render(); });
      container.querySelectorAll("button[data-mod]").forEach(btn => {
        btn.addEventListener("click", () => { activeMod = btn.dataset.mod; render(); });
      });
    }
    render();
  }

  // ------------------------------------------------------------
  // 7. 交互实验 #6：协同撤销阻断 (undo_blocker) 时间轴模拟器 (3.2)
  // ------------------------------------------------------------
  function mountUndoSim(container) {
    let selectedId = null;

    const history = [
      { id: "r1", user: "Alice", color: "#4cc2ff", action: "平移底座 V#01..04", write: "底座顶点", blockedBy: null, reason: "后续操作未直接依赖底座旧位置，可安全选择性撤销（仅局部回退）。" },
      { id: "r2", user: "Alice", color: "#4cc2ff", action: "挤出顶面 F#104 → 生成 F#201", write: "新面 F#201", blockedBy: "r4 (Bob)", reason: "被 undo_blocker 阻断！因为 Bob 在 r4 中直接基于你生成的新面 F#201 做了内插挖洞，强行撤销会炸毁队友的工作。" },
      { id: "r3", user: "Bob",   color: "#f5792a", action: "左腿边 E#08 倒角", write: "左腿倒角面", blockedBy: null, reason: "后续无人读写左腿倒角面，允许 Bob 独立安全撤销，完全不影响 Alice。" },
      { id: "r4", user: "Bob",   color: "#f5792a", action: "在 F#201 上内插挖洞", write: "F#201 洞口", blockedBy: null, reason: "这是当前链条的末端操作，Bob 可以随时安全撤销（撤销后，Alice 的 r2 也就解除了阻断）。" },
      { id: "r5", user: "Alice", color: "#4cc2ff", action: "右侧边 E#12 环切", write: "右侧环切边", blockedBy: null, reason: "无人依赖该环切边，允许安全选择性撤销。" }
    ];

    function render() {
      const sel = history.find(h => h.id === selectedId);

      container.innerHTML = `
        <div style="font-size:13px;color:#a9b2c0;margin-bottom:10px;">
          点击下方时间轴中任意一步操作，模拟向服务端发起<strong>选择性撤销</strong>请求：
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:9px;margin-bottom:14px;">
          ${history.map(h => {
            const isSel = h.id === selectedId;
            const isBlocker = sel && sel.blockedBy && sel.blockedBy.startsWith(h.id);
            let border = "#2e343e";
            if (isSel) border = h.blockedBy ? "#ff5c6c" : "#3dd68c";
            else if (isBlocker) border = "#f7c948";
            return `
              <button class="toggle-card" data-hid="${h.id}" style="border-color:${border};${isSel ? 'background:rgba(255,255,255,0.06);' : ''}">
                <div class="toggle-head">
                  <span style="color:${h.color};font-family:monospace;">${h.id} · ${h.user}</span>
                  ${isBlocker ? `<span class="badge-tag badge-orange">阻断源</span>` : ""}
                </div>
                <div style="font-size:12.5px;color:#edf0f5;margin:4px 0;">${h.action}</div>
                <div style="font-size:11px;color:#768091;">产出: ${h.write}</div>
              </button>`;
          }).join("")}
        </div>
        <div class="sim-log-card">
          ${!sel
            ? `<div class="log-line info">👆 请点选上面任意一步（推荐先试试点 <strong>r2</strong> 再点 <strong>r3</strong> 或 <strong>r4</strong>）。</div>`
            : sel.blockedBy
              ? `<div class="log-line err">⛔ 撤销被拒绝：target = ${sel.id} (${sel.user}) · blocking_rev = ${sel.blockedBy}</div>
                 <div class="log-line warn">原因：${sel.reason}</div>`
              : `<div class="log-line ok">✅ 允许安全选择性撤销：target = ${sel.id} (${sel.user}) · 无下游冲突依赖</div>
                 <div class="log-line info">说明：${sel.reason}</div>`
          }
        </div>
      `;

      container.querySelectorAll("button[data-hid]").forEach(btn => {
        btn.addEventListener("click", () => {
          selectedId = btn.dataset.hid;
          render();
        });
      });
    }
    render();
  }

  // ------------------------------------------------------------
  // 8. 通关自测 + 8 张导师追问翻牌卡 (3.3)
  // ------------------------------------------------------------
  function mountQuizAndFlip(container) {
    const quizzes = window.MeshLab.DATA.quizzes;
    const cards = window.MeshLab.DATA.flipCards;
    const answers = {};
    const flipped = {};

    function render() {
      const answeredCount = Object.keys(answers).length;
      const rightCount = Object.keys(answers).filter(i => answers[i] === quizzes[i].ans).length;

      container.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <h3 style="margin:0;font-size:16px;">第一关：5 题大白话快速自测</h3>
          <span class="badge-mono">已答 ${answeredCount}/5 · 正确 ${rightCount}</span>
        </div>
        <div>
          ${quizzes.map((qz, qi) => {
            const picked = answers[qi];
            return `
              <div class="quiz-item">
                <div class="quiz-q">${qz.q}</div>
                <div class="quiz-opts">
                  ${qz.opts.map((opt, oi) => {
                    let cls = "";
                    if (picked !== undefined) {
                      if (oi === qz.ans) cls = "correct";
                      else if (oi === picked) cls = "wrong";
                    }
                    return `<button class="quiz-opt ${cls}" data-qi="${qi}" data-oi="${oi}">${opt}</button>`;
                  }).join("")}
                </div>
                ${picked !== undefined ? `<div class="quiz-exp">${picked === qz.ans ? "✅ " : "❌ "}${qz.exp}</div>` : ""}
              </div>`;
          }).join("")}
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;margin:24px 0 12px;flex-wrap:wrap;gap:8px;">
          <h3 style="margin:0;font-size:16px;">第二关：8 张导师高频追问翻牌卡（点击翻面看标准回答）</h3>
          <div style="display:flex;gap:8px;">
            <button class="btn" id="flip-all-open">全部翻开</button>
            <button class="btn" id="flip-all-close">全部合上</button>
          </div>
        </div>
        <div class="flip-grid">
          ${cards.map((c, ci) => {
            const isOpen = !!flipped[ci];
            return `
              <div class="flip-card ${isOpen ? 'flipped' : ''}" data-ci="${ci}">
                <div>
                  <span class="badge-tag ${isOpen ? 'badge-green' : 'badge-orange'}">${c.tag}</span>
                  <div class="flip-q">${c.q}</div>
                  ${isOpen ? `<div class="flip-a">${c.a}</div>` : ""}
                </div>
                <div class="flip-hint">${isOpen ? "点击合上卡片 ▴" : "点击翻开看大白话回答 ▾"}</div>
              </div>`;
          }).join("")}
        </div>
      `;

      container.querySelectorAll(".quiz-opt").forEach(btn => {
        btn.addEventListener("click", () => {
          answers[Number(btn.dataset.qi)] = Number(btn.dataset.oi);
          render();
        });
      });
      container.querySelectorAll(".flip-card").forEach(card => {
        card.addEventListener("click", () => {
          const ci = Number(card.dataset.ci);
          flipped[ci] = !flipped[ci];
          render();
        });
      });
      container.querySelector("#flip-all-open").addEventListener("click", () => {
        cards.forEach((_, i) => flipped[i] = true);
        render();
      });
      container.querySelector("#flip-all-close").addEventListener("click", () => {
        cards.forEach((_, i) => flipped[i] = false);
        render();
      });
    }
    render();
  }

  // 分发入口
  function mount(simId, container) {
    if (!simId || !container) return;
    const map = {
      "sim-probe": () => mountProbeSim(container, false),
      "sim-probe-mini": () => mountProbeSim(container, true),
      "sim-metrics": () => mountMetricsSim(container),
      "sim-pipeline": () => mountPipelineSim(container),
      "sim-ablation": () => mountAblationSim(container),
      "sim-drd": () => mountDrdSim(container),
      "sim-perf": () => mountPerfSim(container),
      "sim-undo": () => mountUndoSim(container),
      "sim-quiz-flip": () => mountQuizAndFlip(container)
    };
    if (map[simId]) map[simId]();
  }

  return { renderViewportHeroSVG, mount };
})();
