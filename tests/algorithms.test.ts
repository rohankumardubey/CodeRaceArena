import { describe, expect, it } from "vitest";
import { algorithms } from "@/data/algorithms";

describe("algorithm input tiers", () => {
  it("adds an exact ten-times-maximum tier to every algorithm", () => {
    for (const algorithm of algorithms) {
      const sizes = algorithm.supportedInputSizes;
      expect(sizes).toHaveLength(5);
      expect(sizes.at(-1)).toBe(sizes.at(-2)! * 10);
      expect(algorithm.defaultInputSize).not.toBe(sizes.at(-1));
    }
  });
});
