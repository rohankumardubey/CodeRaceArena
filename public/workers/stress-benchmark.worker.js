/* global self */

const sortingIds = new Set(["bubble-sort", "insertion-sort", "merge-sort", "quick-sort", "heap-sort"]);
const graphIds = new Set(["binary-search", "bfs", "dfs", "dijkstra", "concurrent-tasks"]);
const numericalIds = new Set(["matrix-multiply", "monte-carlo", "gcd-batch", "fibonacci"]);
const sha256Constants = new Uint32Array([
  0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
  0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
  0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
  0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
  0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
  0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2,
]);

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

function fftKernel(inputSize, seed) {
  const capped = Math.min(32_768, Math.max(2_048, Math.floor(inputSize)));
  const size = 2 ** Math.floor(Math.log2(capped));
  const random = xorshift(seed);
  const real = new Float64Array(size);
  const imaginary = new Float64Array(size);
  for (let i = 0; i < size; i += 1) real[i] = ((random() & 65_535) - 32_768) / 32_768;

  for (let i = 1, j = 0; i < size; i += 1) {
    let bit = size >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const realSwap = real[i]; real[i] = real[j]; real[j] = realSwap;
      const imaginarySwap = imaginary[i]; imaginary[i] = imaginary[j]; imaginary[j] = imaginarySwap;
    }
  }
  for (let width = 2; width <= size; width <<= 1) {
    const angle = -2 * Math.PI / width;
    for (let start = 0; start < size; start += width) {
      for (let offset = 0; offset < width / 2; offset += 1) {
        const cosine = Math.cos(angle * offset);
        const sine = Math.sin(angle * offset);
        const even = start + offset;
        const odd = even + width / 2;
        const oddReal = real[odd] * cosine - imaginary[odd] * sine;
        const oddImaginary = real[odd] * sine + imaginary[odd] * cosine;
        real[odd] = real[even] - oddReal;
        imaginary[odd] = imaginary[even] - oddImaginary;
        real[even] += oddReal;
        imaginary[even] += oddImaginary;
      }
    }
  }
  const checksum = Math.floor((Math.abs(real[0]) + Math.abs(real[size >> 1]) + Math.abs(imaginary[size - 1])) * 1_000) >>> 0;
  return { operations: Math.round(size * Math.log2(size) * 10), checksum, workload: "Radix-2 complex Fast Fourier Transform" };
}

function convolutionKernel(inputSize, seed) {
  const side = Math.min(384, Math.max(96, Math.floor(Math.sqrt(inputSize) / 8)));
  const random = xorshift(seed);
  const source = new Float32Array(side * side);
  const output = new Float32Array(side * side);
  const filter = new Float32Array([1,2,3,2,1,2,4,6,4,2,3,6,9,6,3,2,4,6,4,2,1,2,3,2,1]);
  for (let i = 0; i < source.length; i += 1) source[i] = random() & 255;
  let checksum = 0;
  for (let y = 2; y < side - 2; y += 1) {
    for (let x = 2; x < side - 2; x += 1) {
      let sum = 0;
      for (let fy = -2; fy <= 2; fy += 1) {
        for (let fx = -2; fx <= 2; fx += 1) sum += source[(y + fy) * side + x + fx] * filter[(fy + 2) * 5 + fx + 2];
      }
      output[y * side + x] = sum / 81;
      checksum = (checksum + Math.floor(output[y * side + x])) >>> 0;
    }
  }
  return { operations: (side - 4) ** 2 * 50, checksum, workload: "5×5 floating-point image convolution" };
}

function sha256Kernel(inputSize, seed) {
  const blocks = Math.min(8_192, Math.max(512, Math.floor(inputSize / 65_536)));
  const random = xorshift(seed);
  const schedule = new Uint32Array(64);
  const state = new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
  const rotate = (value, bits) => (value >>> bits) | (value << (32 - bits));
  for (let block = 0; block < blocks; block += 1) {
    for (let i = 0; i < 16; i += 1) schedule[i] = random();
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotate(schedule[i - 15], 7) ^ rotate(schedule[i - 15], 18) ^ (schedule[i - 15] >>> 3);
      const s1 = rotate(schedule[i - 2], 17) ^ rotate(schedule[i - 2], 19) ^ (schedule[i - 2] >>> 10);
      schedule[i] = (schedule[i - 16] + s0 + schedule[i - 7] + s1) >>> 0;
    }
    let [a,b,c,d,e,f,g,h] = state;
    for (let i = 0; i < 64; i += 1) {
      const sum1 = rotate(e, 6) ^ rotate(e, 11) ^ rotate(e, 25);
      const choice = (e & f) ^ (~e & g);
      const temp1 = (h + sum1 + choice + sha256Constants[i] + schedule[i]) >>> 0;
      const sum0 = rotate(a, 2) ^ rotate(a, 13) ^ rotate(a, 22);
      const majority = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (sum0 + majority) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0; d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    state[0] = (state[0] + a) >>> 0; state[1] = (state[1] + b) >>> 0;
    state[2] = (state[2] + c) >>> 0; state[3] = (state[3] + d) >>> 0;
    state[4] = (state[4] + e) >>> 0; state[5] = (state[5] + f) >>> 0;
    state[6] = (state[6] + g) >>> 0; state[7] = (state[7] + h) >>> 0;
  }
  return { operations: blocks * 64, checksum: state.reduce((sum, value) => (sum ^ value) >>> 0, 0), workload: "SHA-256 block schedule and 64-round compression" };
}

