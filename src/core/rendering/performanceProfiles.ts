export type RenderProfileId = "desktop-high" | "desktop-balanced" | "mobile-performance";

export type RenderProfile = {
  id: RenderProfileId;
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: 512 | 1024 | 2048;
  postProcessing: boolean;
  environment: boolean;
  oceanSegments: 32 | 64 | 96;
  antialias: boolean;
  motionScale: 0 | 1;
};

export const RENDER_PROFILES: Record<RenderProfileId, RenderProfile> = {
  "desktop-high": {
    id: "desktop-high",
    dpr: [1, 1.5],
    shadows: true,
    shadowMapSize: 2048,
    postProcessing: true,
    environment: true,
    oceanSegments: 96,
    antialias: true,
    motionScale: 1,
  },
  "desktop-balanced": {
    id: "desktop-balanced",
    dpr: [0.9, 1.2],
    shadows: true,
    shadowMapSize: 1024,
    postProcessing: true,
    environment: true,
    oceanSegments: 64,
    antialias: true,
    motionScale: 1,
  },
  "mobile-performance": {
    id: "mobile-performance",
    dpr: [0.72, 0.92],
    shadows: false,
    shadowMapSize: 512,
    postProcessing: false,
    environment: false,
    oceanSegments: 32,
    antialias: false,
    motionScale: 1,
  },
};

export type RenderProfileSignals = {
  width: number;
  deviceMemory?: number;
  hardwareConcurrency?: number;
  prefersReducedMotion?: boolean;
};

export function selectRenderProfile({
  width,
  deviceMemory = 4,
  hardwareConcurrency = 4,
  prefersReducedMotion = false,
}: RenderProfileSignals): RenderProfile {
  let selected: RenderProfile;
  if (width <= 767) selected = RENDER_PROFILES["mobile-performance"];
  else if (deviceMemory <= 4 || hardwareConcurrency <= 4 || width < 1600) selected = RENDER_PROFILES["desktop-balanced"];
  else selected = RENDER_PROFILES["desktop-high"];

  // Motion preference is orthogonal to rendering capability: preserve the
  // selected quality budget and disable only time-based scene motion.
  return prefersReducedMotion ? { ...selected, motionScale: 0 } : selected;
}

export function getRenderProfile(): RenderProfile {
  if (typeof window === "undefined") return RENDER_PROFILES["desktop-balanced"];
  const navigatorWithHints = navigator as Navigator & { deviceMemory?: number };
  return selectRenderProfile({
    width: window.innerWidth,
    deviceMemory: navigatorWithHints.deviceMemory,
    hardwareConcurrency: navigator.hardwareConcurrency,
    prefersReducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  });
}
