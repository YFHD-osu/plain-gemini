import { stats } from "../state/stats";

interface LottieAnimationParams {
  container?: Element | null;
  wrapper?: Element | null;
  name?: string;
}

interface LottieAnimationItem {
  isLoaded: boolean;
  isPaused: boolean;
  autoplay: boolean;
  loop: boolean;
  playCount: number;
  currentFrame: number;
  totalFrames: number;
  wrapper: Element | null;
  name: string;
  play: () => void;
  pause: () => void;
  stop: () => void;
  togglePause: () => void;
  setSpeed: (speed?: number) => void;
  setDirection: (direction?: number) => void;
  setSubframe: (flag?: boolean) => void;
  goToAndStop: (value?: number | string, isFrame?: boolean) => void;
  goToAndPlay: (value?: number | string, isFrame?: boolean) => void;
  playSegments: (segments?: unknown, forceFlag?: boolean) => void;
  resize: () => void;
  removeEventListener: (eventName: string, cb?: () => void) => void;
  addEventListener: (eventName: string, cb?: () => void) => void;
  destroy: () => void;
}

interface PatchableLottieFn<T extends (...args: never[]) => unknown> {
  (...args: Parameters<T>): ReturnType<T>;
  __pgPatched?: boolean;
}

interface LottieInstance {
  loadAnimation?: PatchableLottieFn<
    (params?: LottieAnimationParams) => LottieAnimationItem
  >;
  registerAnimation?: PatchableLottieFn<
    (element?: Element | null, animationData?: unknown) => LottieAnimationItem
  >;
  getRegisteredAnimations?: () => Array<{
    wrapper?: Element | null;
    destroy?: () => void;
  }>;
}

interface GlobalWithLottie {
  lottie?: LottieInstance;
}

/**
 * Check whether a DOM element belongs to <thinking-dots-animation>.
 */
function isThinkingDotsElement(el: unknown): el is Element {
  if (!el || typeof el !== "object") {
    return false;
  }
  const candidate = el as Partial<Element>;
  try {
    if (
      typeof candidate.tagName === "string" &&
      candidate.tagName.toLowerCase() === "thinking-dots-animation"
    ) {
      return true;
    }
    if (candidate.classList?.contains("thinking-dots-animation")) {
      return true;
    }
    if (
      typeof candidate.closest === "function" &&
      candidate.closest("thinking-dots-animation")
    ) {
      return true;
    }
  } catch {
    // Ignore cross-realm or detached DOM access errors.
  }
  return false;
}

/**
 * Create a zero-cost no-op Lottie AnimationItem stub that satisfies Angular's
 * lottie-animation directive lifecycle without fetching JSON, building SVG
 * nodes, or running requestAnimationFrame / advanceTime / renderFrame loops.
 */
function createNoopLottieAnimation(
  params?: LottieAnimationParams,
): LottieAnimationItem {
  const noop = (): void => {};
  let destroyed = false;

  return {
    isLoaded: true,
    isPaused: true,
    autoplay: false,
    loop: false,
    playCount: 0,
    currentFrame: 0,
    totalFrames: 0,
    wrapper: params?.container ?? params?.wrapper ?? null,
    name: params?.name ?? "",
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
    addEventListener(eventName: string, cb?: () => void): void {
      if (eventName === "DOMLoaded" && typeof cb === "function") {
        Promise.resolve().then(() => {
          if (!destroyed) {
            cb();
          }
        });
      }
    },
    destroy(): void {
      destroyed = true;
    },
  };
}

/**
 * Patch a Lottie instance (globalThis.lottie) so <thinking-dots-animation>
 * skips Lottie's JSON loader, SVG builder, and per-frame rAF update loop.
 */
function patchLottieInstance(lottieObj: LottieInstance | undefined): void {
  if (!lottieObj || typeof lottieObj !== "object") {
    return;
  }

  if (
    typeof lottieObj.loadAnimation === "function" &&
    !lottieObj.loadAnimation.__pgPatched
  ) {
    const origLoadAnimation = lottieObj.loadAnimation;
    const patchedLoadAnimation: NonNullable<LottieInstance["loadAnimation"]> =
      function (this: LottieInstance, params?: LottieAnimationParams) {
        const container = params?.container ?? params?.wrapper;
        if (isThinkingDotsElement(container)) {
          stats.blockedThinkingLottieCount++;
          return createNoopLottieAnimation(params);
        }
        return origLoadAnimation.call(this, params);
      };
    patchedLoadAnimation.__pgPatched = true;
    lottieObj.loadAnimation = patchedLoadAnimation;
  }

  if (
    typeof lottieObj.registerAnimation === "function" &&
    !lottieObj.registerAnimation.__pgPatched
  ) {
    const origRegisterAnimation = lottieObj.registerAnimation;
    const patchedRegisterAnimation: NonNullable<
      LottieInstance["registerAnimation"]
    > = function (
      this: LottieInstance,
      element?: Element | null,
      animationData?: unknown,
    ) {
      if (isThinkingDotsElement(element)) {
        stats.blockedThinkingLottieCount++;
        return createNoopLottieAnimation({ container: element });
      }
      return origRegisterAnimation.call(this, element, animationData);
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
          anim.destroy?.();
        }
      }
    } catch {
      // Ignore errors from partially initialized Lottie instances.
    }
  }
}

/**
 * Intercept globalThis.lottie before and after Gemini's lazy Lottie bundle
 * loads so thinking-dots-animation never starts its SVG animation loop.
 */
export function installThinkingDotsGuard(): void {
  const g = globalThis as unknown as GlobalWithLottie;
  if (g.lottie) {
    patchLottieInstance(g.lottie);
    return;
  }

  let currentLottie: LottieInstance | undefined;
  try {
    Object.defineProperty(globalThis, "lottie", {
      configurable: true,
      enumerable: true,
      get(): LottieInstance | undefined {
        return currentLottie;
      },
      set(value: LottieInstance | undefined): void {
        currentLottie = value;
        patchLottieInstance(value);
      },
    });
  } catch {
    // Fallback if globalThis.lottie is non-configurable.
  }
}
