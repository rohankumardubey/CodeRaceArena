export type LanguageId =
  | "c"
  | "cpp"
  | "rust"
  | "go"
  | "java"
  | "csharp"
  | "kotlin"
  | "swift"
  | "python"
  | "javascript"
  | "typescript"
  | "ruby"
  | "php"
  | "dart"
  | "scala";

export type WorkloadCategory =
  | "cpu"
  | "allocation"
  | "recursion"
  | "strings"
  | "sorting"
  | "hashing"
  | "startup"
  | "concurrent"
  | "numerical";

export type RaceStatus =
  | "idle"
  | "countdown"
  | "compiling"
  | "running"
  | "completed"
  | "failed"
  | "timed-out";

export type LanguageDefinition = {
  id: LanguageId;
  name: string;
  initials: string;
  color: string;
  description: string;
  runtimeCategory: "Native" | "VM / JIT" | "Interpreted" | "Transpiled";
  toolchain: string;
  typing: "Static" | "Dynamic";
  memory: string;
  executionModel: string;
  strengths: string[];
  useCases: string[];
  startup: string;
  concurrency: string;
  ecosystem: string;
  caveat: string;
};

export type AlgorithmDefinition = {
  id: string;
  name: string;
  category: string;
  workload: WorkloadCategory;
  description: string;
  complexity: {
    averageTime?: string;
    worstTime?: string;
    space?: string;
  };
  supportedInputSizes: number[];
  defaultInputSize: number;
  stressTierLabel?: string;
  timeoutMs: number;
  visualizable: boolean;
  pseudocode: string;
  inputStrategy: string;
  validation: string;
  expectedOutput: string;
  caveats: string;
};

export type BenchmarkRequest = {
  algorithmId: string;
  languageIds: LanguageId[];
  inputSize: number;
  iterations: number;
  warmupIterations: number;
  timeoutMs: number;
  seed: number;
  mode: "simulation" | "real";
  runType?: "cold" | "warm";
  networkLatency?: boolean;
  stressDurationMs?: number;
};

export type BrowserCalibration = {
  measuredDurationMs: number;
  operations: number;
  operationsPerSecond: number;
  iterations: number;
  checksum: number;
  workload: string;
  implementation: "JavaScript Web Worker";
};

export type LanguageBenchmarkResult = {
  languageId: LanguageId;
  compileTimeMs?: number;
  runTimesMs: number[];
  medianTimeMs: number;
  minTimeMs: number;
  maxTimeMs: number;
  standardDeviationMs: number;
  relativeSpeed: number;
  outputHash: string;
  status: "completed" | "failed" | "timed-out";
  error?: string;
  throughput?: number;
};

export type BenchmarkResult = {
  id: string;
  request: BenchmarkRequest;
  startedAt: string;
  completedAt: string;
  results: LanguageBenchmarkResult[];
  simulated: boolean;
  calibration?: BrowserCalibration;
};

export type RaceHistoryRecord = BenchmarkResult & {
  algorithmName: string;
  winner?: LanguageId;
  runtimeMetadata: Record<string, string>;
};

export interface BenchmarkRunner {
  runBenchmark(request: BenchmarkRequest): Promise<BenchmarkResult>;
}
