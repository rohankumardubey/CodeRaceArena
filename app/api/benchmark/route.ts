import { benchmarkRequestSchema } from "@/lib/validation/benchmark";
import { runSimulation } from "@/lib/simulation/engine";

export async function POST(request: Request) {
  try {
    const body = benchmarkRequestSchema.parse(await request.json());
    // Mock adapter only: a production endpoint must dispatch immutable reviewed
    // implementation IDs to an isolated runner. It must never execute user code.
    const result = await runSimulation(body);
    return Response.json({ ...result, simulated: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Invalid benchmark request" }, { status: 400 });
  }
}
