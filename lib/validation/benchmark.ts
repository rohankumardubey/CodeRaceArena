import { z } from "zod";

export const benchmarkRequestSchema = z.object({
  algorithmId: z.string().min(1),
  languageIds: z.array(z.enum(["c", "cpp", "rust", "go", "java", "csharp", "kotlin", "swift", "python", "javascript", "typescript", "ruby", "php", "dart", "scala"])).min(1),
  inputSize: z.number().int().positive(),
  iterations: z.number().int().min(1).max(100),
  warmupIterations: z.number().int().min(0).max(50),
  timeoutMs: z.number().int().min(100).max(120_000),
  seed: z.number().int(),
  mode: z.enum(["simulation", "real"]),
  runType: z.enum(["cold", "warm"]).optional(),
  networkLatency: z.boolean().optional(),
  stressDurationMs: z.number().int().min(2_000).max(20_000).optional(),
});
