/* MimicDuo Project Website Controller (Story-First Editorial Architecture)
 * - Hero 16s pure-humanoid studio wordmark intro -> seamless settled endplate
 * - Linear compute scale bar (#scale)
 * - Real-world Unitree G1 zero-shot backflip video + phase keyframes (#real-robot)
 * - 17-clip Motion Gallery (8 Unitree G1 + 9 EngineAI T800) with staged preloader (#gallery)
 * - Single clean full-library scON convergence plot (#results)
 * - Cross-embodiment G1 <-> T800 cards + gallery jump (#embodiments)
 * - EN/ZH switcher synced with /paper/ via localStorage['mimicduo_lang']
 */
(function () {
  "use strict";

  const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HERO_SEEN_KEY = "mimicduo_hero_seen";

  const state = {
    curves: null,
    manifest: null,
    convMetric: "ret",
    // Hero 3-state lifecycle (intro | handoff | settled)
    heroState: "settled",
    heroReason: "init",
    heroStartTimer: null,
    heroHandoffTimer: null,
    heroPlayStarted: false,
    // Motion Gallery (17 clips: 8 G1 + 9 T800)
    galIndex: 0,
    galFilter: "all",
    galReadyItems: [],
    galVisibleItems: [],
    galInView: false,
    galleryObserver: null,
    recenterGallery: null,
    goToGallery: null,
    applyGalleryFilter: null,
    // Serial preloader (active + next visible clip)
    preloadStage: "stage0_hero",
    preloadActiveIds: new Set(),
    preloadDoneIds: new Set(),
    wasMobileMedia: window.innerWidth < 768,
    syncFilmLabels: null,
  };

  function tr(key) {
    return window.MimicI18n ? window.MimicI18n.t(key) : key;
  }

  function isZh() {
    return window.MimicI18n && window.MimicI18n.getLang() === "zh";
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function playPauseSvg(playing) {
    return playing
      ? `<svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="2" y="1.5" width="3" height="9" rx="0.8"/><rect x="7" y="1.5" width="3" height="9" rx="0.8"/></svg>`
      : `<svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M3 1.5l7.5 4.5L3 10.5z"/></svg>`;
  }

  function fullscreenSvg() {
    return `<svg width="11" height="11" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 5V1.5H5M9 1.5h3.5V5M12.5 9v3.5H9M5 12.5H1.5V9"/></svg>`;
  }

  function requestVideoFullscreen(vid) {
    if (!vid) return;
    if (typeof vid.requestFullscreen === "function") vid.requestFullscreen().catch(() => {});
    else if (typeof vid.webkitEnterFullscreen === "function") {
      try { vid.webkitEnterFullscreen(); } catch (_) {}
    } else if (typeof vid.webkitRequestFullscreen === "function") {
      try { vid.webkitRequestFullscreen(); } catch (_) {}
    }
  }

  function buildVideoSourcesHtml(sources) {
    const isMobile = window.innerWidth < 768;
    if (isMobile && sources.mp4_mobile) {
      return `<source src="${esc(sources.mp4_mobile)}" type="video/mp4">`;
    }
    let html = "";
    if (sources.mp4_hevc) {
      html += `<source src="${esc(sources.mp4_hevc)}" type='video/mp4; codecs="hvc1.1.6.L120.90"'>`;
    }
    html += `<source src="${esc(sources.mp4)}" type="video/mp4">`;
    return html;
  }

  /* =========================================================================
   * Minimalist Video Player + Serial Preloader for Motion Gallery
   * ========================================================================= */
  function buildMinimalPlayerHtml(item, labelText) {
    const posterAttr = item.sources.poster ? ` poster="${esc(item.sources.poster)}"` : "";
    const labelHtml = labelText ? `<p class="minimal-label">${esc(labelText)}</p>` : "";
    return `
      <div class="minimal-player" data-video-id="${esc(item.id)}">
        <div class="minimal-viewport">
          <video loop muted playsinline preload="none"${posterAttr}>
            ${buildVideoSourcesHtml(item.sources)}
          </video>
        </div>
        <div class="minimal-bar">
          ${labelHtml}
          <div class="minimal-bar-row">
            <div class="minimal-progress" role="slider" tabindex="0" data-i18n-aria="video_progress" aria-label="${esc(tr("video_progress"))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
              <div class="minimal-progress-track">
                <div class="minimal-progress-buffered"></div>
                <div class="minimal-progress-fill"></div>
              </div>
            </div>
            <div class="minimal-icons">
              <button class="minimal-icon-btn js-toggle-play" type="button" data-i18n-aria="video_play" aria-label="${esc(tr("video_play"))}">${playPauseSvg(false)}</button>
              <button class="minimal-icon-btn js-fullscreen" type="button" data-i18n-aria="video_fullscreen" aria-label="${esc(tr("video_fullscreen"))}">${fullscreenSvg()}</button>
            </div>
          </div>
        </div>
      </div>`;
  }

  function wireMinimalPlayer(rootEl) {
    const vid = rootEl.querySelector("video");
    const prog = rootEl.querySelector(".minimal-progress");
    const bufFill = rootEl.querySelector(".minimal-progress-buffered");
    const fill = rootEl.querySelector(".minimal-progress-fill");
    const playBtn = rootEl.querySelector(".js-toggle-play");
    const fsBtn = rootEl.querySelector(".js-fullscreen");
    if (!vid) return null;

    const syncPlayIcon = () => {
      if (playBtn) playBtn.innerHTML = playPauseSvg(!vid.paused);
    };
    const syncBuffered = () => {
      if (!bufFill || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
      if (!vid.buffered || !vid.buffered.length) {
        bufFill.style.width = "0%";
        return;
      }
      const end = vid.buffered.end(vid.buffered.length - 1);
      bufFill.style.width = `${Math.max(0, Math.min(100, (end / vid.duration) * 100)).toFixed(1)}%`;
    };
    const syncProgress = () => {
      syncBuffered();
      if (!fill || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
      const pct = Math.max(0, Math.min(100, (vid.currentTime / vid.duration) * 100));
      fill.style.width = `${pct.toFixed(2)}%`;
      if (prog) prog.setAttribute("aria-valuenow", String(Math.round(pct)));
    };
    const seekFromClientX = (clientX) => {
      if (!prog || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
      const r = prog.getBoundingClientRect();
      if (r.width <= 0) return;
      const frac = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
      try { vid.currentTime = frac * vid.duration; } catch (_) {}
      syncProgress();
    };

    vid.addEventListener("play", syncPlayIcon);
    vid.addEventListener("pause", syncPlayIcon);
    vid.addEventListener("progress", syncBuffered);
    vid.addEventListener("loadeddata", syncBuffered);
    vid.addEventListener("canplay", syncBuffered);
    vid.addEventListener("timeupdate", syncProgress);
    vid.addEventListener("loadedmetadata", syncProgress);

    if (playBtn) {
      playBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (vid.paused) {
          delete vid.dataset.userPaused;
          vid.play().catch(() => {});
        } else {
          vid.dataset.userPaused = "1";
          vid.pause();
        }
        syncPlayIcon();
      });
    }
    if (fsBtn) {
      fsBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        requestVideoFullscreen(vid);
      });
    }
    if (prog) {
      let scrubbing = false;
      prog.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        scrubbing = true;
        prog.classList.add("is-scrubbing");
        try { prog.setPointerCapture(e.pointerId); } catch (_) {}
        seekFromClientX(e.clientX);
      });
      prog.addEventListener("pointermove", (e) => {
        if (!scrubbing) return;
        e.stopPropagation();
        seekFromClientX(e.clientX);
      });
      const endScrub = (e) => {
        if (!scrubbing) return;
        e.stopPropagation();
        scrubbing = false;
        prog.classList.remove("is-scrubbing");
      };
      prog.addEventListener("pointerup", endScrub);
      prog.addEventListener("pointercancel", endScrub);
      prog.addEventListener("click", (e) => {
        e.stopPropagation();
        seekFromClientX(e.clientX);
      });
    }

    syncPlayIcon();
    return vid;
  }

  function pumpPreloadQueue() {
    if (state.preloadStage === "stage0_hero") return;
    const items = state.galVisibleItems.length ? state.galVisibleItems : state.galReadyItems;
    const n = items.length;
    if (!n) return;
    const cur = ((state.galIndex % n) + n) % n;
    const next = (cur + 1) % n;
    const order = cur === next ? [items[cur].id] : [items[cur].id, items[next].id];

    for (const id of order) {
      if (state.preloadActiveIds.size >= 1) break;
      if (state.preloadDoneIds.has(id) || state.preloadActiveIds.has(id)) continue;
      const wrap = document.querySelector(`[data-video-id="${id}"]`);
      const vid = wrap ? wrap.querySelector("video") : null;
      if (!vid) {
        state.preloadDoneIds.add(id);
        continue;
      }
      if (vid.readyState >= 4) {
        state.preloadDoneIds.add(id);
        continue;
      }
      state.preloadActiveIds.add(id);
      let settled = false;
      let timer = null;
      const finish = () => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        vid.removeEventListener("canplaythrough", finish);
        vid.removeEventListener("error", finish);
        state.preloadActiveIds.delete(id);
        state.preloadDoneIds.add(id);
        pumpPreloadQueue();
      };
      vid.addEventListener("canplaythrough", finish, { once: true });
      vid.addEventListener("error", finish, { once: true });
      vid.preload = "auto";
      vid.setAttribute("preload", "auto");
      try { vid.load(); } catch (_) {}
      timer = setTimeout(finish, 5000);
    }
  }

  function triggerStage1Preload() {
    if (state.preloadStage !== "stage0_hero") return;
    state.preloadStage = "stage1_queue";
    pumpPreloadQueue();
  }

  /* =========================================================================
   * Hero 3-State Pure-Humanoid Studio Wordmark Lifecycle
   * ========================================================================= */
  function getHeroEndplateSize() {
    const es = state.manifest && state.manifest.hero && state.manifest.hero.endplate_size;
    return Array.isArray(es) && es.length === 2 ? [Number(es[0]), Number(es[1])] : [3840, 2160];
  }

  function getHeroWordmarkCropPx() {
    const hero = (state.manifest && state.manifest.hero) || {};
    const raw = hero.wordmark_crop_bbox || hero.wordmark_bbox;
    if (Array.isArray(raw) && raw.length === 4) {
      return { x0: Number(raw[0]), y0: Number(raw[1]), x1: Number(raw[2]), y1: Number(raw[3]) };
    }
    return { x0: 274, y0: 784, x1: 3568, y1: 1383 };
  }

  function applyHeroMorphGeometry(targetState, instant) {
    const shell = document.getElementById("hero-stage-shell");
    const wrap = document.getElementById("hero-morph-wrap");
    if (!shell || !wrap) return;

    const [endW, endH] = getHeroEndplateSize();
    const crop = getHeroWordmarkCropPx();
    const cropW = Math.max(1, crop.x1 - crop.x0);
    const cropH = Math.max(1, crop.y1 - crop.y0);
    const wordmarkAspect = cropW / cropH;
    const cropCx = (crop.x0 + crop.x1) / 2;
    const cropCy = (crop.y0 + crop.y1) / 2;

    const cs = window.getComputedStyle(shell);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const availW = Math.max(280, shell.clientWidth - padX);
    const isMobile = window.innerWidth < 640;

    let targetW, targetH;
    if (targetState === "settled") {
      targetW = isMobile ? availW : Math.min(availW, 860);
      const natH = Math.round(targetW / wordmarkAspect);
      targetH = isMobile ? Math.max(64, Math.min(86, natH)) : Math.max(132, Math.min(168, natH));
    } else {
      const vh = window.innerHeight || 900;
      targetW = isMobile ? availW : Math.min(availW, Math.round((vh * 0.66 * 16) / 9), 1440);
      targetH = Math.round((targetW * 9) / 16);
    }

    const settledW = isMobile ? availW : Math.min(availW, 860);
    const settledH = isMobile
      ? Math.max(64, Math.min(86, Math.round(settledW / wordmarkAspect)))
      : Math.max(132, Math.min(168, Math.round(settledW / wordmarkAspect)));
    const containScale = Math.min(settledW / cropW, settledH / cropH);
    const epWpx = endW * containScale;
    const epHpx = endH * containScale;
    const epLeftPx = settledW / 2 - cropCx * containScale;
    const epTopPx = settledH / 2 - cropCy * containScale;

    wrap.style.setProperty("--ep-w", `${((epWpx / settledW) * 100).toFixed(3)}%`);
    wrap.style.setProperty("--ep-h", `${((epHpx / settledH) * 100).toFixed(3)}%`);
    wrap.style.setProperty("--ep-left", `${((epLeftPx / settledW) * 100).toFixed(3)}%`);
    wrap.style.setProperty("--ep-top", `${((epTopPx / settledH) * 100).toFixed(3)}%`);

    if (instant) {
      wrap.classList.add("is-instant");
      wrap.style.width = `${targetW}px`;
      wrap.style.height = `${targetH}px`;
      void wrap.offsetWidth;
      requestAnimationFrame(() => wrap.classList.remove("is-instant"));
    } else {
      wrap.style.width = `${targetW}px`;
      wrap.style.height = `${targetH}px`;
    }
  }

  function updateHeroFeatherOpacity(tSec) {
    const section = document.getElementById("hero");
    if (!section) return;
    if (state.heroState !== "intro") {
      section.style.setProperty("--hero-feather-opacity", "0");
      return;
    }
    const t = Math.max(0, Number(tSec) || 0);
    let alpha = 1;
    if (t >= 14.2) alpha = 0;
    else if (t > 12.2) {
      const u = (t - 12.2) / 2.0;
      alpha = 1 - u * u * (3 - 2 * u);
    }
    section.style.setProperty("--hero-feather-opacity", alpha.toFixed(3));
  }

  function clearHeroTimers() {
    if (state.heroStartTimer) { clearTimeout(state.heroStartTimer); state.heroStartTimer = null; }
    if (state.heroHandoffTimer) { clearTimeout(state.heroHandoffTimer); state.heroHandoffTimer = null; }
  }

  function setHeroState(nextState, reason, opts) {
    const options = opts || {};
    const section = document.getElementById("hero");
    const vid = document.getElementById("hero-intro-video");
    const firstImg = document.getElementById("hero-firstframe");
    const fillBar = document.getElementById("hero-hairline-fill");
    const bufBar = document.getElementById("hero-hairline-buf");
    if (!section) return;

    clearHeroTimers();
    state.heroState = nextState;
    state.heroReason = reason || nextState;
    if (options.instant) section.classList.add("is-instant");
    section.dataset.heroState = nextState;
    applyHeroMorphGeometry(nextState, Boolean(options.instant));
    if (options.instant) {
      void section.offsetWidth;
      requestAnimationFrame(() => section.classList.remove("is-instant"));
    }

    if (nextState === "intro") {
      state.heroPlayStarted = false;
      updateHeroFeatherOpacity(0);
      if (firstImg) firstImg.classList.remove("is-hidden");
      if (fillBar) fillBar.style.width = "0%";
      if (bufBar) bufBar.style.width = "0%";
      if (vid) {
        vid.loop = false;
        vid.preload = "auto";
        try {
          if (vid.readyState === 0) vid.load();
          else vid.currentTime = 0;
        } catch (_) {}
        const startPlay = () => {
          if (state.heroState !== "intro" || state.heroPlayStarted) return;
          state.heroPlayStarted = true;
          clearHeroTimers();
          vid.play().catch(() => {});
        };
        if (vid.readyState >= 4) startPlay();
        else state.heroStartTimer = setTimeout(startPlay, 3000);
      }
    } else if (nextState === "handoff") {
      updateHeroFeatherOpacity(16.0);
      if (vid && !vid.paused) vid.pause();
      if (fillBar) fillBar.style.width = "100%";
      state.heroHandoffTimer = setTimeout(() => {
        if (state.heroState === "handoff") setHeroState("settled", "handoff_complete");
      }, 530);
    } else {
      updateHeroFeatherOpacity(16.0);
      if (vid && !vid.paused) vid.pause();
      try { sessionStorage.setItem(HERO_SEEN_KEY, "1"); } catch (_) {}
      triggerStage1Preload();
      if (state.recenterGallery) setTimeout(() => state.recenterGallery(), 900);
    }
  }

  function shouldPlayHeroIntroOnLoad() {
    try {
      const q = new URLSearchParams(window.location.search).get("intro");
      if (q === "1") return true;
      if (q === "0") return false;
    } catch (_) {}
    if (REDUCED_MOTION) return false;
    try {
      if (sessionStorage.getItem(HERO_SEEN_KEY) === "1") return false;
    } catch (_) {}
    return true;
  }

  function renderHeroVideo() {
    const host = document.getElementById("media-hero");
    const hero = state.manifest && state.manifest.hero;
    if (!host || !hero || hero.status !== "ready") return;

    const firstImg = hero.firstframe_image || hero.sources.poster || "";
    const endImg = hero.endplate_image || hero.sources.poster || "";
    const altTitle = isZh() && hero.title_zh ? hero.title_zh : hero.title || "MimicDuo";

    host.innerHTML = `
      <div class="hero-morph-wrap" id="hero-morph-wrap" data-video-id="${esc(hero.id)}">
        <div class="hero-morph-viewport">
          <img class="hero-firstframe" id="hero-firstframe" src="${esc(firstImg)}" alt="" aria-hidden="true" decoding="async" fetchpriority="high">
          <video class="hero-intro-video" id="hero-intro-video" muted playsinline preload="none">
            ${buildVideoSourcesHtml(hero.sources)}
          </video>
          <img class="hero-endplate" id="hero-endplate" src="${esc(endImg)}" alt="${esc(altTitle)}" decoding="async" fetchpriority="high">
          <div class="hero-feather-mask" aria-hidden="true"></div>
        </div>
        <div class="hero-intro-chrome">
          <div class="hero-hairline-track" aria-hidden="true">
            <div class="hero-hairline-buf" id="hero-hairline-buf"></div>
            <div class="hero-hairline-fill" id="hero-hairline-fill"></div>
          </div>
          <button class="hero-skip-btn" id="btn-hero-skip" type="button" data-i18n="hero_skip">${esc(tr("hero_skip"))}</button>
        </div>
      </div>`;

    const vid = document.getElementById("hero-intro-video");
    const firstEl = document.getElementById("hero-firstframe");
    const fillBar = document.getElementById("hero-hairline-fill");
    const bufBar = document.getElementById("hero-hairline-buf");
    const skipBtn = document.getElementById("btn-hero-skip");

    if (skipBtn) skipBtn.addEventListener("click", () => setHeroState("settled", "user_skip"));
    if (vid) {
      const updateRails = () => {
        const dur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : hero.duration_s || 16.0;
        if (bufBar && vid.buffered && vid.buffered.length) {
          const bufEnd = vid.buffered.end(vid.buffered.length - 1);
          bufBar.style.width = `${Math.min(100, (bufEnd / dur) * 100).toFixed(1)}%`;
          if (state.heroState === "intro" && !state.heroPlayStarted && (vid.readyState >= 4 || (vid.readyState >= 3 && bufEnd >= 4.0))) {
            state.heroPlayStarted = true;
            clearHeroTimers();
            vid.play().catch(() => {});
          }
          if (bufEnd >= dur - 0.6) triggerStage1Preload();
        }
        if (fillBar) fillBar.style.width = `${Math.min(100, ((vid.currentTime || 0) / dur) * 100).toFixed(2)}%`;
        if (firstEl && (vid.currentTime || 0) > 0.03) firstEl.classList.add("is-hidden");
        updateHeroFeatherOpacity(vid.currentTime || 0);
      };
      vid.addEventListener("progress", updateRails);
      vid.addEventListener("canplay", updateRails);
      vid.addEventListener("canplaythrough", updateRails);
      vid.addEventListener("playing", () => firstEl && firstEl.classList.add("is-hidden"));
      vid.addEventListener("timeupdate", updateRails);
      vid.addEventListener("ended", () => { if (state.heroState === "intro") setHeroState("handoff", "video_ended"); });
      vid.addEventListener("error", () => { if (state.heroState === "intro") setHeroState("settled", "error"); });
    }

    const startIntro = shouldPlayHeroIntroOnLoad();
    setHeroState(startIntro ? "intro" : "settled", startIntro ? "fresh" : "settled", { instant: true });
  }

  /* =========================================================================
   * Real-Robot Unitree G1 Backflip Controls (#real-robot)
   * ========================================================================= */
  function initHardwareVideo() {
    const vid = document.getElementById("hw-backflip-video");
    if (!vid) return;
    const shots = Array.from(document.querySelectorAll("#hw-shots .hw-shot"));
    const replayBtn = document.getElementById("hw-replay-btn");
    const slowBtn = document.getElementById("hw-slow-btn");

    const seekVideo = (t, shouldPlay) => {
      const apply = () => {
        try { vid.currentTime = t; } catch (_) {}
        if (shouldPlay) vid.play().catch(() => {});
        else vid.pause();
      };
      if (vid.readyState >= 1) apply();
      else {
        vid.addEventListener("loadedmetadata", apply, { once: true });
        try { vid.load(); } catch (_) {}
      }
    };

    shots.forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = Number(btn.dataset.time);
        if (!Number.isFinite(t)) return;
        seekVideo(t, false);
        shots.forEach((b) => b.classList.toggle("active", b === btn));
      });
    });

    vid.addEventListener("timeupdate", () => {
      shots.forEach((b) => {
        const t = Number(b.dataset.time);
        b.classList.toggle("active", Math.abs(vid.currentTime - t) < 0.14);
      });
    });

    if (replayBtn) replayBtn.addEventListener("click", () => seekVideo(3.7, true));
    if (slowBtn) {
      slowBtn.addEventListener("click", () => {
        const slow = vid.playbackRate === 1;
        vid.playbackRate = slow ? 0.25 : 1;
        slowBtn.classList.toggle("active", slow);
        slowBtn.setAttribute("aria-pressed", String(slow));
      });
    }
  }

  /* =========================================================================
   * Motion Gallery (17 Clips: 8 Unitree G1 + 9 EngineAI T800)
   * ========================================================================= */
  function getVisibleGalleryCards() {
    const track = document.getElementById("gallery-track");
    if (!track) return [];
    return Array.from(track.querySelectorAll(".gallery-card")).filter((c) => !c.hidden && !c.classList.contains("is-filtered-out"));
  }

  function syncGalleryPlayback() {
    const track = document.getElementById("gallery-track");
    if (!track) return;
    const allCards = Array.from(track.querySelectorAll(".gallery-card"));
    const visibleCards = getVisibleGalleryCards();
    const activeCard = visibleCards[state.galIndex] || null;
    allCards.forEach((card) => {
      const vid = card.querySelector("video");
      if (!vid) return;
      const shouldPlay =
        state.galInView && !document.hidden && card === activeCard && !card.hidden && !REDUCED_MOTION && !vid.dataset.userPaused;
      if (shouldPlay) {
        if (vid.preload !== "auto") {
          vid.preload = "auto";
          vid.setAttribute("preload", "auto");
        }
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }

  function renderMotionGallery() {
    const stage = document.getElementById("gallery-stage");
    const track = document.getElementById("gallery-track");
    const dotsEl = document.getElementById("gallery-dots");
    if (!stage || !track || !dotsEl || !state.manifest) return;

    if (state.galleryObserver) {
      state.galleryObserver.disconnect();
      state.galleryObserver = null;
    }

    const readyItems = (state.manifest.gallery || []).filter((it) => it.status === "ready");
    state.galReadyItems = readyItems;
    if (!readyItems.length) return;

    const zh = isZh();
    track.innerHTML = readyItems
      .map((item, idx) => {
        const lbl = zh && item.label_zh ? item.label_zh : item.label;
        return `<article class="gallery-card" data-gal-all-idx="${idx}">${buildMinimalPlayerHtml(item, lbl)}</article>`;
      })
      .join("");

    const allCards = Array.from(track.querySelectorAll(".gallery-card"));
    allCards.forEach((card) => {
      wireMinimalPlayer(card);
      card.addEventListener("click", () => {
        const visCards = getVisibleGalleryCards();
        const visIdx = visCards.indexOf(card);
        if (visIdx !== -1 && visIdx !== state.galIndex) goToGallery(visIdx);
      });
    });

    function rebuildDots(visibleItems) {
      const curZh = isZh();
      dotsEl.innerHTML = visibleItems
        .map(
          (item, visIdx) =>
            `<button class="gallery-dot${visIdx === state.galIndex ? " is-active" : ""}" type="button" role="tab" aria-selected="${visIdx === state.galIndex}" aria-label="${esc(curZh && item.label_zh ? item.label_zh : item.label)}" data-gal-idx="${visIdx}"></button>`
        )
        .join("");
      dotsEl.querySelectorAll(".gallery-dot").forEach((dot, visIdx) => {
        dot.addEventListener("click", () => goToGallery(visIdx));
      });
    }

    function updateGalleryPosition() {
      const visibleCards = getVisibleGalleryCards();
      const n = visibleCards.length;
      if (!n) return;
      if (state.galIndex >= n) state.galIndex = 0;

      const stageW = stage.clientWidth;
      const card = visibleCards[state.galIndex];
      if (!card) return;
      const cardW = card.offsetWidth;
      const gap = 20;
      const centerOffset = Math.max(0, (stageW - cardW) / 2);
      const tx = centerOffset - state.galIndex * (cardW + gap);
      track.style.transform = `translate3d(${Math.round(tx)}px, 0, 0)`;

      allCards.forEach((c) => {
        const isAct = c === card;
        c.classList.toggle("is-active", isAct);
        c.setAttribute("aria-current", isAct ? "true" : "false");
        c.querySelectorAll("button, [role=slider]").forEach((el) => { el.tabIndex = isAct ? 0 : -1; });
      });

      dotsEl.querySelectorAll(".gallery-dot").forEach((d, i) => {
        d.classList.toggle("is-active", i === state.galIndex);
        d.setAttribute("aria-selected", String(i === state.galIndex));
      });

      syncGalleryPlayback();
      pumpPreloadQueue();
    }

    function goToGallery(idx) {
      const n = state.galVisibleItems.length;
      if (!n) return;
      state.galIndex = ((idx % n) + n) % n;
      updateGalleryPosition();
    }

    function applyGalleryFilter(filter, resetIndex) {
      const nextFilter = filter || "all";
      state.galFilter = nextFilter;

      document.querySelectorAll("#gallery-filters .gallery-filter-pill").forEach((btn) => {
        const active = btn.dataset.filter === nextFilter;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", String(active));
      });

      const visibleItems = [];
      allCards.forEach((card, idx) => {
        const item = readyItems[idx];
        const robot = item.robot || (item.id && item.id.includes("_g1_") ? "g1" : "t800");
        const matches = nextFilter === "all" || robot === nextFilter;
        card.hidden = !matches;
        card.classList.toggle("is-filtered-out", !matches);
        if (!matches) {
          const vid = card.querySelector("video");
          if (vid && !vid.paused) vid.pause();
        } else {
          visibleItems.push(item);
        }
      });

      state.galVisibleItems = visibleItems;
      if (resetIndex !== false || state.galIndex >= visibleItems.length) state.galIndex = 0;
      rebuildDots(visibleItems);
      updateGalleryPosition();
    }

    state.recenterGallery = updateGalleryPosition;
    state.goToGallery = goToGallery;
    state.applyGalleryFilter = applyGalleryFilter;

    if ("IntersectionObserver" in window) {
      state.galleryObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            state.galInView = entry.isIntersecting && entry.intersectionRatio >= 0.35;
            syncGalleryPlayback();
          }
        },
        { threshold: 0.35 }
      );
      state.galleryObserver.observe(stage);
    }

    applyGalleryFilter(state.galFilter || "all", false);
  }

  function initGalleryControls() {
    document.addEventListener("visibilitychange", syncGalleryPlayback);
    const stage = document.getElementById("gallery-stage");
    const prevBtn = document.getElementById("gal-prev");
    const nextBtn = document.getElementById("gal-next");
    const filterBar = document.getElementById("gallery-filters");

    if (prevBtn) prevBtn.addEventListener("click", () => state.goToGallery && state.goToGallery(state.galIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => state.goToGallery && state.goToGallery(state.galIndex + 1));

    if (filterBar) {
      filterBar.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-filter]");
        if (!btn || !state.applyGalleryFilter) return;
        if (btn.dataset.filter !== state.galFilter) state.applyGalleryFilter(btn.dataset.filter, true);
      });
    }

    if (stage) {
      stage.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); state.goToGallery && state.goToGallery(state.galIndex - 1); }
        else if (e.key === "ArrowRight") { e.preventDefault(); state.goToGallery && state.goToGallery(state.galIndex + 1); }
      });
      let dragX = null;
      stage.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".minimal-bar")) return;
        dragX = e.clientX;
      });
      stage.addEventListener("pointerup", (e) => {
        if (dragX === null) return;
        const dx = e.clientX - dragX;
        dragX = null;
        if (Math.abs(dx) > 45 && state.goToGallery) state.goToGallery(dx < 0 ? state.galIndex + 1 : state.galIndex - 1);
      });
      stage.addEventListener("pointercancel", () => { dragX = null; });
    }
  }

  /* =========================================================================
   * Visuals, Navigation, Language Switch, Gallery Jump & BibTeX Copy
   * ========================================================================= */
  function renderVisuals() {
    if (window.MimicCharts) {
      window.MimicCharts.renderTimeScaleBars(document.getElementById("time-scale-bars"), isZh());
      window.MimicCharts.renderEngineCompare(document.getElementById("engine-compare-chart"), state.curves, isZh());
      window.MimicCharts.renderConvergenceAndRadar(
        document.getElementById("conv-ret-chart"),
        document.getElementById("conv-fails-chart"),
        document.getElementById("radar-chart"),
        document.getElementById("conv-legend"),
        state.curves,
        isZh()
      );
    }
  }

  function updateGalleryLabels() {
    const zh = isZh();
    document.querySelectorAll("#gallery-track .gallery-card").forEach((card) => {
      const idx = Number(card.dataset.galAllIdx);
      const item = state.galReadyItems[idx];
      if (!item) return;
      const lbl = card.querySelector(".minimal-label");
      if (lbl) lbl.textContent = zh && item.label_zh ? item.label_zh : item.label;
    });
  }

  /* =========================================================================
   * Launch Film Player (#film) — Adaptive HEVC / H.264 / Mobile 720p + Chapters
   * ========================================================================= */
  function filmPlaySvg() {
    return `<svg width="13" height="13" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M2.8 1.5l7.4 4.5-7.4 4.5z"/></svg>`;
  }

  function filmPauseSvg() {
    return `<svg width="13" height="13" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="2.2" y="1.8" width="2.6" height="8.4" rx="0.6"/><rect x="7.2" y="1.8" width="2.6" height="8.4" rx="0.6"/></svg>`;
  }

  function filmSoundOnSvg() {
    return `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.2H5L8.2 3.4v9.2L5 9.8H2.5z" fill="currentColor" stroke="none"/><path d="M10.7 5.6a3.4 3.4 0 0 1 0 4.8M12.7 3.7a6.1 6.1 0 0 1 0 8.6"/></svg>`;
  }

  function filmSoundOffSvg() {
    return `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.2H5L8.2 3.4v9.2L5 9.8H2.5z" fill="currentColor" stroke="none"/><path d="M10.6 6l3.4 4M14 6l-3.4 4"/></svg>`;
  }

  function renderLaunchFilm(preserveState) {
    const host = document.getElementById("launch-film-host");
    if (!host || !state.manifest || !state.manifest.launch_film) return;
    const film = state.manifest.launch_film;
    if (film.status !== "ready") return;

    const prevVid = preserveState ? document.getElementById("launch-film-video") : null;
    const resumeTime = prevVid && Number.isFinite(prevVid.currentTime) ? prevVid.currentTime : 0;
    const resumePlaying = !!(prevVid && !prevVid.paused && !prevVid.ended);
    const resumeMuted = prevVid ? !!prevVid.muted : false;

    const chapters = Array.isArray(film.chapters) ? film.chapters : [];
    const posterSrc = film.sources.poster || film.fallback_poster || "";
    const fallbackDuration = Math.max(1, Number(film.duration_s) || 48);

    const fmtTime = (sec) => {
      const s = Math.max(0, Math.floor(Number(sec) || 0));
      return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    };
    const chapLabel = (ch) =>
      isZh() ? (ch.label_zh || ch.label_en || ch.label || "") : (ch.label_en || ch.label || "");

    const buildMilestonesHtml = (dur) =>
      chapters
        .map((ch, idx) => {
          const t = Math.max(0, Number(ch.t) || 0);
          const pct = Math.min(100, Math.max(0, (t / dur) * 100));
          const lbl = chapLabel(ch);
          const edgeCls = pct <= 8 ? " is-edge-start" : pct >= 90 ? " is-edge-end" : "";
          const tip = `${fmtTime(t)} · ${lbl}`;
          return `
            <button
              class="film-milestone-dot${idx === 0 ? " is-active is-reached" : ""}${edgeCls}"
              type="button"
              data-idx="${idx}"
              data-seek="${t}"
              data-label="${esc(lbl)}"
              style="left:${pct.toFixed(3)}%"
              aria-label="${esc(tip)}"
            >
              <span class="film-milestone-tip" aria-hidden="true"><span class="film-tip-time">${fmtTime(t)}</span><span class="film-tip-sep">·</span><span class="film-tip-lbl">${esc(lbl)}</span></span>
            </button>`;
        })
        .join("");

    const buildTicksHtml = (dur) =>
      chapters
        .map((ch, idx) => {
          const t = Math.max(0, Number(ch.t) || 0);
          const pct = Math.min(100, Math.max(0, (t / dur) * 100));
          const edgeCls = pct <= 4 ? " is-edge-start" : pct >= 96 ? " is-edge-end" : "";
          return `<span class="film-milestone-tick${idx === 0 ? " is-active" : ""}${edgeCls}" data-idx="${idx}" style="left:${pct.toFixed(3)}%">${fmtTime(t)}</span>`;
        })
        .join("");

    host.innerHTML = `
      <div class="film-viewport" id="film-viewport">
        <video id="launch-film-video" playsinline disablepictureinpicture controlslist="nodownload noremoteplayback noplaybackrate" preload="metadata" poster="${esc(posterSrc)}">
          ${buildVideoSourcesHtml(film.sources)}
        </video>
        <div class="film-overlay-center" id="film-overlay">
          <button class="film-play-hero-btn" id="btn-film-play" type="button" aria-label="${esc(tr("film_play_btn"))}">
            <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.2 2.4l9.2 5.6-9.2 5.6z"/></svg>
          </button>
        </div>
      </div>
      <div class="film-player-shell">
        <div class="film-player-bar">
          <div class="film-ctrl-left">
            <button class="film-icon-btn" id="btn-film-toggle" type="button" aria-label="${esc(tr("film_play"))}" aria-pressed="false">${filmPlaySvg()}</button>
            <span class="film-time-readout" id="film-time-readout">0:00 / ${fmtTime(fallbackDuration)}</span>
          </div>
          <div class="film-scrub-wrap" id="film-scrub-wrap">
            <div class="film-scrub" id="film-scrub" role="slider" tabindex="0" aria-label="${esc(tr("film_progress"))}" aria-valuemin="0" aria-valuemax="${Math.round(fallbackDuration)}" aria-valuenow="0" aria-valuetext="0:00">
              <div class="film-scrub-track">
                <div class="film-scrub-buffered" id="film-scrub-buffered"></div>
                <div class="film-scrub-fill" id="film-scrub-fill"></div>
              </div>
              <div class="film-scrub-thumb" id="film-scrub-thumb"></div>
              <div class="film-milestones" id="film-milestones">${buildMilestonesHtml(fallbackDuration)}</div>
            </div>
            <div class="film-milestone-ticks" id="film-milestone-ticks" aria-hidden="true">${buildTicksHtml(fallbackDuration)}</div>
          </div>
          <div class="film-ctrl-right">
            <button class="film-icon-btn" id="btn-film-mute" type="button" aria-label="${esc(tr("film_mute_aria"))}" aria-pressed="false">${filmSoundOnSvg()}</button>
            <button class="film-icon-btn" id="btn-film-fs" type="button" aria-label="${esc(tr("video_fullscreen"))}">${fullscreenSvg()}</button>
          </div>
        </div>
      </div>`;

    const vid = document.getElementById("launch-film-video");
    const vp = document.getElementById("film-viewport");
    const ov = document.getElementById("film-overlay");
    const heroPlayBtn = document.getElementById("btn-film-play");
    const toggleBtn = document.getElementById("btn-film-toggle");
    const muteBtn = document.getElementById("btn-film-mute");
    const fsBtn = document.getElementById("btn-film-fs");
    const scrubEl = document.getElementById("film-scrub");
    const bufEl = document.getElementById("film-scrub-buffered");
    const fillEl = document.getElementById("film-scrub-fill");
    const thumbEl = document.getElementById("film-scrub-thumb");
    const timeEl = document.getElementById("film-time-readout");
    const dotsWrap = document.getElementById("film-milestones");
    const ticksWrap = document.getElementById("film-milestone-ticks");

    if (!vid) return;
    vid.controls = false;
    vid.removeAttribute("controls");
    vid.muted = resumeMuted;

    let totalDur = fallbackDuration;
    let isDragging = false;
    const dotEls = Array.from(dotsWrap ? dotsWrap.querySelectorAll(".film-milestone-dot") : []);
    const tickEls = Array.from(ticksWrap ? ticksWrap.querySelectorAll(".film-milestone-tick") : []);

    const repositionMilestones = () => {
      if (!totalDur || totalDur <= 0) return;
      dotEls.forEach((dot) => {
        const t = Math.max(0, Number(dot.dataset.seek) || 0);
        const pct = Math.min(100, Math.max(0, (t / totalDur) * 100));
        dot.style.left = `${pct.toFixed(3)}%`;
        dot.classList.toggle("is-edge-start", pct <= 8);
        dot.classList.toggle("is-edge-end", pct >= 90);
      });
      tickEls.forEach((tk, idx) => {
        const ch = chapters[idx];
        const t = ch ? Math.max(0, Number(ch.t) || 0) : 0;
        const pct = Math.min(100, Math.max(0, (t / totalDur) * 100));
        tk.style.left = `${pct.toFixed(3)}%`;
        tk.classList.toggle("is-edge-start", pct <= 4);
        tk.classList.toggle("is-edge-end", pct >= 96);
      });
    };

    const syncAudioUi = () => {
      if (!muteBtn) return;
      const muted = !!vid.muted;
      muteBtn.innerHTML = muted ? filmSoundOffSvg() : filmSoundOnSvg();
      muteBtn.setAttribute("aria-pressed", String(muted));
      muteBtn.setAttribute("aria-label", tr(muted ? "film_unmute_aria" : "film_mute_aria"));
    };

    const syncPlayUi = () => {
      const playing = !vid.paused && !vid.ended;
      if (ov) ov.classList.toggle("is-hidden", playing);
      if (toggleBtn) {
        toggleBtn.innerHTML = playing ? filmPauseSvg() : filmPlaySvg();
        toggleBtn.setAttribute("aria-pressed", String(playing));
        toggleBtn.setAttribute("aria-label", tr(playing ? "film_pause" : "film_play"));
      }
    };

    const syncProgressUi = (overrideTime) => {
      const t = overrideTime !== undefined ? overrideTime : (vid.currentTime || 0);
      const clamped = Math.min(totalDur, Math.max(0, t));
      const pct = totalDur > 0 ? (clamped / totalDur) * 100 : 0;
      if (fillEl) fillEl.style.width = `${pct.toFixed(3)}%`;
      if (thumbEl) thumbEl.style.left = `${pct.toFixed(3)}%`;
      if (timeEl) timeEl.textContent = `${fmtTime(clamped)} / ${fmtTime(totalDur)}`;
      if (scrubEl) {
        scrubEl.setAttribute("aria-valuemax", String(Math.round(totalDur)));
        scrubEl.setAttribute("aria-valuenow", String(Math.round(clamped)));
        scrubEl.setAttribute("aria-valuetext", `${fmtTime(clamped)} / ${fmtTime(totalDur)}`);
      }
      if (vid.buffered && vid.buffered.length > 0 && bufEl && totalDur > 0) {
        const end = vid.buffered.end(vid.buffered.length - 1);
        bufEl.style.width = `${Math.min(100, (end / totalDur) * 100).toFixed(3)}%`;
      }
      let activeIdx = 0;
      chapters.forEach((c, i) => {
        if (clamped >= (Number(c.t) || 0) - 0.05) activeIdx = i;
      });
      dotEls.forEach((dot, i) => {
        const dt = Number(dot.dataset.seek) || 0;
        dot.classList.toggle("is-active", i === activeIdx);
        dot.classList.toggle("is-reached", clamped >= dt - 0.05);
      });
      tickEls.forEach((tk, i) => tk.classList.toggle("is-active", i === activeIdx));
    };

    const seekTo = (sec) => {
      const target = Math.min(totalDur, Math.max(0, Number(sec) || 0));
      try { vid.currentTime = target; } catch (_) {}
      syncProgressUi(target);
    };

    let playAttemptId = 0;
    const startPlayback = (unmuteOnHero) => {
      const id = ++playAttemptId;
      if (unmuteOnHero) vid.muted = false;
      const p = vid.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          if (id === playAttemptId && !vid.muted) {
            vid.muted = true;
            syncAudioUi();
            vid.play().catch(() => {});
          }
        });
      }
      syncAudioUi();
      syncPlayUi();
    };

    const togglePlayback = () => {
      if (vid.paused || vid.ended) {
        if (vid.ended) seekTo(0);
        startPlayback(false);
      } else {
        playAttemptId += 1;
        vid.pause();
      }
    };

    dotEls.forEach((dot) => {
      dot.addEventListener("pointerdown", (e) => e.stopPropagation());
      dot.addEventListener("click", (e) => {
        e.stopPropagation();
        seekTo(Number(dot.dataset.seek) || 0);
      });
    });

    if (heroPlayBtn) {
      heroPlayBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        startPlayback(true);
      });
    }
    if (vp) vp.addEventListener("click", () => togglePlayback());
    if (toggleBtn) toggleBtn.addEventListener("click", () => togglePlayback());

    if (scrubEl) {
      const timeFromClientX = (clientX) => {
        const rect = scrubEl.getBoundingClientRect();
        const ratio = rect.width > 0 ? Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) : 0;
        return ratio * totalDur;
      };
      scrubEl.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".film-milestone-dot")) return;
        isDragging = true;
        scrubEl.classList.add("is-dragging");
        try { scrubEl.setPointerCapture(e.pointerId); } catch (_) {}
        seekTo(timeFromClientX(e.clientX));
      });
      scrubEl.addEventListener("pointermove", (e) => {
        if (!isDragging) return;
        seekTo(timeFromClientX(e.clientX));
      });
      const endDrag = (e) => {
        if (!isDragging) return;
        isDragging = false;
        scrubEl.classList.remove("is-dragging");
        try { scrubEl.releasePointerCapture(e.pointerId); } catch (_) {}
      };
      scrubEl.addEventListener("pointerup", endDrag);
      scrubEl.addEventListener("pointercancel", endDrag);
      scrubEl.addEventListener("keydown", (e) => {
        if (e.target.closest(".film-milestone-dot")) return;
        if (e.key === "ArrowRight") { e.preventDefault(); seekTo((vid.currentTime || 0) + 5); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); seekTo((vid.currentTime || 0) - 5); }
        else if (e.key === "Home") { e.preventDefault(); seekTo(0); }
        else if (e.key === "End") { e.preventDefault(); seekTo(totalDur); }
        else if (e.key === " ") { e.preventDefault(); togglePlayback(); }
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener("click", () => {
        vid.muted = !vid.muted;
        syncAudioUi();
      });
    }
    if (fsBtn) {
      fsBtn.addEventListener("click", () => requestVideoFullscreen(vid));
    }

    vid.addEventListener("loadedmetadata", () => {
      if (Number.isFinite(vid.duration) && vid.duration > 0) {
        totalDur = vid.duration;
        repositionMilestones();
        if (resumeTime > 0.05 && resumeTime < totalDur) {
          try { vid.currentTime = resumeTime; } catch (_) {}
        }
        if (resumePlaying) startPlayback(false);
        syncProgressUi();
      }
    });
    vid.addEventListener("play", () => {
      vid.controls = false;
      vid.removeAttribute("controls");
      syncPlayUi();
    });
    vid.addEventListener("pause", () => {
      playAttemptId += 1;
      syncPlayUi();
    });
    vid.addEventListener("ended", syncPlayUi);
    vid.addEventListener("volumechange", syncAudioUi);
    vid.addEventListener("progress", () => syncProgressUi());
    vid.addEventListener("timeupdate", () => {
      if (!isDragging) syncProgressUi();
    });
    vid.addEventListener("seeked", () => syncProgressUi());

    state.syncFilmLabels = () => {
      if (heroPlayBtn) heroPlayBtn.setAttribute("aria-label", tr("film_play_btn"));
      if (scrubEl) scrubEl.setAttribute("aria-label", tr("film_progress"));
      if (fsBtn) fsBtn.setAttribute("aria-label", tr("video_fullscreen"));
      dotEls.forEach((dot, idx) => {
        const ch = chapters[idx];
        if (!ch) return;
        const lbl = chapLabel(ch);
        const t = Math.max(0, Number(ch.t) || 0);
        dot.dataset.label = lbl;
        dot.setAttribute("aria-label", `${fmtTime(t)} · ${lbl}`);
        const lblSpan = dot.querySelector(".film-tip-lbl");
        if (lblSpan) lblSpan.textContent = lbl;
      });
      syncPlayUi();
      syncAudioUi();
    };

    syncAudioUi();
    syncPlayUi();
    syncProgressUi(resumeTime);
  }

  function initNavigationAndUI() {
    const navLinks = Array.from(document.querySelectorAll("#site-nav .nav-links a[href^='#']"));
    const sections = navLinks.map((a) => ({ a, sec: document.querySelector(a.getAttribute("href")) })).filter((x) => x.sec);

    const syncScroll = () => {
      if ((state.heroState === "intro" || state.heroState === "handoff") && window.scrollY > 120) {
        setHeroState("settled", "user_scroll");
      }
      if (window.scrollY > 80) triggerStage1Preload();

      let activeHref = null;
      if (window.scrollY >= 60) {
        for (const item of sections) {
          if (item.sec.getBoundingClientRect().top <= 140) activeHref = item.a.getAttribute("href");
        }
      }
      navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === activeHref));
    };

    window.addEventListener("scroll", syncScroll, { passive: true });
    let resizeTimer = null;
    window.addEventListener(
      "resize",
      () => {
        applyHeroMorphGeometry(state.heroState, true);
        if (state.recenterGallery) state.recenterGallery();
        renderVisuals();
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          const nowMobileMedia = window.innerWidth < 768;
          if (nowMobileMedia !== state.wasMobileMedia) {
            state.wasMobileMedia = nowMobileMedia;
            renderLaunchFilm(true);
            renderMotionGallery();
          }
        }, 150);
      },
      { passive: true }
    );
    syncScroll();

    // Replay intro
    const replayBtn = document.getElementById("btn-replay-intro");
    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        if (window.scrollY > 40) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        setHeroState("intro", "user_replay");
      });
    }

    // Mobile drawer
    const mobToggle = document.getElementById("mobile-nav-toggle");
    const mobDrawer = document.getElementById("mobile-nav-drawer");
    if (mobToggle && mobDrawer) {
      mobToggle.addEventListener("click", () => {
        const opening = mobDrawer.hidden;
        mobDrawer.hidden = !opening;
        mobToggle.setAttribute("aria-expanded", String(opening));
      });
      mobDrawer.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => {
          mobDrawer.hidden = true;
          mobToggle.setAttribute("aria-expanded", "false");
        });
      });
    }

    // Theme toggle (synced with /paper/ via localStorage['mimicduo_theme'])
    const themeBtn = document.getElementById("theme-toggle");
    const applyTheme = (mode, save) => {
      const dark = mode === "dark";
      if (dark) document.documentElement.dataset.theme = "dark";
      else delete document.documentElement.dataset.theme;
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.content = dark ? "#0f141c" : "#ffffff";
      if (themeBtn) {
        themeBtn.setAttribute("aria-pressed", String(dark));
        themeBtn.title = dark ? "切换浅色模式 / Switch to light mode" : "切换深色模式 / Switch to dark mode";
      }
      if (save) {
        try { localStorage.setItem("mimicduo_theme", dark ? "dark" : "light"); } catch (_) {}
      }
    };
    const initDark = document.documentElement.dataset.theme === "dark";
    applyTheme(initDark ? "dark" : "light", false);
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        applyTheme(next, true);
        renderVisuals();
      });
    }

    // Language switch
    const langGroup = document.getElementById("ctrl-lang");
    if (langGroup) {
      langGroup.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-lang]");
        if (!btn || !window.MimicI18n) return;
        const target = btn.dataset.lang;
        if (target !== window.MimicI18n.getLang()) {
          window.MimicI18n.setLang(target, true);
          updateGalleryLabels();
          if (state.syncFilmLabels) state.syncFilmLabels();
          renderVisuals();
        }
      });
    }

    // Cross-embodiment -> filter & scroll to gallery
    document.querySelectorAll("[data-jump-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.jumpFilter;
        if (state.applyGalleryFilter) state.applyGalleryFilter(filter, true);
        const gal = document.getElementById("gallery");
        if (gal) gal.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // BibTeX copy
    const copyBtn = document.getElementById("btn-copy-bibtex");
    const bibPre = document.getElementById("bibtex-content");
    if (copyBtn && bibPre) {
      copyBtn.addEventListener("click", () => {
        const text = bibPre.textContent || "";
        const done = () => {
          copyBtn.textContent = tr("bibtex_copied");
          setTimeout(() => { copyBtn.textContent = tr("bibtex_copy"); }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(done);
        } else {
          done();
        }
      });
    }
  }

  function initEmbodimentVideos() {
    const sec = document.getElementById("embodiments");
    if (!sec) return;
    const vids = Array.from(sec.querySelectorAll("video.emb-video"));
    if (!vids.length) return;
    let inView = false;

    const sync = () => {
      const shouldPlay = inView && !document.hidden && !REDUCED_MOTION;
      vids.forEach((v) => {
        if (shouldPlay) {
          if (v.preload !== "auto") {
            v.preload = "auto";
            v.setAttribute("preload", "auto");
          }
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      });
    };

    document.addEventListener("visibilitychange", sync);
    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          inView = entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.2);
          sync();
        },
        { threshold: 0.2 }
      );
      obs.observe(sec);
    } else {
      inView = true;
      sync();
    }
  }

  async function init() {
    if (window.MimicI18n) window.MimicI18n.applyStaticTranslations();
    initHardwareVideo();
    initEmbodimentVideos();
    initGalleryControls();
    initNavigationAndUI();

    const [manifestRes, curvesRes] = await Promise.all([
      fetch("assets/media/manifest.json").then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch("assets/data/site_curves.json").then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]);

    state.manifest = manifestRes;
    state.curves = curvesRes;

    renderHeroVideo();
    renderLaunchFilm(false);
    renderMotionGallery();
    renderVisuals();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
