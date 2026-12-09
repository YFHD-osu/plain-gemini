// ==UserScript==
// @name         Plain Gemini
// @namespace    https://https://github.com/YFHD-osu/plain-gemini
// @version      1.0.3
// @description  Optimizes Gemini Web performance by disabling idle GPU/CPU, Lottie thinking-dots SVG, and sidebar WAAPI animations, stripping glow/blur/ripple effects, raising the input box, improving button responsiveness and DOM virtualization, and blocking telemetry.
// @author       Antigravity, YFHD-osu
// @match        https://gemini.google.com/*
// @updateURL    https://raw.githubusercontent.com/YFHD-osu/plain-gemini/main/plain-gemini.user.js
// @downloadURL  https://raw.githubusercontent.com/YFHD-osu/plain-gemini/main/plain-gemini.user.js
// @run-at       document-start
// @grant        none
// @noframes
// @icon64       data:image/png;base64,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
// ==/UserScript==

(function () {
  "use strict";

  const STYLE_ID = "plain-gemini-perf-style";
  const OLD_STYLE_ID = "gemini-extreme-smooth-v2-7";
  const TELEMETRY_URL_PART = "play.google.com/log";

  const stats = {
    startedAt: Date.now(),
    blockedTelemetryCount: 0,
    blockedThinkingLottieCount: 0,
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

    /* 以純文字思考表情取代 thinking-dots-animation 的 Lottie SVG 動畫（零 rAF / 零 SVG 重繪） */
    thinking-dots-animation svg,
    .thinking-dots-animation svg {
      display: none !important;
    }
    thinking-dots-animation > .thinking-dots-animation {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      line-height: 1 !important;
    }
    thinking-dots-animation > .thinking-dots-animation::after {
      content: "🤔" !important;
      display: inline-block !important;
      font-size: 18px !important;
      line-height: 1 !important;
      font-style: normal !important;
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
    input-area-v2,
    button.back-to-bottom-fab {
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
    bard-sidenav {
      contain: layout style !important;
    }
    /* input-container 僅套用 style containment，避免 contain: layout 截斷內部 position: fixed 的浮動按鈕 */
    input-container {
      contain: style !important;
    }

    /* 抬高一般對話中的「問問 Gemini」輸入框，並保持背景透明避免遮擋後方對話文字（排除首頁與全螢幕 Canvas/Immersive 模式） */
    chat-window:not(.center-input-layout):not(.full-width-immersive) input-container:not(:has(> .input-area-container.hide-input)) {
      padding-bottom: 48px !important;
      background: transparent !important;
    }
    chat-window:not(.center-input-layout):not(.full-width-immersive) infinite-scroller.chat-history {
      padding-bottom: 52px !important;
    }
    back-to-bottom-fab {
      background: transparent !important;
    }
    chat-window.full-width-immersive back-to-bottom-fab {
      display: none !important;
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
      style = document.createElement("style");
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
    if (
      typeof Element === "undefined" ||
      typeof Element.prototype.animate !== "function"
    ) {
      return;
    }
    if (Element.prototype.animate.__pgPatched) return;
    const origAnimate = Element.prototype.animate;
    const patchedAnimate = function (keyframes, options) {
      let nextOpts = options;
      if (typeof options === "number") {
        nextOpts = 0;
      } else if (options && typeof options === "object") {
        nextOpts = Object.assign({}, options, {
          duration: 0,
          delay: 0,
          endDelay: 0,
        });
      }
      return origAnimate.call(this, keyframes, nextOpts);
    };
    patchedAnimate.__pgPatched = true;
    Element.prototype.animate = patchedAnimate;
  }

  /**
   * Check whether a DOM element belongs to <thinking-dots-animation>.
   */
  function isThinkingDotsElement(el) {
    if (!el || typeof el !== "object") return false;
    try {
      if (el.tagName && el.tagName.toLowerCase() === "thinking-dots-animation") {
        return true;
      }
      if (el.classList && el.classList.contains("thinking-dots-animation")) {
        return true;
      }
      if (
        typeof el.closest === "function" &&
        el.closest("thinking-dots-animation")
      ) {
        return true;
      }
    } catch (_) {}
    return false;
  }

  /**
   * Create a zero-cost no-op Lottie AnimationItem stub that satisfies Angular's
   * lottie-animation directive lifecycle without fetching JSON, building SVG
   * nodes, or running requestAnimationFrame / advanceTime / renderFrame loops.
   */
  function createNoopLottieAnimation(params) {
    const noop = function () {};
    let destroyed = false;
    return {
      isLoaded: true,
      isPaused: true,
      autoplay: false,
      loop: false,
      playCount: 0,
      currentFrame: 0,
      totalFrames: 0,
      wrapper: (params && (params.container || params.wrapper)) || null,
      name: (params && params.name) || "",
      play: noop,
      pause: noop,
      stop: noop,
      togglePause: noop,
      setSpeed: noop,
      setDirection: noop,
      setSubframe: noop,
      goToAndStop: noop,
      goToAndPlay: noop,
      playSegments: noop,
      resize: noop,
      removeEventListener: noop,
      addEventListener: function (eventName, cb) {
        if (eventName === "DOMLoaded" && typeof cb === "function") {
          Promise.resolve().then(() => {
            if (!destroyed) cb();
          });
        }
      },
      destroy: function () {
        destroyed = true;
      },
    };
  }

  /**
   * Patch a Lottie instance (globalThis.lottie) so <thinking-dots-animation>
   * skips Lottie's JSON loader, SVG builder, and per-frame rAF update loop.
   */
  function patchLottieInstance(lottieObj) {
    if (!lottieObj || typeof lottieObj !== "object") return;

    if (
      typeof lottieObj.loadAnimation === "function" &&
      !lottieObj.loadAnimation.__pgPatched
    ) {
      const origLoadAnimation = lottieObj.loadAnimation;
      const patchedLoadAnimation = function (params) {
        const container = params && (params.container || params.wrapper);
        if (isThinkingDotsElement(container)) {
          stats.blockedThinkingLottieCount++;
          return createNoopLottieAnimation(params);
        }
        return origLoadAnimation.apply(this, arguments);
      };
      patchedLoadAnimation.__pgPatched = true;
      lottieObj.loadAnimation = patchedLoadAnimation;
    }

    if (
      typeof lottieObj.registerAnimation === "function" &&
      !lottieObj.registerAnimation.__pgPatched
    ) {
      const origRegisterAnimation = lottieObj.registerAnimation;
      const patchedRegisterAnimation = function (element) {
        if (isThinkingDotsElement(element)) {
          stats.blockedThinkingLottieCount++;
          return createNoopLottieAnimation({ container: element });
        }
        return origRegisterAnimation.apply(this, arguments);
      };
      patchedRegisterAnimation.__pgPatched = true;
      lottieObj.registerAnimation = patchedRegisterAnimation;
    }

    // Destroy any already-running thinking-dots-animation instances if loaded late.
    if (typeof lottieObj.getRegisteredAnimations === "function") {
      try {
        const active = lottieObj.getRegisteredAnimations().slice();
        for (const anim of active) {
          if (anim && isThinkingDotsElement(anim.wrapper)) {
            stats.blockedThinkingLottieCount++;
            if (typeof anim.destroy === "function") anim.destroy();
          }
        }
      } catch (_) {}
    }
  }

  /**
   * Intercept globalThis.lottie before and after Gemini's lazy Lottie bundle
   * loads so thinking-dots-animation never starts its SVG animation loop.
   */
  function installThinkingDotsGuard() {
    if (globalThis.lottie) {
      patchLottieInstance(globalThis.lottie);
      return;
    }

    let currentLottie = undefined;
    try {
      Object.defineProperty(globalThis, "lottie", {
        configurable: true,
        enumerable: true,
        get() {
          return currentLottie;
        },
        set(value) {
          currentLottie = value;
          patchLottieInstance(value);
        },
      });
    } catch (_) {}
  }

  /**
   * Short-circuit high-frequency Clearcut telemetry beacons/fetches to
   * play.google.com/log so background interaction logging does not wake the
   * network stack or generate ERR_BLOCKED_BY_CLIENT retry noise.
   */
  function installTelemetryGuard() {
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      const origBeacon = navigator.sendBeacon.bind(navigator);
      navigator.sendBeacon = function (url, data) {
        if (typeof url === "string" && url.includes(TELEMETRY_URL_PART)) {
          stats.blockedTelemetryCount++;
          return true;
        }
        return origBeacon(url, data);
      };
    }

    if (typeof window.fetch === "function") {
      const origFetch = window.fetch.bind(window);
      window.fetch = function (input, init) {
        const url =
          typeof input === "string" ? input : (input && input.url) || "";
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
      "resize",
      () => {
        const root = document.documentElement;
        if (!root) return;
        root.classList.add("pg-resizing");
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          root.classList.remove("pg-resizing");
        }, 150);
      },
      { passive: true },
    );

    const syncVisibility = () => {
      const root = document.documentElement;
      if (!root) return;
      root.classList.toggle("pg-tab-hidden", document.hidden);
    };
    document.addEventListener("visibilitychange", syncVisibility, {
      passive: true,
    });
    syncVisibility();
  }

  /**
   * Read-only diagnostic helper for ongoing performance auditing via DevTools.
   */
  window.__plainGeminiStats = function () {
    const runningAnims = document.getAnimations
      ? document
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === "running").length
      : 0;
    const convs = document.querySelectorAll(".conversation-container");
    let offscreenConvs = 0;
    for (const c of convs) {
      const r = c.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) offscreenConvs++;
    }
    return {
      version: "3.1.0",
      uptimeSec: Math.round((Date.now() - stats.startedAt) / 1000),
      totalNodes: document.querySelectorAll("*").length,
      conversationTurns: convs.length,
      offscreenVirtualizedTurns: offscreenConvs,
      runningAnimations: runningAnims,
      blockedTelemetryRequests: stats.blockedTelemetryCount,
      blockedThinkingLottieAnimations: stats.blockedThinkingLottieCount,
      usedJSHeapMB: performance.memory
        ? Math.round(performance.memory.usedJSHeapSize / 1048576)
        : null,
    };
  };

  injectStyle();
  installWebAnimationsGuard();
  installThinkingDotsGuard();
  installTelemetryGuard();
  installLifecycleGuards();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectStyle, { once: true });
  }
})();
