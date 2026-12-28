import { describe, expect, it, vi } from "vitest";
import { supportsWebGL } from "../src/core/webgl";

describe("supportsWebGL", () => {
  it("returns true when WebGL2 is available and releases the probe context", () => {
    const loseContext = vi.fn();
    const getExtension = vi.fn(() => ({ loseContext }));
    const getContext = vi.fn((kind: string) =>
      kind === "webgl2" ? ({ getExtension } as unknown as WebGL2RenderingContext) : null,
    );
    const canvas = { getContext } as unknown as HTMLCanvasElement;

    expect(supportsWebGL(() => canvas)).toBe(true);
    expect(getContext).toHaveBeenCalledWith("webgl2");
    expect(loseContext).toHaveBeenCalledOnce();
  });

  it("returns false when no supported context can be created", () => {
    const canvas = {
      getContext: vi.fn(() => null),
    } as unknown as HTMLCanvasElement;

    expect(supportsWebGL(() => canvas)).toBe(false);
  });

  it("returns false when context creation throws", () => {
    const canvas = {
      getContext: vi.fn(() => {
        throw new Error("blocked");
      }),
    } as unknown as HTMLCanvasElement;

    expect(supportsWebGL(() => canvas)).toBe(false);
  });
});
