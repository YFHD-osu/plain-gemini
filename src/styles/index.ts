import { OLD_STYLE_ID, STYLE_ID } from "../config/constants";
import animationsCss from "./animations.css?inline";
import clutterCss from "./clutter.css?inline";
import layoutCss from "./layout.css?inline";
import lifecycleCss from "./lifecycle.css?inline";
import visualEffectsCss from "./visual-effects.css?inline";

/**
 * Combined stylesheet rules that eliminate infinite compositor/main-thread
 * loops, GPU blur/backdrop-filter layers, decorative clutter, and offscreen
 * DOM layout/paint work while preserving Angular CDK overlay lifecycles and
 * KaTeX dark-mode math inversion.
 */
const CSS_RULES = [
  animationsCss,
  clutterCss,
  visualEffectsCss,
  layoutCss,
  lifecycleCss,
].join("\n");

export function injectStyle(): void {
  const oldStyle = document.getElementById(OLD_STYLE_ID);
  if (oldStyle instanceof HTMLStyleElement) {
    oldStyle.disabled = true;
  }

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
