export interface RuntimeStats {
  startedAt: number;
  blockedTelemetryCount: number;
}

export const stats: RuntimeStats = {
  startedAt: Date.now(),
  blockedTelemetryCount: 0,
};
