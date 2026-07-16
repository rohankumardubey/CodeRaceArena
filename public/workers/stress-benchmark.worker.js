/* global self */

const sortingIds = new Set(["bubble-sort", "insertion-sort", "merge-sort", "quick-sort", "heap-sort"]);
const graphIds = new Set(["binary-search", "bfs", "dfs", "dijkstra", "concurrent-tasks"]);
const numericalIds = new Set(["matrix-multiply", "monte-carlo", "gcd-batch", "fibonacci"]);

function xorshift(seed) {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return state >>> 0;
  };
}

function heapSortKernel(inputSize, seed) {
  const size = Math.min(200_000, Math.max(12_000, Math.floor(Math.sqrt(inputSize) * 30)));
  const random = xorshift(seed);
  const values = new Int32Array(size);
  for (let i = 0; i < size; i += 1) values[i] = random() | 0;

  const sift = (start, end) => {
    let root = start;
    while (root * 2 + 1 <= end) {
      let child = root * 2 + 1;
      if (child + 1 <= end && values[child] < values[child + 1]) child += 1;
      if (values[root] >= values[child]) return;
      const swap = values[root]; values[root] = values[child]; values[child] = swap;
      root = child;
    }
  };

  for (let start = (size - 2) >> 1; start >= 0; start -= 1) sift(start, size - 1);
  for (let end = size - 1; end > 0; end -= 1) {
    const swap = values[end]; values[end] = values[0]; values[0] = swap;
    sift(0, end - 1);
  }
  return { operations: Math.round(size * Math.log2(size)), checksum: (values[0] ^ values[size - 1]) >>> 0, workload: "Heap sort + seeded integer generation" };
}

function sieveKernel(inputSize) {
  const limit = Math.min(10_000_000, Math.max(250_000, Math.floor(inputSize / 10)));
  const composite = new Uint8Array(limit + 1);
  let count = 0;
  let last = 2;
  for (let p = 2; p * p <= limit; p += 1) {
    if (!composite[p]) for (let multiple = p * p; multiple <= limit; multiple += p) composite[multiple] = 1;
  }
  for (let value = 2; value <= limit; value += 1) if (!composite[value]) { count += 1; last = value; }
  return { operations: limit, checksum: ((count * 31) ^ last) >>> 0, workload: "Prime sieve over a dense typed array" };
}

function matrixKernel(inputSize, seed) {
  const size = Math.min(160, Math.max(56, Math.floor(inputSize)));
  const random = xorshift(seed);
  const a = new Float64Array(size * size);
  const b = new Float64Array(size * size);
  const c = new Float64Array(size * size);
  for (let i = 0; i < a.length; i += 1) { a[i] = (random() & 1023) / 1024; b[i] = (random() & 1023) / 1024; }
  for (let i = 0; i < size; i += 1) {
    for (let k = 0; k < size; k += 1) {
      const value = a[i * size + k];
      for (let j = 0; j < size; j += 1) c[i * size + j] += value * b[k * size + j];
    }
  }
  return { operations: 2 * size ** 3, checksum: Math.floor((c[0] + c[c.length - 1]) * 1_000_000) >>> 0, workload: "Dense floating-point matrix multiplication" };
}

function hashKernel(inputSize, seed) {
  const count = Math.min(500_000, Math.max(25_000, Math.floor(inputSize / 20)));
  const random = xorshift(seed);
  const map = new Map();
  for (let i = 0; i < count; i += 1) map.set(`key-${random().toString(36)}-${i}`, random());
  let checksum = 0;
  for (const value of map.values()) checksum = (checksum ^ value) >>> 0;
  return { operations: count * 2, checksum, workload: "Hash-map allocation, insertion and lookup" };
}

function jsonKernel(inputSize, seed) {
  const count = Math.min(60_000, Math.max(2_000, Math.floor(inputSize / 100)));
  const random = xorshift(seed);
  const events = Array.from({ length: count }, (_, index) => ({ id: index, value: random() & 65_535, active: index % 3 === 0, label: `event-${random().toString(36)}` }));
  const parsed = JSON.parse(JSON.stringify(events));
  let checksum = 0;
  for (const event of parsed) checksum = (checksum + event.value + event.label.length) >>> 0;
  return { operations: count * 6, checksum, workload: "JSON serialization, parsing and aggregation" };
}

function graphKernel(inputSize, seed) {
  const count = Math.min(8_000_000, Math.max(300_000, Math.floor(inputSize)));
  const random = xorshift(seed);
  let checksum = seed >>> 0;
  for (let i = 0; i < count; i += 1) {
    const value = random();
    checksum = Math.imul(checksum ^ value, 0x45d9f3b) >>> 0;
    checksum ^= checksum >>> 16;
  }
  return { operations: count * 5, checksum: checksum >>> 0, workload: "Graph-style integer traversal and checksum mixing" };
}

function nQueensKernel(inputSize) {
  const size = Math.min(13, Math.max(8, Math.floor(inputSize)));
  let solutions = 0;
  const all = (1 << size) - 1;
  const solve = (columns, left, right) => {
    if (columns === all) { solutions += 1; return; }
    let available = all & ~(columns | left | right);
    while (available) {
      const bit = available & -available;
      available -= bit;
      solve(columns | bit, (left | bit) << 1, (right | bit) >> 1);
    }
  };
  solve(0, 0, 0);
  return { operations: Math.max(1, solutions * size * size), checksum: solutions >>> 0, workload: "N-Queens recursive bitmask search" };
}

function runKernel(algorithmId, inputSize, seed) {
  if (sortingIds.has(algorithmId)) return heapSortKernel(inputSize, seed);
  if (algorithmId === "prime-sieve") return sieveKernel(inputSize);
  if (algorithmId === "n-queens") return nQueensKernel(inputSize);
  if (algorithmId === "hash-map") return hashKernel(inputSize, seed);
  if (algorithmId === "json-parse") return jsonKernel(inputSize, seed);
  if (numericalIds.has(algorithmId)) return matrixKernel(Math.sqrt(inputSize), seed);
  if (graphIds.has(algorithmId)) return graphKernel(inputSize, seed);
  return graphKernel(inputSize, seed);
}

self.onmessage = (event) => {
  const { algorithmId, inputSize, durationMs, seed } = event.data;
  try {
    const started = performance.now();
    let operations = 0;
    let checksum = 0;
    let iterations = 0;
    let workload = "CPU stress workload";
    let lastProgress = started;

    while (performance.now() - started < durationMs) {
      const result = runKernel(algorithmId, inputSize, seed + iterations * 7_919);
      operations += result.operations;
      checksum = (checksum ^ result.checksum) >>> 0;
      workload = result.workload;
      iterations += 1;
      const now = performance.now();
      if (now - lastProgress >= 350) {
        self.postMessage({ type: "progress", elapsedMs: now - started });
        lastProgress = now;
      }
    }

    const measuredDurationMs = performance.now() - started;
    self.postMessage({
      type: "complete",
      measuredDurationMs,
      operations,
      operationsPerSecond: operations / (measuredDurationMs / 1_000),
      iterations,
      checksum,
      workload,
      implementation: "JavaScript Web Worker",
    });
  } catch (error) {
    self.postMessage({ type: "error", message: error instanceof Error ? error.message : "Stress workload failed" });
  }
};
