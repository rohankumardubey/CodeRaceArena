import { describe, expect, it } from "vitest";
import { algorithmById, algorithms } from "@/data/algorithms";

describe("algorithm input tiers", () => {
  it("defines five ordered tiers with a safe labeled extreme", () => {
    expect(algorithms).toHaveLength(28);
    for (const algorithm of algorithms) {
      const sizes = algorithm.supportedInputSizes;
      expect(sizes).toHaveLength(5);
      expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
      expect(new Set(sizes).size).toBe(5);
      expect(algorithm.defaultInputSize).not.toBe(sizes.at(-1));
      expect(algorithm.stressTierLabel).toBeTruthy();
    }
  });

  it("keeps complexity-sensitive extremes valid", () => {
    expect(algorithmById["n-queens"].supportedInputSizes).toEqual([10, 11, 12, 13, 14]);
    expect(algorithmById["n-queens"].stressTierLabel).toBe("EXTREME");
    expect(algorithmById.fft.supportedInputSizes.at(-1)).toBe(4_194_304);
    expect(algorithmById.fft.stressTierLabel).toBe("4× MAX");
  });

  it("adds ten compute, storage, and processing workloads", () => {
    const added = ["fft", "image-convolution", "sha256-batch", "lz77-compression", "btree-index", "bloom-filter", "pagerank", "sparse-matvec", "csv-etl", "timeseries-window"];
    expect(added.every((id) => id in algorithmById)).toBe(true);
  });
});
