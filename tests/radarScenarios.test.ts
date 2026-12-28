import { describe, expect, it } from "vitest";
import { RADAR_SCENARIOS } from "../src/ui/panels/RadarScope";

describe("AEROVYRA radar scenario fixtures", () => {
  it("provides separate air, maritime and uncrewed scenario profiles", () => {
    expect(Object.keys(RADAR_SCENARIOS).sort()).toEqual(["air", "maritime", "unmanned"]);
    expect(RADAR_SCENARIOS.air.title).toContain("AIR");
    expect(RADAR_SCENARIOS.maritime.title).toContain("MARITIME");
    expect(RADAR_SCENARIOS.unmanned.title).toContain("UNCREWED");
  });

  it("keeps every demonstrative contact within the normalized scope", () => {
    for (const scenario of Object.values(RADAR_SCENARIOS)) {
      expect(scenario.contacts.length).toBeGreaterThan(0);
      for (const contact of scenario.contacts) {
        expect(contact.x).toBeGreaterThanOrEqual(0);
        expect(contact.x).toBeLessThanOrEqual(1);
        expect(contact.y).toBeGreaterThanOrEqual(0);
        expect(contact.y).toBeLessThanOrEqual(1);
      }
    }
  });

  it("labels the radar pictures as synthetic training scenarios", () => {
    for (const scenario of Object.values(RADAR_SCENARIOS)) {
      expect(scenario.subtitle.toLowerCase()).toContain("synthetic");
      expect(scenario.range).toMatch(/^\d+ NM$/);
    }
  });
});
