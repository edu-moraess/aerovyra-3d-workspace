import { describe, expect, it } from "vitest";
import { RENDER_PROFILES, selectRenderProfile } from "../src/core/rendering/performanceProfiles";

describe("render performance profiles", () => {
  it("selects mobile performance for narrow screens", () => {
    const profile = selectRenderProfile({ width: 390, deviceMemory: 8, hardwareConcurrency: 8 });
    expect(profile).toBe(RENDER_PROFILES["mobile-performance"]);
    expect(profile.postProcessing).toBe(false);
    expect(profile.shadows).toBe(false);
  });

  it("selects balanced rendering for constrained desktop hardware", () => {
    const profile = selectRenderProfile({ width: 1920, deviceMemory: 4, hardwareConcurrency: 4 });
    expect(profile).toBe(RENDER_PROFILES["desktop-balanced"]);
    expect(profile.postProcessing).toBe(true);
    expect(profile.shadowMapSize).toBe(1024);
  });

  it("keeps high quality for capable wide desktop displays", () => {
    const profile = selectRenderProfile({ width: 2560, deviceMemory: 16, hardwareConcurrency: 12 });
    expect(profile).toBe(RENDER_PROFILES["desktop-high"]);
    expect(profile.shadowMapSize).toBe(2048);
  });

  it("honors reduced motion without downgrading capable desktop graphics", () => {
    const profile = selectRenderProfile({ width: 2560, deviceMemory: 16, hardwareConcurrency: 12, prefersReducedMotion: true });
    expect(profile.id).toBe(RENDER_PROFILES["desktop-high"].id);
    expect(profile.motionScale).toBe(0);
    expect(profile.shadows).toBe(true);
    expect(profile.postProcessing).toBe(true);
  });

  it("keeps the mobile graphics budget while honoring reduced motion", () => {
    const profile = selectRenderProfile({ width: 390, deviceMemory: 8, hardwareConcurrency: 8, prefersReducedMotion: true });
    expect(profile.id).toBe(RENDER_PROFILES["mobile-performance"].id);
    expect(profile.motionScale).toBe(0);
    expect(profile.shadows).toBe(false);
  });
});
