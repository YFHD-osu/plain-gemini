import { registerStatsReporter } from "./diagnostics/stats-reporter";
import {
  installLifecycleGuards,
  installTelemetryGuard,
  installThinkingDotsGuard,
  installWebAnimationsGuard,
} from "./guards";
import { injectStyle } from "./styles";

function bootstrap(): void {
  registerStatsReporter();
  injectStyle();
  installWebAnimationsGuard();
  installThinkingDotsGuard();
  installTelemetryGuard();
  installLifecycleGuards();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectStyle, { once: true });
  }
}

bootstrap();