function lz77Kernel(inputSize, seed) {
  const length = Math.min(240_000, Math.max(40_000, Math.floor(inputSize / 500)));
  const random = xorshift(seed);
  const bytes = new Uint8Array(length);
  for (let i = 0; i < length; i += 1) bytes[i] = i % 17 < 12 && i > 2_048 ? bytes[i - 2_048] : random() & 255;
  const lastSeen = new Int32Array(65_536); lastSeen.fill(-1);
  let literals = 0; let matches = 0; let checksum = 0;
  for (let cursor = 0; cursor < length - 2;) {
    const hash = ((bytes[cursor] << 8) ^ (bytes[cursor + 1] << 4) ^ bytes[cursor + 2]) & 65_535;
    const previous = lastSeen[hash]; lastSeen[hash] = cursor;
    let matchLength = 0;
    if (previous >= 0 && cursor - previous <= 32_768) {
      while (matchLength < 258 && cursor + matchLength < length && bytes[previous + matchLength] === bytes[cursor + matchLength]) matchLength += 1;
    }
    if (matchLength >= 3) { matches += 1; checksum = (checksum + (cursor - previous) + matchLength) >>> 0; cursor += matchLength; }
    else { literals += 1; checksum = (checksum + bytes[cursor]) >>> 0; cursor += 1; }
  }
  return { operations: length * 4, checksum: (checksum ^ literals ^ matches) >>> 0, workload: "LZ77 sliding-window match finding and tokenization" };
}

function btreeKernel(inputSize, seed) {
  const count = Math.min(180_000, Math.max(25_000, Math.floor(inputSize / 250)));
  const random = xorshift(seed);
  const keys = new Uint32Array(count);
  for (let i = 0; i < count; i += 1) keys[i] = random();
  keys.sort();
  let checksum = 0;
  const probes = Math.min(80_000, count);
  for (let probe = 0; probe < probes; probe += 1) {
    const target = probe % 2 ? keys[random() % count] : random();
    let low = 0; let high = count - 1;
    while (low <= high) {
      const middle = (low + high) >>> 1;
      if (keys[middle] < target) low = middle + 1;
      else if (keys[middle] > target) high = middle - 1;
      else { checksum = (checksum + middle + keys[middle]) >>> 0; break; }
    }
  }
  return { operations: Math.round(count * Math.log2(count) + probes * Math.log2(count)), checksum, workload: "Page-oriented ordered index build and binary probes" };
}

function bloomKernel(inputSize, seed) {
  const count = Math.min(600_000, Math.max(50_000, Math.floor(inputSize / 500)));
  const random = xorshift(seed);
  const bitCount = 1 << 23;
  const bits = new Uint8Array(bitCount >>> 3);
  const keys = new Uint32Array(count);
  const setBit = (index) => { bits[index >>> 3] |= 1 << (index & 7); };
  const getBit = (index) => (bits[index >>> 3] & (1 << (index & 7))) !== 0;
  for (let i = 0; i < count; i += 1) {
    const key = random(); keys[i] = key;
    setBit(Math.imul(key, 0x9e3779b1) >>> 9);
    setBit(Math.imul(key ^ (key >>> 16), 0x85ebca6b) >>> 9);
    setBit(Math.imul(key ^ (key >>> 13), 0xc2b2ae35) >>> 9);
  }
  let positives = 0;
  for (let i = 0; i < count; i += 1) {
    const key = i % 2 ? keys[i] : random();
    positives += Number(getBit(Math.imul(key, 0x9e3779b1) >>> 9) && getBit(Math.imul(key ^ (key >>> 16), 0x85ebca6b) >>> 9) && getBit(Math.imul(key ^ (key >>> 13), 0xc2b2ae35) >>> 9));
  }
  return { operations: count * 6, checksum: positives >>> 0, workload: "Bloom-filter bitset insertion and membership probes" };
}

