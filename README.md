# Code Race Arena

Code Race Arena is a production-oriented Next.js benchmark visualization lab. Each race begins with a real, configurable 2–20 second JavaScript CPU workload in a background Web Worker, then turns reproducible language projections into a 15-car race. The measured browser calibration is intentionally kept separate from the simulated standings.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by the development server. The app includes the main race dashboard, language comparison, local race history, methodology, mock benchmark API, charts, a read-only Monaco implementation viewer, URL sharing, and JSON/CSV exports.

## Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Architecture

- `data/` contains algorithms, language dossiers, workload-specific performance profiles, and illustrative implementations.
- `lib/simulation/` generates deterministic values from the request seed, input scale, workload profile, optional startup cost, and controlled variance. It applies no language-specific JIT or compiler bonus.
- `lib/benchmark/` exposes the `BenchmarkRunner` abstraction. Simulation and remote runners share one interface.
- `public/workers/` runs deterministic sorting, matrix, sieve, hashing, parsing, graph, or recursive stress kernels for a measured browser-side calibration without blocking the interface.
- `lib/race-engine/` normalizes measured times into watchable animation durations while preserving finish order.
- `components/` contains reusable controls, the requestAnimationFrame-powered track, Monaco viewer, algorithm detail, and Recharts results dashboard.
- `app/api/benchmark/` is a mock validated adapter. It never compiles or executes arbitrary source.
- `lib/storage/` keeps a bounded local history and supports JSON/CSV downloads.

## Connecting a real sandboxed backend

Keep the browser request contract unchanged and replace `RemoteBenchmarkRunner` with an adapter for an isolated service such as purpose-built Docker workers, Judge0, or Piston. The service should accept only reviewed implementation IDs and validated parameters—not source code—then run network-disabled containers with CPU, memory, process, filesystem, and wall-clock limits. Record compiler/runtime versions and hardware, separate compile and startup timing, perform JIT warm-ups, execute randomized multiple iterations, validate output hashes, and return signed `BenchmarkResult` objects.

## Benchmark integrity

The methodology screen documents required fairness controls: equivalent algorithms and inputs, release builds, controlled hardware, warm-up policy, multiple iterations, percentile reporting, startup separation, dead-code prevention, and output validation. No screen claims that one language is universally “best.”
