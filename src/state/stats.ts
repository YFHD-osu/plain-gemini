export interface RuntimeStats {
  startedAt: number;
  blockedTelemetryCount: number;
  blockedThinkingLottieCount: number;
}

export const stats: RuntimeStats = {
  startedAt: Date.now(),
  blockedTelemetryCount: 0,
  blockedThinkingLottieCount: 0,
};
