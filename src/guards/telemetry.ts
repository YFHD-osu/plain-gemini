import { TELEMETRY_URL_PART } from "../config/constants";
import { stats } from "../state/stats";

/**
 * Short-circuit high-frequency Clearcut telemetry beacons/fetches to
 * play.google.com/log so background interaction logging does not wake the
 * network stack or generate ERR_BLOCKED_BY_CLIENT retry noise.
 */
export function installTelemetryGuard(): void {
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.sendBeacon === "function"
  ) {
    const origBeacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = function (
      url: string | URL,
      data?: BodyInit | null,
    ): boolean {
      const targetUrl = typeof url === "string" ? url : url.toString();
      if (targetUrl.includes(TELEMETRY_URL_PART)) {
        stats.blockedTelemetryCount++;
        return true;
      }
      return origBeacon(url, data);
    };
  }

  if (typeof window.fetch === "function") {
    const origFetch = window.fetch.bind(window);
    window.fetch = function (
      input: RequestInfo | URL,
      init?: RequestInit,
    ): Promise<Response> {
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url || "";
      if (url.includes(TELEMETRY_URL_PART)) {
        stats.blockedTelemetryCount++;
        return Promise.resolve(new Response(null, { status: 204 }));
      }
      return origFetch(input, init);
    };
  }
}
