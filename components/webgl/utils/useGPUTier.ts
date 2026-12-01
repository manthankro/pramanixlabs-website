export type Tier = "none" | "low" | "mid" | "high";

interface NavigatorWithDeviceMemory extends Navigator {
  deviceMemory?: number;
}

/** Detect a conservative rendering tier without keeping a probe context alive. */
export function detectTier(): Tier {
  if (typeof window === "undefined") return "none";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "none";

  try {
    const probe = document.createElement("canvas");
    const context = probe.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!context) return "none";

    // Release the temporary probe context before the shared Three.js renderer starts.
    context.getExtension("WEBGL_lose_context")?.loseContext();

    const cores = navigator.hardwareConcurrency ?? 4;
    const memory = (navigator as NavigatorWithDeviceMemory).deviceMemory ?? 4;
    const touch = window.matchMedia("(pointer: coarse)").matches;

    if (cores <= 4 || memory <= 4) return "low";
    return touch ? "mid" : "high";
  } catch {
    // GPU APIs can be unavailable in restricted, headless, or privacy-hardened browsers.
    return "none";
  }
}

export function lowerTier(tier: Tier): Tier {
  if (tier === "high") return "mid";
  if (tier === "mid") return "low";
  return tier;
}

export function raiseTier(tier: Tier): Tier {
  if (tier === "low") return "mid";
  if (tier === "mid") return "high";
  return tier;
}
