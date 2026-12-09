import { STATS_VERSION } from "../config/constants";
import { stats } from "../state/stats";

export interface PlainGeminiStatsSnapshot {
  version: string;
  uptimeSec: number;
  totalNodes: number;
  conversationTurns: number;
  offscreenVirtualizedTurns: number;
  runningAnimations: number;
  blockedTelemetryRequests: number;
  blockedThinkingLottieAnimations: number;
  usedJSHeapMB: number | null;
}

interface PerformanceWithMemory extends Performance {
  memory?: {
    usedJSHeapSize: number;
  };
}

declare global {
  interface Window {
    __plainGeminiStats?: () => PlainGeminiStatsSnapshot;
  }
}

/**
 * Expose read-only diagnostic helper for ongoing performance auditing via DevTools.
 */
export function registerStatsReporter(): void {
  window.__plainGeminiStats = function (): PlainGeminiStatsSnapshot {
    const runningAnims = document.getAnimations
      ? document
          .getAnimations()
          .filter((a) => a.playState === "running").length
      : 0;

    const convs = document.querySelectorAll(".conversation-container");
    let offscreenConvs = 0;
    for (const c of convs) {
      const r = c.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) {
        offscreenConvs++;
      }
    }

    const perf = performance as PerformanceWithMemory;
    return {
      version: STATS_VERSION,
      uptimeSec: Math.round((Date.now() - stats.startedAt) / 1000),
      totalNodes: document.querySelectorAll("*").length,
      conversationTurns: convs.length,
      offscreenVirtualizedTurns: offscreenConvs,
      runningAnimations: runningAnims,
      blockedTelemetryRequests: stats.blockedTelemetryCount,
      blockedThinkingLottieAnimations: stats.blockedThinkingLottieCount,
      usedJSHeapMB: perf.memory
        ? Math.round(perf.memory.usedJSHeapSize / 1048576)
        : null,
    };
  };
}
