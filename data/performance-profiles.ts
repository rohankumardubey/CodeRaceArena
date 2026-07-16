import type { LanguageId, WorkloadCategory } from "@/types/benchmark";

export type PerformanceProfile = {
  factors: Record<WorkloadCategory, number>;
  startupMs: number;
  compileMs: number;
  jitBoost: number;
  variance: number;
};

const f = (cpu: number, allocation: number, recursion: number, strings: number, sorting: number, hashing: number, startup: number, jit: number, concurrent: number, numerical: number) => ({ cpu, allocation, recursion, strings, sorting, hashing, startup, jit, concurrent, numerical });

export const performanceProfiles: Record<LanguageId, PerformanceProfile> = {
  c: { factors: f(.82,.94,.85,1.05,.88,.91,.78,.95,.96,.82), startupMs: .25, compileMs: 88, jitBoost: 1, variance: .025 },
  cpp: { factors: f(.78,.86,.81,.91,.79,.87,.8,.92,.91,.74), startupMs: .35, compileMs: 145, jitBoost: 1, variance: .025 },
  rust: { factors: f(.8,.83,.82,.96,.81,.88,.82,.94,.82,.76), startupMs: .42, compileMs: 210, jitBoost: 1, variance: .024 },
  go: { factors: f(.98,1.04,1.07,1.02,1.01,.9,.88,.93,.68,1.04), startupMs: 1.8, compileMs: 64, jitBoost: 1, variance: .035 },
  java: { factors: f(.86,.82,.91,.87,.85,.82,1.36,.72,.7,.86), startupMs: 24, compileMs: 54, jitBoost: .79, variance: .05 },
  csharp: { factors: f(.9,.88,.95,.91,.9,.86,1.32,.76,.73,.9), startupMs: 21, compileMs: 61, jitBoost: .81, variance: .05 },
  kotlin: { factors: f(1.08,1.14,1.09,1.07,1.09,1.02,1.52,.79,.77,1.12), startupMs: 31, compileMs: 92, jitBoost: .83, variance: .055 },
  swift: { factors: f(.91,.97,.93,1.02,.9,.98,.93,.96,.84,.87), startupMs: 2.8, compileMs: 132, jitBoost: 1, variance: .035 },
  python: { factors: f(5.8,4.6,6.2,3.8,5.5,3.4,1.22,3.2,4.4,6.1), startupMs: 11, compileMs: 0, jitBoost: 1, variance: .085 },
  javascript: { factors: f(1.35,1.18,1.48,1.02,1.3,1.0,1.26,.72,1.12,1.5), startupMs: 18, compileMs: 0, jitBoost: .7, variance: .065 },
  typescript: { factors: f(1.38,1.2,1.51,1.04,1.32,1.02,1.31,.73,1.14,1.53), startupMs: 19, compileMs: 38, jitBoost: .7, variance: .065 },
  ruby: { factors: f(4.4,3.7,4.6,3.15,4.2,3.0,1.42,2.3,3.8,4.8), startupMs: 19, compileMs: 0, jitBoost: .82, variance: .09 },
  php: { factors: f(3.5,3.2,3.8,2.25,3.4,2.5,1.08,2.0,3.2,4.0), startupMs: 9, compileMs: 0, jitBoost: .86, variance: .085 },
  dart: { factors: f(1.3,1.25,1.35,1.14,1.27,1.08,1.12,.84,.83,1.38), startupMs: 8, compileMs: 49, jitBoost: .84, variance: .055 },
  scala: { factors: f(1.18,1.28,1.2,1.1,1.21,1.06,1.68,.77,.75,1.23), startupMs: 38, compileMs: 112, jitBoost: .81, variance: .06 },
};
