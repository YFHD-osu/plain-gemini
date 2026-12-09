<div align="center">

# ⚡ Plain Gemini

![Version](https://img.shields.io/badge/Version-1.0.0-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![Userscript](https://img.shields.io/badge/Userscript-Tampermonkey%20%7C%20Violentmonkey-00485B?style=for-the-badge&logo=tampermonkey&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla%20ES6%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-Apache--2.0-blue?style=for-the-badge)

**Eliminate idle GPU/CPU drain, heavy frosted-glass blurs, sidebar reflows, and telemetry noise on `gemini.google.com` — keeping every feature intact.**

[Quick Start](#-quick-start) · [Features](#-features) · [Diagnostics](#-diagnostics) · [Tech Stack](#-tech-stack) · [Roadmap](#-roadmap)

<!-- Preview image / GIF placeholder: add a screenshot or DevTools comparison here once captured -->

</div>

---

## 💡 Concept

> Plain Gemini strips away decorative animations, expensive blur layers, and background telemetry on `gemini.google.com` at `document-start` so laptops stay cool, quiet, and responsive.

Even when Gemini is completely idle, the web app runs infinite CSS keyframes (`.nl-blob`, `.gradient-strip`, `.lm-glow`, hidden spinners), full-viewport `backdrop-filter` blur layers, 300ms Web Animations API sidebar transitions that trigger multi-frame reflows, and frequent `play.google.com/log` telemetry beacons. **Plain Gemini** replaces those bottlenecks with a lightweight stylesheet, a zero-duration WAAPI guard, offscreen DOM virtualization, and local telemetry short-circuiting — without breaking menus, Canvas mode, or math rendering.

---

## ✨ Features

| Feature | Description |
| :--- | :--- |
| **Zero-Idle CSS & WAAPI Guard** | Disables infinite keyframes and transitions globally, and clamps `Element.prototype.animate` durations/delays to `0ms` so Angular sidebar toggles finish in a single frame. |
| **CDK Overlay Compatibility** | Preserves `0.001ms` animation/transition timing inside `.cdk-overlay-container` so model pickers, menus, and dialogs fire lifecycle events and close cleanly. |
| **Blur & Clutter Removal** | Removes `.lm-glow`, `.nl-blob`, `.gradient-strip`, `.mat-ripple`, progress bars, `backdrop-filter`, and heavy shadows while keeping KaTeX dark-mode inversion intact. |
| **Static Loading Indicator** | Replaces spinning SVG progress spinners with a lightweight static `⋯` glyph that never wakes the compositor. |
| **Offscreen DOM Virtualization** | Applies `content-visibility: auto`, `contain-intrinsic-size: auto`, and `contain: layout style` to offscreen chat turns (excluding `.mcp-pseudo-fullscreen-active-turn`) and sidenav items. |
| **Raised Input & Clean Layout** | Lifts the `input-container` in active chats (`padding-bottom: 48px`) with a solid surface backdrop and stabilizes sidenav header buttons. |
| **Telemetry Short-Circuit** | Intercepts `navigator.sendBeacon` and `window.fetch` calls targeting `play.google.com/log` locally and returns `204` without hitting the network. |
| **Resize & Background Guards** | Pauses residual animations during window resizing (`150ms` debounce via `pg-resizing`) and whenever the tab is hidden (`pg-tab-hidden`). |

> [!NOTE]
> Plain Gemini injects styles via `textContent` rather than `innerHTML`, making it compatible with Gemini's Content Security Policy (CSP) and Trusted Types. It also automatically disables the legacy `gemini-extreme-smooth-v2-7` style element if present.

---

## 🚀 Quick Start

### 1. Install a Userscript Manager

Install **Tampermonkey** or **Violentmonkey** for your browser:

- **Chrome / Edge / Brave / Arc**: [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/)
- **Firefox**: [Tampermonkey](https://addons.mozilla.org/firefox/addon/tampermonkey/) or [Violentmonkey](https://addons.mozilla.org/firefox/addon/violentmonkey/)

> [!IMPORTANT]
> On modern Chromium-based browsers (`chrome://extensions/` or `edge://extensions/`), you must enable **Developer mode** (top-right toggle) or enable **Allow User Scripts** in your userscript extension's **Details** page, otherwise scripts cannot inject into `gemini.google.com`.

### 2. Install `plain-gemini.user.js` (Tampermonkey / Violentmonkey)

Click the button or direct link below to open the one-click install prompt in Tampermonkey / Violentmonkey (automatically receives future updates from GitHub Releases):

[![Install with Tampermonkey](https://img.shields.io/badge/Install%20with-Tampermonkey-00485B?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://github.com/YFHD-osu/plain-gemini/releases/latest/download/plain-gemini.user.js)

👉 **[One-Click Install Plain Gemini (`plain-gemini.user.js`)](https://github.com/YFHD-osu/plain-gemini/releases/latest/download/plain-gemini.user.js)** · [All Releases](https://github.com/YFHD-osu/plain-gemini/releases)

<details>
<summary>Alternative: Manual copy-and-paste installation</summary>

1. Download `plain-gemini.user.js` from the [latest GitHub Release](https://github.com/YFHD-osu/plain-gemini/releases/latest) (or run `pnpm build` locally to generate `dist/plain-gemini.user.js`) and copy the entire file.
2. Click the Tampermonkey / Violentmonkey toolbar icon and choose **Create a new script...**
3. Replace the default template with the copied code and save (`Ctrl+S` / `Cmd+S`).
4. Reload `https://gemini.google.com/`.
5. If you previously installed an older script (such as `gemini-power-saver.user.js` or `gemini-extreme-smooth-v2-7`), disable or remove it to avoid duplicate guards.

</details>

### 3. Local Development & Release (`vite-plugin-monkey`)

```bash
pnpm install
pnpm dev      # Start Vite dev server with hot-reload userscript stub
pnpm build    # Type-check and build dist/plain-gemini.user.js
```

To publish a new version via GitHub Actions:

```bash
pnpm version patch --no-git-tag-version   # Bump package.json version (patch / minor / major)
git commit -am "release: v1.0.1"
git tag v1.0.1
git push && git push --tags
```

---

## 🔍 Diagnostics

Open DevTools Console (`F12`) on `https://gemini.google.com/` and run the built-in read-only audit helper:

```js
window.__plainGeminiStats()
```

<details>
<summary>Sample output and field reference</summary>

```json
{
  "version": "3.1.0",
  "uptimeSec": 12,
  "totalNodes": 2414,
  "conversationTurns": 4,
  "offscreenVirtualizedTurns": 2,
  "runningAnimations": 0,
  "blockedTelemetryRequests": 5,
  "usedJSHeapMB": 114
}
```

- **`runningAnimations`**: Should stay `0` when idle, confirming no background keyframes are spinning.
- **`offscreenVirtualizedTurns`**: Number of conversation turns outside the viewport currently virtualized via `content-visibility: auto`.
- **`blockedTelemetryRequests`**: Count of `play.google.com/log` beacon/fetch requests intercepted locally since page load.

</details>

---

## 🏗️ Tech Stack

| Layer | Technology / API | Purpose |
| :--- | :--- | :--- |
| **Build** | Vite + `vite-plugin-monkey` + TypeScript | Modular development and single-file userscript bundling |
| **Runtime** | Vanilla JS bundle (`document-start`, `@grant none`) | Zero-dependency userscript execution before first paint |
| **Styling** | Modular CSS (`?inline`, `content-visibility`, `contain`) | Removes blurs/keyframes and virtualizes offscreen DOM |
| **Animation Guard** | Web Animations API (`Element.prototype.animate`) | Collapses `@angular/animations` durations to `0ms` |
| **Network Guard** | `navigator.sendBeacon` & `window.fetch` wrappers | Drops `play.google.com/log` telemetry requests locally |
| **Lifecycle Guard** | `resize` & `visibilitychange` passive listeners | Pauses residual animations while resizing or hidden |

<details>
<summary>Repository file tree</summary>

```text
plain-gemini/
├── src/
│   ├── main.ts                        # Userscript entry point
│   ├── config/
│   │   └── constants.ts               # Shared IDs, URL matchers, and constants
│   ├── state/
│   │   └── stats.ts                   # Runtime metrics store
│   ├── styles/
│   │   ├── index.ts                   # CSP-safe stylesheet injector (textContent)
│   │   ├── animations.css             # Global animation/transition disable & CDK exception
│   │   ├── clutter.css                # Decorative layer removal & static spinner glyph
│   │   ├── visual-effects.css         # Blur, glass, gradient, and shadow removal
│   │   ├── layout.css                 # DOM virtualization, raised input, sidenav layout
│   │   └── lifecycle.css              # Resize & hidden-tab animation pause rules
│   ├── guards/
│   │   ├── index.ts                   # Barrel exports for runtime guards
│   │   ├── web-animations.ts          # Element.prototype.animate 0ms clamping
│   │   ├── telemetry.ts               # sendBeacon & fetch telemetry short-circuit
│   │   └── lifecycle.ts               # resize & visibilitychange listeners
│   └── diagnostics/
│       └── stats-reporter.ts          # window.__plainGeminiStats() helper
├── .github/
│   └── workflows/
│       └── release.yml                # Automated build & GitHub Release workflow
├── vite.config.ts                     # Vite & vite-plugin-monkey configuration
├── tsconfig.json                      # TypeScript configuration
├── package.json                       # Scripts & devDependencies
├── README.md                          # Project documentation
├── LICENSE                            # Apache License 2.0
├── llms.txt                           # Compact LLM discovery card
└── llms-full.txt                      # Detailed technical reference for LLMs
```

</details>

---

## 🗺️ Roadmap

- [x] Eliminate idle CSS keyframes, blur filters, and decorative gradient/ripple layers
- [x] Clamp Web Animations API (`Element.prototype.animate`) durations for instant sidebar toggling
- [x] Preserve Angular CDK overlay lifecycles (`0.001ms` exception) and KaTeX math rendering
- [x] Add `content-visibility: auto` DOM virtualization for long chat threads and sidenav items
- [x] Intercept `play.google.com/log` telemetry via `sendBeacon` and `fetch`
- [x] Expose read-only `window.__plainGeminiStats()` DevTools diagnostic helper
- [ ] Track selector updates across upcoming Gemini UI releases
- [ ] Add optional lightweight configuration flags for users who prefer keeping specific UI elements (e.g., disclaimer or input position)

---

## 🤝 Contributing

Contributions and selector fixes for Gemini UI updates are welcome:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/selector-fix`)
3. Commit your changes (`git commit -m "fix: update selector for ..."`)
4. Push to the branch (`git push origin feature/selector-fix`) and open a Pull Request

---

## 📄 License

Distributed under the [Apache License 2.0](./LICENSE). See `LICENSE` for details.

Maintained by [YFHD-osu](https://github.com/YFHD-osu).
