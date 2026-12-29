/* MimicDuo Editorial Visuals (Light + Dark Native Support)
 * 1. Logarithmic (log10) GPU-Compute Scale Bar (#time-scale-bars)
 * 2. MotrixGrad Engine Comparison Snapshot (#engine-compare-chart) — Paper Table 1 (RTX 5090, 16k envs)
 * 3. Synchronized Full-Library Convergence Curve + 6-Axis Radar Profile (#conv-chart, #radar-chart)
 *    - Nearest-vertex / nearest-edge geometric hit-testing on the radar chart so ALL 7 methods
 *      are effortlessly selectable (outer MimicDuo fill never blocks inner baselines).
 */
(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";

  function isDark() {
    return document.documentElement.dataset.theme === "dark";
  }

  const DARK_SERIES_COLORS = {
    standard: "#6BA8E5",
    xmv6:     "#F08C55",
    now:      "#49C28E",
    best:     "#C38EE2",
    blink:    "#EAB74D",
    instant:  "#9EB0C5",
    nabla:    "#E37A9D",
  };

  function seriesColor(s, dark) {
    return dark && DARK_SERIES_COLORS[s.id] ? DARK_SERIES_COLORS[s.id] : s.color;
  }

  function el(tag, attrs, text) {
    const node = document.createElementNS(NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) node.setAttribute(k, String(v));
      }
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function fmtClock(sec) {
    const s = Math.round(sec);
    if (s < 120) return `${sec.toFixed(1)} s`;
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, "0")}`;
  }

  function distPointToSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax;
    const vy = by - ay;
    const wx = px - ax;
    const wy = py - ay;
    const len2 = vx * vx + vy * vy;
    let t = len2 > 0 ? (wx * vx + wy * vy) / len2 : 0;
    t = Math.max(0, Math.min(1, t));
    const dx = px - (ax + t * vx);
    const dy = py - (ay + t * vy);
    return Math.hypot(dx, dy);
  }

  /* =========================================================================
   * Shared Floating Tooltip
   * ========================================================================= */
  let activeTip = null;
  function ensureTooltip() {
    if (activeTip) return activeTip;
    const tip = document.createElement("div");
    tip.className = "md-chart-tip";
    tip.hidden = true;
    document.body.appendChild(tip);
    activeTip = tip;
    return tip;
  }

  function showTooltip(evt, html) {
    const tip = ensureTooltip();
    tip.innerHTML = html;
    tip.hidden = false;
    const pad = 14;
    const w = tip.offsetWidth || 220;
    const h = tip.offsetHeight || 80;
    let x = evt.clientX + pad;
    let y = evt.clientY - h / 2;
    if (x + w + 12 > window.innerWidth) x = evt.clientX - w - pad;
    if (y < 56) y = 56;
    if (y + h + 12 > window.innerHeight) y = window.innerHeight - h - 12;
    tip.style.left = `${Math.round(x)}px`;
    tip.style.top = `${Math.round(y)}px`;
  }

  function hideTooltip() {
    if (activeTip) activeTip.hidden = true;
  }

  const VENDOR_SVGS = {
    nvidia:
      '<svg class="vendor-ico vendor-ico--nvidia" viewBox="0 3.5 24 17" width="16" height="11.5" fill="currentColor" aria-hidden="true"><path d="M8.948 8.798v-1.43a6.7 6.7 0 0 1 .424-.018c3.922-.124 6.493 3.374 6.493 3.374s-2.774 3.851-5.75 3.851c-.398 0-.787-.062-1.158-.185v-4.346c1.528.185 1.837.857 2.747 2.385l2.04-1.714s-1.492-1.952-4-1.952a6.016 6.016 0 0 0-.796.035m0-4.735v2.138l.424-.027c5.45-.185 9.01 4.47 9.01 4.47s-4.08 4.964-8.33 4.964c-.37 0-.733-.035-1.095-.097v1.325c.3.035.61.062.91.062 3.957 0 6.82-2.023 9.593-4.408.459.371 2.34 1.263 2.73 1.652-2.633 2.208-8.772 3.984-12.253 3.984-.335 0-.653-.018-.971-.053v1.864H24V4.063zm0 10.326v1.131c-3.657-.654-4.673-4.46-4.673-4.46s1.758-1.944 4.673-2.262v1.237H8.94c-1.528-.186-2.73 1.245-2.73 1.245s.68 2.412 2.739 3.11M2.456 10.9s2.164-3.197 6.5-3.533V6.201C4.153 6.59 0 10.653 0 10.653s2.35 6.802 8.948 7.42v-1.237c-4.84-.6-6.492-5.936-6.492-5.936z"/></svg>',
    amd:
      '<svg class="vendor-ico vendor-ico--amd" viewBox="0 8.6 24 6.8" width="32" height="9" fill="currentColor" aria-hidden="true"><path d="M18.324 9.137l1.559 1.56h2.556v2.557L24 14.814V9.137zM2 9.52l-2 4.96h1.309l.37-.982H3.9l.408.982h1.338L3.432 9.52zm4.209 0v4.955h1.238v-3.092l1.338 1.562h.188l1.338-1.556v3.091h1.238V9.52H10.47l-1.592 1.845L7.287 9.52zm6.283 0v4.96h2.057c1.979 0 2.88-1.046 2.88-2.472 0-1.36-.937-2.488-2.747-2.488zm1.237.91h.792c1.17 0 1.63.711 1.63 1.57 0 .728-.372 1.572-1.616 1.572h-.806zm-10.985.273l.791 1.932H2.008zm17.137.307l-1.604 1.603v2.25h2.246l1.604-1.607h-2.246z"/></svg>',
    apple:
      '<svg class="vendor-ico vendor-ico--apple" viewBox="2 0 20 24" width="11.5" height="14" fill="currentColor" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>',
  };

  function vendorIcon(vendor) {
    return vendor && VENDOR_SVGS[vendor] ? VENDOR_SVGS[vendor] : "";
  }

  /* =========================================================================
   * 1. Logarithmic (log10) GPU-Compute Scale Bar (+ Slim ROCm & Metal Bars)
   * ========================================================================= */
  function renderTimeScaleBars(container, isZh) {
    if (!container) return;
    const LOG_MIN = Math.log10(0.5);
    const LOG_MAX = Math.log10(2500000);
    const pctOf = (gpuMin) => ((Math.log10(gpuMin) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 100;

    const ticks = [
      { min: 1,      en: "1 min",  zh: "1 分钟" },
      { min: 10,     en: "10 min", zh: "10 分钟" },
      { min: 60,     en: "1 h",    zh: "1 小时" },
      { min: 600,    en: "10 h",   zh: "10 小时" },
      { min: 6000,   en: "100 h",  zh: "100 小时" },
      { min: 60000,  en: "1k h",   zh: "1k 小时" },
      { min: 600000, en: "10k h",  zh: "10k 小时" },
    ];

    const rows = [
      {
        who: "SONIC",
        how: isZh ? "128× L40 · 无模型 RL" : "128× L40 · Model-Free RL",
        val: "21,504 GPU-h",
        detail: isZh ? "7 天 × 128 GPU（集群级训练）" : "7 days × 128 GPUs (cluster-scale)",
        gpuMin: 21504 * 60,
        ours: false,
      },
      {
        who: "SuperMimic",
        how: isZh ? "2× H100 · 可微世界模型" : "2× H100 · Differentiable World Model",
        val: "19.6 GPU-h",
        detail: isZh ? "9.8 h × 2 GPU · 全库零失败" : "9.8 h × 2 GPUs · zero failures",
        gpuMin: 19.6 * 60,
        ours: false,
      },
      {
        who: "MimicNow",
        how: isZh ? "1× RTX 5090 · 世界模型课程" : "1× RTX 5090 · World-Model Curricula",
        val: "15 GPU-min",
        detail: isZh ? "单张消费级显卡 · 全库零失败" : "Single consumer GPU · zero failures",
        gpuMin: 15,
        ours: false,
      },
      {
        who: `${vendorIcon("nvidia")} ${isZh ? "MimicDuo · CUDA（本文）" : "MimicDuo · CUDA (Ours)"}`,
        how: isZh ? "1× RTX 5090 · 精确可微物理 · 无世界模型" : "1× RTX 5090 · Exact Differentiable Physics · Zero World Model",
        val: "1.4 GPU-min",
        detail: isZh
          ? "scON 常规零失败（15.3 min 跨三仿真器零跌倒）"
          : "zero scON failures (15.3 min: 0 falls across 3 simulators)",
        gpuMin: 83.82 / 60,
        ours: true,
      },
    ];

    const subRows = [
      {
        vendor: "amd",
        label: isZh ? "MimicDuo · ROCm（Radeon PRO W7900）" : "MimicDuo · ROCm (Radeon PRO W7900)",
        val: "5.2 GPU-min",
        detail: isZh ? "scON 零失败 · 18.4 GiB" : "0 scON fails · 18.4 GiB",
        gpuMin: 314.9 / 60,
        cls: "ts-fill--rocm",
      },
      {
        vendor: "apple",
        label: isZh ? "MimicDuo · Metal（Apple M5 Max）" : "MimicDuo · Metal (Apple M5 Max)",
        val: "7.9 GPU-min",
        detail: isZh ? "3,950 步 scON 零失败 · 3.83 GiB 统一内存" : "0 scON fails @ 3,950 · 3.83 GiB unified",
        gpuMin: 476.4 / 60,
        cls: "ts-fill--metal",
      },
    ];

    const gridGuidesHtml = ticks
      .map((tk) => `<span class="ts-log-guide" style="left:${pctOf(tk.min).toFixed(2)}%"></span>`)
      .join("");

    const axisLabelsHtml = ticks
      .map((tk) => `<span class="ts-log-tick" style="left:${pctOf(tk.min).toFixed(2)}%">${isZh ? tk.zh : tk.en}</span>`)
      .join("");

    const subRowsHtml =
      `<div class="ts-subrows">` +
      subRows
        .map((sr) => {
          const pct = Math.max(2.5, Math.min(100, pctOf(sr.gpuMin)));
          return `
            <div class="ts-subrow">
              <div class="ts-subrow-head">
                <span class="ts-subrow-who">${vendorIcon(sr.vendor)}<span>${sr.label}</span></span>
                <span class="ts-subrow-val mono"><strong>${sr.val}</strong> <em>· ${sr.detail}</em></span>
              </div>
              <div class="ts-track ts-track--log ts-track--slim">
                ${gridGuidesHtml}
                <span class="ts-fill ${sr.cls}" style="--ts-w:${pct.toFixed(2)}%"></span>
              </div>
            </div>`;
        })
        .join("") +
      `</div>`;

    container.innerHTML =
      rows
        .map((r) => {
          const pct = Math.max(2.5, Math.min(100, pctOf(r.gpuMin)));
          return `
            <div class="ts-row${r.ours ? " ts-row--ours" : ""}">
              <div class="ts-head">
                <span class="ts-who">${r.who}</span>
                <span class="ts-how">${r.how}</span>
              </div>
              <div class="ts-val-line">
                <strong class="ts-val">${r.val}</strong>
                <span class="ts-detail">${r.detail}</span>
              </div>
              <div class="ts-track ts-track--log">
                ${gridGuidesHtml}
                <span class="ts-fill" style="--ts-w:${pct.toFixed(2)}%"></span>
              </div>
            </div>`;
        })
        .join("") +
      subRowsHtml +
      `<div class="ts-log-axis" aria-hidden="true">${axisLabelsHtml}</div>`;
  }

  /* =========================================================================
   * 2. Cross-Platform MotrixGrad Engine Snapshot (16,384 Envs · 4 × 5 ms)
   * ========================================================================= */
  function renderEngineCompare(container, data, isZh) {
    if (!container || !data || !Array.isArray(data.engine_5090_16k)) return;
    const rows = data.engine_5090_16k;
    const maxThr = 7.6;
    const maxMem = 2.95;

    const oursRows = rows.filter((r) => r.ours);
    const baseRows = rows.filter((r) => !r.ours);

    const renderThrRow = (r) => {
      const fwdW = ((r.fwd_m / maxThr) * 100).toFixed(1);
      const vjpW = r.vjp_m !== null ? ((r.vjp_m / maxThr) * 100).toFixed(1) : null;
      const badge = r.ratio ? `<span class="eng-badge">${r.ratio}</span>` : "";
      const hwTag = r.hw ? `<span class="eng-hw mono">${r.hw}</span>` : "";
      return `
        <div class="eng-bar-group${r.ours ? " is-ours" : ""}">
          <div class="eng-bar-head">
            <span class="eng-bar-name">${vendorIcon(r.vendor)}<span>${r.name}</span>${hwTag}</span>
            ${badge}
          </div>
          <div class="eng-bar-row">
            <span class="eng-bar-tag">${isZh ? "前向" : "Fwd"}</span>
            <div class="eng-bar-track"><span class="eng-bar-fill eng-bar-fill--fwd" style="width:${fwdW}%"></span></div>
            <span class="eng-bar-val mono">${r.fwd_m.toFixed(2)} M/s</span>
          </div>
          <div class="eng-bar-row">
            <span class="eng-bar-tag">${isZh ? "前向+反向" : "Fwd+VJP"}</span>
            ${
              vjpW !== null
                ? `<div class="eng-bar-track"><span class="eng-bar-fill eng-bar-fill--vjp" style="width:${vjpW}%"></span></div><span class="eng-bar-val mono">${r.vjp_m.toFixed(2)} M/s</span>`
                : `<div class="eng-bar-track eng-bar-track--na"><span>${isZh ? "不支持反向" : "Forward-only"}</span></div><span class="eng-bar-val mono">—</span>`
            }
          </div>
        </div>`;
    };

    const renderMemRow = (r) => {
      const val = r.vjp_gib !== null ? r.vjp_gib : r.fwd_gib;
      const w = Math.max(4, (val / maxMem) * 100).toFixed(1);
      const isMetal = r.vendor === "apple";
      const sub =
        r.vjp_gib !== null
          ? (isZh
              ? `前向 ${r.fwd_gib.toFixed(2)} · 含反向 ${r.vjp_gib.toFixed(2)} GiB（${r.mem_note_zh}）`
              : `Fwd ${r.fwd_gib.toFixed(2)} · VJP ${r.vjp_gib.toFixed(2)} GiB (${r.mem_note_en})`)
          : (isZh ? `仅前向 ${r.fwd_gib.toFixed(2)} GiB` : `Forward-only ${r.fwd_gib.toFixed(2)} GiB`);
      const badgeText = r.id === "motrixgrad_cuda"
        ? "&lt;30% Nabla"
        : r.id === "motrixgrad_rocm"
        ? "0.29 GiB"
        : r.id === "motrixgrad_metal"
        ? "0.13 GiB*"
        : "";
      const badge = badgeText ? `<span class="eng-badge">${badgeText}</span>` : "";
      const hwTag = r.hw ? `<span class="eng-hw mono">${r.hw}</span>` : "";
      return `
        <div class="eng-bar-group${r.ours ? " is-ours" : ""}">
          <div class="eng-bar-head">
            <span class="eng-bar-name">${vendorIcon(r.vendor)}<span>${r.name}</span>${hwTag}</span>
            ${badge}
          </div>
          <div class="eng-bar-row eng-bar-row--single">
            <div class="eng-bar-track"><span class="eng-bar-fill eng-bar-fill--mem" style="width:${w}%"></span></div>
            <span class="eng-bar-val mono">${val.toFixed(2)} GiB${isMetal ? "*" : ""}</span>
          </div>
          <p class="eng-bar-sub mono">${sub}</p>
        </div>`;
    };

    const dividerHtml = `<div class="eng-divider"><span>${isZh ? "基线引擎（RTX 5090）" : "Baselines (RTX 5090)"}</span></div>`;

    container.innerHTML = `
      <div class="eng-panel">
        <h4 class="eng-panel-title">${isZh ? "吞吐量 ↑（M 环境步/秒）" : "Throughput ↑ (M env steps/s)"}</h4>
        ${oursRows.map(renderThrRow).join("")}
        ${dividerHtml}
        ${baseRows.map(renderThrRow).join("")}
      </div>
      <div class="eng-panel">
        <h4 class="eng-panel-title">${isZh ? "峰值引擎显存 ↓（GiB，越低越好）" : "Peak Engine Memory ↓ (GiB, lower is better)"}</h4>
        ${oursRows.map(renderMemRow).join("")}
        ${dividerHtml}
        ${baseRows.map(renderMemRow).join("")}
      </div>`;
  }

  /* =========================================================================
   * 3. Synchronized Full-Library Convergence Curve + 6-Axis Radar Profile
   * ========================================================================= */
  function symlog(x) {
    return x < 2 ? x / 2 : 1 + Math.log(x / 2);
  }

  function drawMarker(sid, x, y, r, color, hollow, dark) {
    const bgStroke = dark ? "#141D28" : "#FFFFFF";
    const fill = hollow ? bgStroke : color;
    const sw = hollow ? 1.8 : 1.1;
    const stroke = hollow ? color : bgStroke;
    if (sid === "xmv6") {
      const d = `M${x} ${y - r * 1.25} L${x + r * 1.25} ${y} L${x} ${y + r * 1.25} L${x - r * 1.25} ${y} Z`;
      return el("path", { d, fill, stroke, "stroke-width": sw, "pointer-events": "none" });
    }
    if (sid === "now") {
      return el("rect", { x: x - r, y: y - r, width: r * 2, height: r * 2, rx: 1.5, fill, stroke, "stroke-width": sw, "pointer-events": "none" });
    }
    if (sid === "best") {
      const d = `M${x} ${y - r * 1.25} L${x + r * 1.2} ${y + r * 0.95} L${x - r * 1.2} ${y + r * 0.95} Z`;
      return el("path", { d, fill, stroke, "stroke-width": sw, "pointer-events": "none" });
    }
    return el("circle", { cx: x, cy: y, r, fill, stroke, "stroke-width": sw, "pointer-events": "none" });
  }

  function renderConvergenceAndRadar(retEl, failsEl, radarEl, legendEl, data, isZh) {
    if ((!retEl && !failsEl) || !data || !Array.isArray(data.series)) return;
    hideTooltip();

    const dark = isDark();
    const C = dark
      ? {
          ink: "#E8EFF8",
          sub: "#9BB0C9",
          muted: "#7E94AE",
          grid: "#223246",
          gridSoft: "#1B2838",
          axis: "#3C536E",
          band: "#18283C",
          refLine: "#5A90C7",
          refTxt: "#8EC0F0",
          oursLbl: "#B8D8F7",
          hexFill: "#131C28",
          hexOuter: "#364C66",
          hexInner: "#233449",
          spoke: "#26384E",
        }
      : {
          ink: "#0F2238",
          sub: "#43576D",
          muted: "#586D83",
          grid: "#DFE7F0",
          gridSoft: "#EEF2F7",
          axis: "#9BB0C7",
          band: "#EEF4FA",
          refLine: "#6595C5",
          refTxt: "#305F91",
          oursLbl: "#203E62",
          hexFill: "#F8FBFE",
          hexOuter: "#9EB4CC",
          hexInner: "#D7E2EE",
          spoke: "#CFDBE8",
        };

    const convGroups = {};
    const radarGroups = {};
    const radarPolys = {};
    const radarBaseStyles = {};

    const registerConvGroup = (sid, g) => {
      if (!convGroups[sid]) convGroups[sid] = [];
      convGroups[sid].push(g);
    };

    const setHighlight = (sid) => {
      Object.entries(convGroups).forEach(([id, list]) => {
        const op = !sid || id === sid ? "1" : "0.16";
        list.forEach((g) => { g.style.opacity = op; });
      });
      Object.entries(radarGroups).forEach(([id, g]) => {
        const isTarget = sid && id === sid;
        g.style.opacity = !sid || isTarget ? "1" : "0.14";
        const poly = radarPolys[id];
        const base = radarBaseStyles[id];
        if (poly && base) {
          if (isTarget) {
            poly.setAttribute("fill", base.color);
            poly.setAttribute("fill-opacity", "0.22");
            poly.setAttribute("stroke-width", "2.8");
            poly.setAttribute("stroke-opacity", "1");
            if (g.parentNode) g.parentNode.appendChild(g);
          } else {
            poly.setAttribute("fill", base.fill);
            poly.setAttribute("fill-opacity", String(base.fillOp));
            poly.setAttribute("stroke-width", String(base.sw));
            poly.setAttribute("stroke-opacity", String(base.strokeOp));
          }
        }
      });
    };

    // ----- Helper: Render a single Convergence Panel (a: Return, b: Failed Motions) -----
    const renderCurvePanel = (hostEl, metricKey, titleText, ariaText) => {
      if (!hostEl) return;
      const isRet = metricKey === "ret";
      const W = 410, H = 310, L = isRet ? 46 : 40, R = W - 14, T = 28, B = H - 42;
      const xMin = 0.20, xMax = 19.5;
      const X = (min) => L + ((Math.log2(min) - Math.log2(xMin)) / (Math.log2(xMax) - Math.log2(xMin))) * (R - L);

      const y0 = isRet ? 0.895 : 0;
      const y1 = isRet ? 0.980 : 750;
      const trY = (v) => (isRet ? v : symlog(Math.max(0, v)));
      const Y = (v) => B - ((trY(v) - trY(y0)) / (trY(y1) - trY(y0))) * (B - T);

      const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": ariaText });

      const x83 = X(83.82 / 60);
      const x104 = X(103.82 / 60);
      svg.appendChild(el("rect", { x: x83.toFixed(1), y: T, width: (x104 - x83).toFixed(1), height: B - T, fill: C.band }));

      const yTicks = isRet ? [0.90, 0.92, 0.94, 0.96, 0.98] : [0, 1, 2, 5, 15, 50, 150, 500];
      for (const yv of yTicks) {
        const py = Y(yv);
        svg.appendChild(el("line", { x1: L, y1: py, x2: R, y2: py, stroke: C.grid, "stroke-width": 1, "stroke-dasharray": yv === 0 && !isRet ? "" : "3,3" }));
        svg.appendChild(el("text", { x: L - 6, y: py + 3.5, "text-anchor": "end", "font-size": 10.2, "font-family": "var(--font-mono)", fill: C.muted }, isRet ? yv.toFixed(2) : String(yv)));
      }

      for (const xv of [0.25, 0.5, 1, 2, 4, 8, 16]) {
        const px = X(xv);
        svg.appendChild(el("line", { x1: px, y1: T, x2: px, y2: B, stroke: C.gridSoft, "stroke-width": 1 }));
        svg.appendChild(el("line", { x1: px, y1: B, x2: px, y2: B + 4, stroke: C.axis, "stroke-width": 1 }));
        svg.appendChild(el("text", { x: px, y: B + 16, "text-anchor": "middle", "font-size": 10.2, "font-family": "var(--font-mono)", fill: C.sub }, xv < 1 ? `${Math.round(xv * 60)}s` : `${xv}m`));
      }

      svg.appendChild(el("line", { x1: L, y1: B, x2: R, y2: B, stroke: C.axis, "stroke-width": 1.2 }));
      svg.appendChild(el("text", { x: (L + R) / 2, y: H - 7, "text-anchor": "middle", "font-size": 10.6, fill: C.sub, "font-weight": 500 }, isZh ? "端到端墙钟时间（log₂，单卡 RTX 5090）" : "Wall-Clock Time (log₂, solo RTX 5090)"));
      svg.appendChild(el("text", { x: L, y: 15, "text-anchor": "start", "font-size": 12.2, "font-weight": 650, fill: C.ink }, titleText));

      const x85 = X(85.4 / 60);
      svg.appendChild(el("line", { x1: x85, y1: T, x2: x85, y2: B, stroke: C.refLine, "stroke-width": 1.15, "stroke-dasharray": "4,4" }));
      svg.appendChild(el("text", { x: x85 - 4, y: T + 12, "text-anchor": "end", "font-size": 9.8, "font-family": "var(--font-mono)", "font-weight": 600, fill: C.refTxt }, "85.4s"));

      for (const s of [...data.series].reverse()) {
        const col = seriesColor(s, dark);
        const g = el("g", { class: "conv-series", "data-series": s.id });
        const pts = s.points.filter((p) => p.sec >= 12);
        if (!pts.length) continue;

        const coords = pts.map((p) => ({
          p,
          x: X(p.sec / 60),
          y: Math.max(T, Math.min(B, Y(isRet ? p.ret : p.fails))),
        }));

        for (let i = 1; i < coords.length; i++) {
          const a = coords[i - 1], b = coords[i];
          g.appendChild(
            el("line", {
              x1: a.x.toFixed(1), y1: a.y.toFixed(1), x2: b.x.toFixed(1), y2: b.y.toFixed(1),
              stroke: col, "stroke-width": s.ours ? 2.6 : s.id === "xmv6" ? 1.8 : 1.5,
              "stroke-dasharray": a.p.n === b.p.n ? "" : "4,3", "stroke-opacity": s.ours ? 1 : 0.88,
            })
          );
        }

        for (const c of coords) {
          const isFinal = s.ours && c === coords[coords.length - 1];
          const isEqual85 = s.ours && c.p.iter === 4000;
          const r = s.ours ? (isFinal || isEqual85 ? 4.6 : 3.5) : c.p.n === 1 ? 3.2 : 3.7;
          if (isFinal) {
            g.appendChild(el("circle", { cx: c.x.toFixed(1), cy: c.y.toFixed(1), r: 7.5, fill: col, "fill-opacity": 0.16, stroke: col, "stroke-width": 1, "pointer-events": "none" }));
          }
          g.appendChild(drawMarker(s.id, c.x, c.y, r, col, c.p.n === 1, dark));

          const hit = el("circle", { cx: c.x.toFixed(1), cy: c.y.toFixed(1), r: 9.5, fill: "transparent", style: "cursor:pointer" });
          const name = isZh ? s.name_zh : s.name_en;
          const tipHtml =
            `<div class="tip-title" style="color:${col}">${name}</div>` +
            `<div class="tip-row"><span>${isZh ? "端到端用时" : "E2E Time"}</span><strong>${fmtClock(c.p.sec)}</strong></div>` +
            `<div class="tip-row"><span>${isZh ? "scON 回报" : "scON Return"}</span><strong>${c.p.ret.toFixed(4)}</strong></div>` +
            `<div class="tip-row"><span>${isZh ? "scON 失败数" : "scON Fails"}</span><strong>${c.p.fails.toFixed(1)} (${c.p.fails_seeds.join("/")})</strong></div>` +
            `<div class="tip-row"><span>${isZh ? "局部 / 全局误差" : "Local / Global"}</span><strong>${c.p.mpjpe.toFixed(1)} / ${c.p.gmpjpe.toFixed(1)} mm</strong></div>` +
            `<div class="tip-row"><span>${isZh ? "自接触率" : "Self-Contact"}</span><strong>${c.p.sc.toFixed(2)}%</strong></div>`;
          hit.addEventListener("pointerenter", (e) => { setHighlight(s.id); showTooltip(e, tipHtml); });
          hit.addEventListener("pointermove", (e) => showTooltip(e, tipHtml));
          hit.addEventListener("pointerleave", () => { setHighlight(null); hideTooltip(); });
          g.appendChild(hit);
        }

        if (s.ours) {
          const last = coords[coords.length - 1];
          svg.appendChild(
            el("text", { x: last.x - 9, y: last.y - 11, "text-anchor": "end", "font-size": 10.2, "font-family": "var(--font-mono)", "font-weight": 700, fill: C.oursLbl }, isRet ? "15.3m · 0.9728" : (isZh ? "15.3m · 0 失败" : "15.3m · 0 fails"))
          );
        }

        registerConvGroup(s.id, g);
        svg.appendChild(g);
      }

      hostEl.innerHTML = "";
      hostEl.appendChild(svg);
    };

    // ----- A & B: Side-by-Side Normalized Return + Failed Motions -----
    renderCurvePanel(
      retEl,
      "ret",
      isZh ? "a  scON 归一化回报 ↑" : "a  scON Normalized Return ↑",
      isZh ? "129,514 条动作 scON 归一化回报收敛曲线" : "Normalized return convergence on 129,514 motions"
    );
    renderCurvePanel(
      failsEl,
      "fails",
      isZh ? "b  scON 失败动作数 ↓" : "b  scON Failed Motions ↓",
      isZh ? "129,514 条动作 scON 失败数收敛曲线" : "Failed motions convergence on 129,514 motions"
    );

    // ----- C: Right Panel: Six-Metric Radar Chart (Exact Geometric Nearest-Method Hit Testing) -----
    if (radarEl && Array.isArray(data.radar)) {
      const RW = 420, RH = 310, cx = 210, cy = 160, rad = 82, rMin = 0.16;
      const clamp01 = (v) => Math.max(0, Math.min(1, v));
      const normLin = (v, lo, hi) => rMin + (1 - rMin) * clamp01((v - lo) / (hi - lo));
      const normInvLin = (v, best, worst) => rMin + (1 - rMin) * clamp01((worst - v) / (worst - best));
      const normInvLog = (v, best, worst, eps) =>
        rMin + (1 - rMin) * clamp01((Math.log(worst + eps) - Math.log(v + eps)) / (Math.log(worst + eps) - Math.log(best + eps)));

      const axes = [
        { en: "a Return ↑",       zh: "a 归一化回报 ↑",   ref: "0.975",   get: (m) => m.ret,    score: (v) => normLin(v, 0.910, 0.975),     dx: 0,   dy: -19, anc: "middle" },
        { en: "b Failed Clips ↓", zh: "b 失败动作数 ↓",   ref: "0",       get: (m) => m.fails,  score: (v) => normInvLog(v, 0, 400, 1),     dx: 9,   dy: -6,  anc: "start" },
        { en: "c Local Prec. ↓",  zh: "c 局部跟踪精度 ↓", ref: "15.5 mm", get: (m) => m.mpjpe,  score: (v) => normInvLin(v, 15.5, 26.5),    dx: 9,   dy: 2,   anc: "start" },
        { en: "d Global Prec. ↓", zh: "d 全局跟踪精度 ↓", ref: "48 mm",   get: (m) => m.gmpjpe, score: (v) => normInvLin(v, 48, 115),       dx: 0,   dy: 16,  anc: "middle" },
        { en: "e Self-Contact ↓", zh: "e 自接触 ↓",       ref: "0.25%",   get: (m) => m.sc,     score: (v) => normInvLog(v, 0.25, 18.0, 0.2), dx: -9,  dy: 2,   anc: "end" },
        { en: "f Peak VRAM ↓",    zh: "f 显存占用 ↓",     ref: "18 GiB",  get: (m) => m.vram,   score: (v) => normInvLog(v, 18, 85, 0),       dx: -9,  dy: -6,  anc: "end" },
      ];

      const n = axes.length;
      const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
      const pt = (i, frac) => [cx + Math.cos(ang(i)) * rad * frac, cy + Math.sin(ang(i)) * rad * frac];

      const rsvg = el("svg", {
        viewBox: `0 0 ${RW} ${RH}`,
        role: "img",
        "aria-label": isZh ? "六维综合性能雷达图（scON）" : "Six-metric overall profile radar chart (scON)",
        style: "cursor:default",
      });

      rsvg.appendChild(
        el("text", { x: 10, y: 15, "text-anchor": "start", "font-size": 12.2, "font-weight": 650, fill: C.ink }, isZh ? "c  六维综合性能轮廓（scON）" : "c  Six-Metric Profile (scON)")
      );

      for (const ring of [0.25, 0.5, 0.75, 1.0]) {
        const poly = axes.map((_, i) => pt(i, ring).map((u) => u.toFixed(1)).join(",")).join(" ");
        rsvg.appendChild(
          el("polygon", {
            points: poly,
            fill: ring === 1 ? C.hexFill : "none",
            stroke: ring === 1 ? C.hexOuter : C.hexInner,
            "stroke-width": ring === 1 ? 1.15 : 0.85,
            "stroke-dasharray": ring < 1 ? "3,3" : "",
            "pointer-events": "none",
          })
        );
      }

      axes.forEach((ax, i) => {
        const [x1, y1] = pt(i, 1);
        rsvg.appendChild(el("line", { x1: cx, y1: cy, x2: x1.toFixed(1), y2: y1.toFixed(1), stroke: C.spoke, "stroke-width": 0.9, "pointer-events": "none" }));
        const lx = x1 + ax.dx;
        const ly = y1 + ax.dy;
        rsvg.appendChild(el("text", { x: lx.toFixed(1), y: ly.toFixed(1), "text-anchor": ax.anc, "font-size": 10.2, "font-weight": 620, fill: C.ink, "pointer-events": "none" }, isZh ? ax.zh : ax.en));
        rsvg.appendChild(el("text", { x: lx.toFixed(1), y: (ly + 12).toFixed(1), "text-anchor": ax.anc, "font-size": 9.4, "font-family": "var(--font-mono)", fill: C.muted, "pointer-events": "none" }, ax.ref));
      });

      const polyLayer = el("g", { class: "radar-poly-layer" });
      rsvg.appendChild(polyLayer);

      const hitModels = [];
      for (const m of [...data.radar].reverse()) {
        const col = seriesColor(m, dark);
        const g = el("g", { class: "conv-series", "data-series": m.id, "pointer-events": "none" });
        const coords = axes.map((ax, i) => pt(i, ax.score(ax.get(m))));
        const polyPts = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
        const isOur = m.ours;
        const isXm = m.id === "xmv6";
        const baseFill = isOur || isXm ? col : "none";
        const baseFillOp = isOur ? (dark ? 0.2 : 0.16) : isXm ? 0.05 : 0;
        const baseSw = isOur ? 2.4 : isXm ? 1.7 : 1.35;
        const baseStrokeOp = isOur ? 1 : isXm ? 0.92 : 0.82;

        const polyEl = el("polygon", {
          points: polyPts,
          fill: baseFill,
          "fill-opacity": baseFillOp,
          stroke: col,
          "stroke-width": baseSw,
          "stroke-opacity": baseStrokeOp,
          "stroke-linejoin": "round",
          "pointer-events": "none",
        });
        g.appendChild(polyEl);

        coords.forEach(([x, y]) => {
          g.appendChild(drawMarker(m.id, x, y, isOur ? 3.6 : isXm ? 2.9 : 2.5, col, false, dark));
        });

        const name = isZh ? m.name_zh : m.name_en;
        const tipHtml =
          `<div class="tip-title" style="color:${col}">${name}</div>` +
          `<div class="tip-row"><span>${isZh ? "a 归一化回报" : "a Return"}</span><strong>${m.ret.toFixed(4)}</strong></div>` +
          `<div class="tip-row"><span>${isZh ? "b 失败动作数" : "b Failed Clips"}</span><strong>${m.fails.toFixed(1)}</strong></div>` +
          `<div class="tip-row"><span>${isZh ? "c 局部误差" : "c Local MPJPE"}</span><strong>${m.mpjpe.toFixed(2)} mm</strong></div>` +
          `<div class="tip-row"><span>${isZh ? "d 全局误差" : "d Global MPJPE"}</span><strong>${m.gmpjpe.toFixed(1)} mm</strong></div>` +
          `<div class="tip-row"><span>${isZh ? "e 自接触率" : "e Self-Contact"}</span><strong>${m.sc.toFixed(2)}%</strong></div>` +
          `<div class="tip-row"><span>${isZh ? "f 峰值显存" : "f Peak VRAM"}</span><strong>${m.vram.toFixed(1)} GiB</strong></div>`;

        radarGroups[m.id] = g;
        radarPolys[m.id] = polyEl;
        radarBaseStyles[m.id] = { color: col, fill: baseFill, fillOp: baseFillOp, sw: baseSw, strokeOp: baseStrokeOp };
        hitModels.push({ id: m.id, coords, tipHtml });
        polyLayer.appendChild(g);
      }

      // Geometric nearest-vertex / nearest-edge pointer tracker across ALL 7 methods
      let curRadarHit = null;
      const toSvgCoords = (evt) => {
        const ctm = rsvg.getScreenCTM();
        if (ctm) {
          const p = rsvg.createSVGPoint();
          p.x = evt.clientX;
          p.y = evt.clientY;
          const sp = p.matrixTransform(ctm.inverse());
          return [sp.x, sp.y];
        }
        const rect = rsvg.getBoundingClientRect();
        return [((evt.clientX - rect.left) / rect.width) * RW, ((evt.clientY - rect.top) / rect.height) * RH];
      };

      rsvg.addEventListener("pointermove", (evt) => {
        const [mx, my] = toSvgCoords(evt);
        let bestVertex = null;
        let bestEdge = null;

        for (const item of hitModels) {
          const pts = item.coords;
          for (let i = 0; i < pts.length; i++) {
            const dv = Math.hypot(mx - pts[i][0], my - pts[i][1]);
            if (dv < 11 && (!bestVertex || dv < bestVertex.dist)) {
              bestVertex = { item, dist: dv };
            }
            const next = pts[(i + 1) % pts.length];
            const de = distPointToSeg(mx, my, pts[i][0], pts[i][1], next[0], next[1]);
            if (de < 14 && (!bestEdge || de < bestEdge.dist)) {
              bestEdge = { item, dist: de };
            }
          }
        }

        const hit = bestVertex ? bestVertex.item : bestEdge ? bestEdge.item : null;
        if (hit) {
          rsvg.style.cursor = "pointer";
          if (curRadarHit !== hit.id) {
            curRadarHit = hit.id;
            setHighlight(hit.id);
          }
          showTooltip(evt, hit.tipHtml);
        } else {
          rsvg.style.cursor = "default";
          if (curRadarHit !== null) {
            curRadarHit = null;
            setHighlight(null);
          }
          hideTooltip();
        }
      });

      rsvg.addEventListener("pointerleave", () => {
        rsvg.style.cursor = "default";
        curRadarHit = null;
        setHighlight(null);
        hideTooltip();
      });

      rsvg.appendChild(
        el("text", { x: cx, y: RH - 7, "text-anchor": "middle", "font-size": 10.4, fill: C.muted, "pointer-events": "none" }, isZh ? "外圈更优 · b / e / f 轴对数映射" : "Outer = better · b / e / f log-scaled")
      );

      radarEl.innerHTML = "";
      radarEl.appendChild(rsvg);
    }

    // ----- D. Shared Interactive Legend -----
    if (legendEl) {
      legendEl.innerHTML = data.series
        .map((s) => {
          const name = isZh ? s.name_zh : s.name_en;
          const col = seriesColor(s, dark);
          return `<button class="conv-leg-btn${s.ours ? " is-ours" : ""}" type="button" data-series="${s.id}"><span class="conv-leg-dot" style="background:${col}"></span><span>${name}</span></button>`;
        })
        .join("");

      legendEl.querySelectorAll(".conv-leg-btn").forEach((btn) => {
        btn.addEventListener("pointerenter", () => setHighlight(btn.dataset.series));
        btn.addEventListener("pointerleave", () => setHighlight(null));
        btn.addEventListener("focus", () => setHighlight(btn.dataset.series));
        btn.addEventListener("blur", () => setHighlight(null));
      });
    }
  }

  window.MimicCharts = {
    renderTimeScaleBars,
    renderEngineCompare,
    renderConvergenceAndRadar,
  };
})();
