interface PatchableAnimate {
  (
    keyframes: Keyframe[] | PropertyIndexedKeyframes | null,
    options?: number | KeyframeAnimationOptions,
  ): Animation;
  __pgPatched?: boolean;
}

/**
 * Clamp Web Animations API (Element.prototype.animate) durations to 0ms so
 * Angular @angular/animations (e.g. bard-sidenav 300ms width animation)
 * complete in a single frame instead of causing 15+ consecutive reflows.
 */
export function installWebAnimationsGuard(): void {
  if (
    typeof Element === "undefined" ||
    typeof Element.prototype.animate !== "function"
  ) {
    return;
  }

  const currentAnimate = Element.prototype.animate as PatchableAnimate;
  if (currentAnimate.__pgPatched) {
    return;
  }

  const origAnimate = Element.prototype.animate;
  const patchedAnimate: PatchableAnimate = function (
    this: Element,
    keyframes,
    options,
  ) {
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
