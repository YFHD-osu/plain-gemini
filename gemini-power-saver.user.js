// ==UserScript==
// @name         Gemini Power Saver & Smooth UI (Plain Gemini)
// @namespace    https://github.com/plain-gemini
// @version      3.1.0
// @description  消除 Gemini 網頁閒置 GPU/CPU 動畫與側邊欄 WAAPI 動畫、移除光暈/毛玻璃/漣漪裝飾、抬高輸入框位置、優化按鈕反應延遲與 DOM 虛擬化、攔截遙測請求。
// @author       Antigravity
// @match        https://gemini.google.com/*
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==

(function () {
  'use strict';

  const STYLE_ID = 'plain-gemini-perf-style';
  const OLD_STYLE_ID = 'gemini-extreme-smooth-v2-7';
  const TELEMETRY_URL_PART = 'play.google.com/log';

  const stats = {
    startedAt: Date.now(),
    blockedTelemetryCount: 0,
  };

  /**
   * Build the stylesheet rules that eliminate infinite compositor/main-thread
   * loops, GPU blur/backdrop-filter layers, decorative clutter, and offscreen
   * DOM layout/paint work while preserving Angular CDK overlay lifecycles and
   * KaTeX dark-mode math inversion.
   */
  const CSS_RULES = `
    /* ------------------------------------------------------------------
     * [1] 全域徹底停用 CSS 動畫與過渡（避免 0.001ms 觸發 Zone.js 雙重變更偵測）
     * 僅對 .cdk-overlay-container 內部的彈出選單/對話框保留 0.001ms，確保
     * Angular CDK 能觸發 animationend/transitionend 正常關閉卸載。
     * ------------------------------------------------------------------ */
    *, *::before, *::after {
      animation: none !important;
      transition: none !important;
      scroll-behavior: auto !important;
      will-change: auto !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      mix-blend-mode: normal !important;
    }

    .cdk-overlay-container *,
    .cdk-overlay-container *::before,
    .cdk-overlay-container *::after {
      animation-duration: 0.001ms !important;
      animation-delay: 0s !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.001ms !important;
      transition-delay: 0s !important;
    }

    /* 徹底停用已知無限循環 GPU/Main-Thread 動畫（避免 70+ FPS 閒置空轉） */
    chat-loading-animation,
    chat-loading-animation *,
    .nl-bg-layer,
    .nl-fg-layer,
    .nl-blob,
    .gradient-strip,
    .lm-glow,
    .lm-glow::before,
    .lm-glow::after,
    .diwali-stage-overlay,
    .gem-shimmer-active::before,
    .turn-navigation-skeleton-shimmer,
    generated-image .loader.animate::before,
    generated-video .loader.animate::before,
    .generated-images-container.loader-grid.animate::before,
    .image-gallery.loader-grid.animate::before,
    mat-progress-spinner,
    mat-progress-spinner *,
    .mat-mdc-progress-spinner,
    .mat-mdc-progress-spinner *,
    .mdc-circular-progress,
    .mdc-circular-progress *,
    gem-icon-button.send-button.transcription-waiting,
    gem-icon-button.send-button.processing-files {
      animation: none !important;
      transition: none !important;
    }

    /* 覆寫 Gemini 串流文字與側邊欄內聯 CSS 動畫時間變數 */
    .markdown,
    .markdown-main-panel {
      --animation-duration: 0ms !important;
    }
    side-navigation-content,
    .sidenav-with-history-container {
      --side-nav-transition-duration: 0ms !important;
      --side-nav-open-item-opacity-duration: 0ms !important;
      --side-nav-open-item-opacity-delay: 0ms !important;
      --side-nav-close-item-opacity-duration: 0ms !important;
      --position-duration: 0ms !important;
      --position-delay: 0ms !important;
      --opacity-duration: 0ms !important;
      --opacity-delay: 0ms !important;
    }

    /* ------------------------------------------------------------------
     * [2] 隱藏無用裝飾與高耗電背景層（不影響任何功能操作）
     * ------------------------------------------------------------------ */
    chat-loading-animation,
    .nl-bg-layer,
    .nl-fg-layer,
    .nl-blob,
    .gradient-strip,
    .lm-glow,
    .diwali-stage-overlay,
    .top-gradient,
    .bottom-gradient,
    .top-gradient-container,
    .bottom-gradient-container,
    .input-gradient-overlay::before,
    .input-gradient-overlay::after,
    mat-progress-bar,
    .mat-mdc-progress-bar,
    .mdc-linear-progress,
    .mat-ripple,
    .mat-mdc-button-ripple,
    .mat-mdc-button-persistent-ripple,
    .mat-ripple-element,
    hallucination-disclaimer,
    .hallucination-disclaimer {
      display: none !important;
      visibility: hidden !important;
      pointer-events: none !important;
    }

    /* 靜態輕量載入指示取代轉圈 SVG（零無限 keyframes，不喚醒合成器） */
    mat-progress-spinner svg,
    .mat-mdc-progress-spinner svg,
    mat-spinner svg,
    .mdc-circular-progress svg {
      display: none !important;
    }
    mat-progress-spinner::after,
    .mat-mdc-progress-spinner::after,
    mat-spinner::after,
    .mdc-circular-progress::after {
      content: "⋯" !important;
      display: inline-block !important;
      font-size: 16px !important;
      font-weight: 700 !important;
      color: #8ab4f8 !important;
      line-height: 1 !important;
      letter-spacing: 2px !important;
    }

    /* ------------------------------------------------------------------
     * [3] 移除高耗能模糊濾鏡、毛玻璃與多層陰影（保留 KaTeX 數學公式反色）
     * ------------------------------------------------------------------ */
    .blur-bg,
    .blur-bg.visible-primary-message {
      filter: none !important;
      background: var(--lumi-sys-color--surface, #131314) !important;
    }
    .glass-theme,
    .glass-menu,
    .glass-menu .submenu-container > gem-menu,
    .glass-menu.cdk-overlay-pane > :not(.submenu-scrim),
    .glass-menu.mat-mdc-menu-panel {
      background-color: var(--gem-sys-color--surface-container, #1e1f20) !important;
      border: 1px solid rgba(128, 134, 139, 0.25) !important;
    }
    .input-gradient-overlay,
    .input-gradient {
      background: none !important;
      background-image: none !important;
    }
    input-area-v2,
    .input-box-shadow,
    button.back-to-bottom-fab,
    bard-sidenav,
    .sidenav-with-history-container {
      box-shadow: none !important;
    }
    input-area-v2 {
      border: 1px solid rgba(128, 134, 139, 0.28) !important;
    }

    /* ------------------------------------------------------------------
     * [4] 長對話與側邊欄 DOM 虛擬化 / Containment
     * 使用 contain-intrinsic-size: auto <est> 記住已量測高度，避免捲動 CLS 跳動，
     * 並排除全螢幕 Canvas/MCP 模式避免裁切。
     * ------------------------------------------------------------------ */
    infinite-scroller.chat-history > .conversation-container:not(.mcp-pseudo-fullscreen-active-turn) {
      content-visibility: auto !important;
      contain-intrinsic-size: auto 600px !important;
      contain: layout style !important;
    }
    code-block,
    .code-block,
    pre {
      contain: layout style !important;
    }
    bard-sidenav gem-nav-list-item,
    bard-sidenav .conversation-items-container {
      content-visibility: auto !important;
      contain-intrinsic-size: auto 44px !important;
      contain: layout style !important;
    }
    bard-sidenav,
    input-container {
      contain: layout style !important;
    }

    /* 抬高一般對話中的「問問 Gemini」輸入框，並加上純色底遮擋下方捲動文字 */
    chat-window:not(.center-input-layout) input-container {
      padding-bottom: 48px !important;
      background: var(--bard-color-synthetic--chat-window-surface, var(--lumi-sys-color--surface, #0f0f0f)) !important;
    }
    chat-window:not(.center-input-layout) infinite-scroller.chat-history {
      padding-bottom: 52px !important;
    }

    /* 保持側欄與頂部控制鈕佈局穩定 */
    bard-sidenav-container {
      display: flex !important;
      position: relative !important;
    }
    bard-sidenav-content,
    mat-sidenav-content,
    .chat-history-container {
      min-width: 0 !important;
      flex: 1 1 auto !important;
      display: flex !important;
      flex-direction: column !important;
    }
    .side-nav-menu-button {
      z-index: 20 !important;
    }
    .sidenav-header-buttons,
    .sidenav-header-buttons-desktop {
      opacity: 1 !important;
      visibility: visible !important;
      display: flex !important;
      position: absolute !important;
      top: 8px !important;
      right: 8px !important;
      z-index: 15 !important;
    }

    /* ------------------------------------------------------------------
     * [5] 視窗縮放中與背景分頁保護
     * ------------------------------------------------------------------ */
    html.pg-resizing *,
    html.pg-resizing *::before,
    html.pg-resizing *::after,
    html.pg-tab-hidden *,
    html.pg-tab-hidden *::before,
    html.pg-tab-hidden *::after {
      animation-play-state: paused !important;
      transition: none !important;
    }
  `;

  function injectStyle() {
    const oldStyle = document.getElementById(OLD_STYLE_ID);
    if (oldStyle) oldStyle.disabled = true;

    let style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = CSS_RULES;
    }
    const target = document.head || document.documentElement;
    if (target && style.parentNode !== target) {
      target.appendChild(style);
    }
  }

  /**
   * Clamp Web Animations API (Element.prototype.animate) durations to 0ms so
   * Angular @angular/animations (e.g. bard-sidenav 300ms width animation)
   * complete in a single frame instead of causing 15+ consecutive reflows.
   */
  function installWebAnimationsGuard() {
    if (typeof Element === 'undefined' || typeof Element.prototype.animate !== 'function') {
      return;
    }
    if (Element.prototype.animate.__pgPatched) return;
    const origAnimate = Element.prototype.animate;
    const patchedAnimate = function (keyframes, options) {
      let nextOpts = options;
      if (typeof options === 'number') {
        nextOpts = 0;
      } else if (options && typeof options === 'object') {
        nextOpts = Object.assign({}, options, { duration: 0, delay: 0, endDelay: 0 });
      }
      return origAnimate.call(this, keyframes, nextOpts);
    };
    patchedAnimate.__pgPatched = true;
    Element.prototype.animate = patchedAnimate;
  }

  /**
   * Short-circuit high-frequency Clearcut telemetry beacons/fetches to
   * play.google.com/log so background interaction logging does not wake the
   * network stack or generate ERR_BLOCKED_BY_CLIENT retry noise.
   */
  function installTelemetryGuard() {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const origBeacon = navigator.sendBeacon.bind(navigator);
      navigator.sendBeacon = function (url, data) {
        if (typeof url === 'string' && url.includes(TELEMETRY_URL_PART)) {
          stats.blockedTelemetryCount++;
          return true;
        }
        return origBeacon(url, data);
      };
    }

    if (typeof window.fetch === 'function') {
      const origFetch = window.fetch.bind(window);
      window.fetch = function (input, init) {
        const url = typeof input === 'string' ? input : (input && input.url) || '';
        if (url.includes(TELEMETRY_URL_PART)) {
          stats.blockedTelemetryCount++;
          return Promise.resolve(new Response(null, { status: 204 }));
        }
        return origFetch(input, init);
      };
    }
  }

  function installLifecycleGuards() {
    let resizeTimer = 0;
    window.addEventListener(
      'resize',
      () => {
        const root = document.documentElement;
        if (!root) return;
        root.classList.add('pg-resizing');
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          root.classList.remove('pg-resizing');
        }, 150);
      },
      { passive: true }
    );

    const syncVisibility = () => {
      const root = document.documentElement;
      if (!root) return;
      root.classList.toggle('pg-tab-hidden', document.hidden);
    };
    document.addEventListener('visibilitychange', syncVisibility, { passive: true });
    syncVisibility();
  }

  /**
   * Read-only diagnostic helper for ongoing performance auditing via DevTools.
   */
  window.__plainGeminiStats = function () {
    const runningAnims = document.getAnimations
      ? document.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length
      : 0;
    const convs = document.querySelectorAll('.conversation-container');
    let offscreenConvs = 0;
    for (const c of convs) {
      const r = c.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) offscreenConvs++;
    }
    return {
      version: '3.1.0',
      uptimeSec: Math.round((Date.now() - stats.startedAt) / 1000),
      totalNodes: document.querySelectorAll('*').length,
      conversationTurns: convs.length,
      offscreenVirtualizedTurns: offscreenConvs,
      runningAnimations: runningAnims,
      blockedTelemetryRequests: stats.blockedTelemetryCount,
      usedJSHeapMB: performance.memory
        ? Math.round(performance.memory.usedJSHeapSize / 1048576)
        : null,
    };
  };

  injectStyle();
  installWebAnimationsGuard();
  installTelemetryGuard();
  installLifecycleGuards();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectStyle, { once: true });
  }
})();
