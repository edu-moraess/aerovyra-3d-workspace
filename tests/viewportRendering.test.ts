import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("viewport visibility regressions", () => {
  it("keeps mobile drawer backdrop from obscuring the whole workspace", () => {
    const css = source("src/styles.css");
    expect(css).toContain("background: rgba(2, 8, 13, 0.26);");
    expect(css).toContain("backdrop-filter: none;");
    expect(css).not.toContain("background: rgba(2, 8, 13, 0.62);");
  });

  it("uses restrained post-processing vignette and updates composer dimensions safely", () => {
    const post = source("src/core/PostProcessing.tsx");
    expect(post).toContain("vignette.uniforms.darkness.value = .3;");
    expect(post).toContain("if (size.width <= 0 || size.height <= 0) return;");
    expect(post.indexOf("composer.setPixelRatio(")).toBeLessThan(post.indexOf("composer.setSize("));
  });

  it("keeps the X-ray model readable instead of nearly transparent", () => {
    const scene = source("src/core/Scene.tsx");
    expect(scene).toContain("mat.opacity = .52;");
    expect(scene).not.toContain("mat.opacity = .27;");
  });
});