function pageRankKernel(inputSize, seed) {
  const nodes = Math.min(20_000, Math.max(2_000, Math.floor(inputSize / 25)));
  const degree = 4;
  const random = xorshift(seed);
  const edges = new Uint32Array(nodes * degree);
  let ranks = new Float64Array(nodes); ranks.fill(1 / nodes);
  let next = new Float64Array(nodes);
  for (let i = 0; i < edges.length; i += 1) edges[i] = random() % nodes;
  for (let iteration = 0; iteration < 12; iteration += 1) {
    next.fill(.15 / nodes);
    for (let node = 0; node < nodes; node += 1) {
      const contribution = .85 * ranks[node] / degree;
      for (let edge = 0; edge < degree; edge += 1) next[edges[node * degree + edge]] += contribution;
    }
    const swap = ranks; ranks = next; next = swap;
  }
  let checksum = 0; for (let i = 0; i < nodes; i += 1) checksum = (checksum + Math.floor(ranks[i] * 1e12)) >>> 0;
  return { operations: nodes * degree * 12, checksum, workload: "Sparse PageRank propagation over 12 iterations" };
}

function sparseMatVecKernel(inputSize, seed) {
  const rows = Math.min(80_000, Math.max(10_000, Math.floor(inputSize / 125)));
  const width = 8;
  const random = xorshift(seed);
  const columns = new Uint32Array(rows * width);
  const values = new Float64Array(rows * width);
  let vector = new Float64Array(rows); vector.fill(1);
  let output = new Float64Array(rows);
  for (let i = 0; i < columns.length; i += 1) { columns[i] = random() % rows; values[i] = (random() & 1023) / 1024; }
  for (let pass = 0; pass < 6; pass += 1) {
    for (let row = 0; row < rows; row += 1) {
      let sum = 0; for (let slot = 0; slot < width; slot += 1) sum += values[row * width + slot] * vector[columns[row * width + slot]];
      output[row] = sum / width;
    }
    const swap = vector; vector = output; output = swap;
  }
  let checksum = 0; for (let i = 0; i < rows; i += 97) checksum = (checksum + Math.floor(vector[i] * 1e8)) >>> 0;
  return { operations: rows * width * 12, checksum, workload: "CSR sparse matrix-vector multiplication" };
}

function csvEtlKernel(inputSize, seed) {
  const rows = Math.min(35_000, Math.max(5_000, Math.floor(inputSize / 500)));
  const random = xorshift(seed);
  const lines = new Array(rows);
  for (let i = 0; i < rows; i += 1) lines[i] = `${i},group-${random() % 256},${random() & 65_535},\"event-${random().toString(36)}\"`;
  const groups = new Float64Array(256);
  let checksum = 0;
  for (const line of lines.join("\n").split("\n")) {
    const fields = line.split(",");
    const group = Number(fields[1].slice(6));
    const value = Number(fields[2]);
    groups[group] += value;
    checksum = (checksum + value + fields[3].length) >>> 0;
  }
  return { operations: rows * 12, checksum: (checksum ^ Math.floor(groups[0])) >>> 0, workload: "CSV generation, parsing, grouping and aggregation" };
}

function timeSeriesKernel(inputSize, seed) {
  const count = Math.min(1_000_000, Math.max(100_000, Math.floor(inputSize / 250)));
  const partitions = 64; const window = 64;
  const random = xorshift(seed);
  const rings = new Float64Array(partitions * window);
  const sums = new Float64Array(partitions);
  let anomalies = 0; let checksum = 0;
  for (let index = 0; index < count; index += 1) {
    const partition = index & (partitions - 1);
    const slot = (Math.floor(index / partitions) & (window - 1));
    const position = partition * window + slot;
    const value = (random() & 65_535) + (index % 9_973 === 0 ? 100_000 : 0);
    sums[partition] += value - rings[position]; rings[position] = value;
    const mean = sums[partition] / window;
    if (value > mean * 2.5) anomalies += 1;
    checksum = (checksum + Math.floor(mean)) >>> 0;
  }
  return { operations: count * 8, checksum: (checksum ^ anomalies) >>> 0, workload: "Partitioned rolling-window time-series processing" };
}

function runKernel(algorithmId, inputSize, seed) {
  if (sortingIds.has(algorithmId)) return heapSortKernel(inputSize, seed);
  if (algorithmId === "prime-sieve") return sieveKernel(inputSize);
  if (algorithmId === "n-queens") return nQueensKernel(inputSize);
  if (algorithmId === "hash-map") return hashKernel(inputSize, seed);
  if (algorithmId === "json-parse") return jsonKernel(inputSize, seed);
  if (algorithmId === "fft") return fftKernel(inputSize, seed);
  if (algorithmId === "image-convolution") return convolutionKernel(inputSize, seed);
  if (algorithmId === "sha256-batch") return sha256Kernel(inputSize, seed);
  if (algorithmId === "lz77-compression") return lz77Kernel(inputSize, seed);
  if (algorithmId === "btree-index") return btreeKernel(inputSize, seed);
  if (algorithmId === "bloom-filter") return bloomKernel(inputSize, seed);
  if (algorithmId === "pagerank") return pageRankKernel(inputSize, seed);
  if (algorithmId === "sparse-matvec") return sparseMatVecKernel(inputSize, seed);
  if (algorithmId === "csv-etl") return csvEtlKernel(inputSize, seed);
  if (algorithmId === "timeseries-window") return timeSeriesKernel(inputSize, seed);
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
