import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RaceControls } from "@/components/controls/race-controls";
import { TimingTable } from "@/components/charts/timing-table";
import { ResultsDashboard } from "@/components/charts/results-dashboard";
import { carModelByLanguage, RaceCar } from "@/components/race/race-car";
import { RaceTrack } from "@/components/race/race-track";
import { languages } from "@/data/languages";
import type { BenchmarkRequest, BenchmarkResult } from "@/types/benchmark";

const request: BenchmarkRequest = { algorithmId: "quick-sort", languageIds: ["c", "python"], inputSize: 100_000, iterations: 5, warmupIterations: 2, timeoutMs: 12_000, seed: 1, mode: "simulation", runType: "warm" };

describe("controls and results", () => {
  it("updates the algorithm selector with its compatible default input", () => {
    const onChange = vi.fn();
    render(<RaceControls request={request} onChange={onChange} onStart={vi.fn()} onReset={vi.fn()} onReplay={vi.fn()} onSave={vi.fn()} onShare={vi.fn()} onSettings={vi.fn()} onTheme={vi.fn()} lightTheme={false} running={false} paused={false} onPause={vi.fn()} hasResult={false} />);
    fireEvent.change(screen.getByLabelText("Algorithm"), { target: { value: "matrix-multiply" } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ algorithmId: "matrix-multiply", inputSize: 384 }));
    expect(screen.getByRole("button", { name: "Start race" })).toBeEnabled();
    expect(screen.getByText("Browser calibrated")).toBeInTheDocument();
    expect(screen.queryByText("Real backend (mock)")).not.toBeInTheDocument();
  });

  it("renders a ranked, accessible timing table", () => {
    const result: BenchmarkResult = { id: "test", request, startedAt: "2026-01-01T00:00:00Z", completedAt: "2026-01-01T00:00:01Z", simulated: true, results: [
      { languageId: "python", runTimesMs: [20], medianTimeMs: 20, minTimeMs: 20, maxTimeMs: 20, standardDeviationMs: 0, relativeSpeed: 1, outputHash: "x", status: "completed" },
      { languageId: "c", runTimesMs: [5], medianTimeMs: 5, minTimeMs: 5, maxTimeMs: 5, standardDeviationMs: 0, relativeSpeed: 4, outputHash: "x", status: "completed" },
    ] };
    render(<TimingTable result={result} />);
    expect(screen.getByRole("table", { name: "Benchmark timing results" })).toBeInTheDocument();
    const rows = screen.getAllByRole("row");
    expect(rows[1]).toHaveTextContent("C");
    expect(rows[1]).toHaveTextContent("P1");
  });

  it("renders the layered 3D race car with dynamic motion parts", () => {
    const { container } = render(<RaceCar languageId="rust" color="#ff0000" initials="RS" moving />);
    expect(container.querySelector(".car-cockpit")).toBeInTheDocument();
    expect(container.querySelectorAll(".car-wheel")).toHaveLength(2);
    expect(container.querySelector(".car-speed-lines")).toBeInTheDocument();
    expect(container.querySelector(".race-car--moving")).toBeInTheDocument();
    expect(container.querySelector("[data-car-model='Rally raid']")).toBeInTheDocument();
  });

  it("assigns every language a distinct car model", () => {
    const models = languages.map((language) => carModelByLanguage[language.id].id);
    expect(new Set(models).size).toBe(languages.length);
  });

  it("propagates a failed race state to every lane", () => {
    render(<RaceTrack result={null} languageIds={["c", "rust"]} positions={{}} completed={{}} phase="failed" elapsed={0} />);
    expect(screen.getAllByText("failed")).toHaveLength(3);
    expect(screen.queryByText("running")).not.toBeInTheDocument();
    expect(screen.getAllByText("Benchmark did not start")).toHaveLength(2);
  });

  it("explains an empty relative-speed chart when every result timed out", () => {
    const timedOut: BenchmarkResult = { id: "timeout", request, startedAt: "2026-01-01", completedAt: "2026-01-01", simulated: true, results: [
      { languageId: "c", runTimesMs: [30_000], medianTimeMs: 30_000, minTimeMs: 30_000, maxTimeMs: 30_000, standardDeviationMs: 0, relativeSpeed: 0, outputHash: "x", status: "timed-out" },
      { languageId: "python", runTimesMs: [60_000], medianTimeMs: 60_000, minTimeMs: 60_000, maxTimeMs: 60_000, standardDeviationMs: 0, relativeSpeed: 0, outputHash: "x", status: "timed-out" },
    ] };
    render(<ResultsDashboard result={timedOut} />);
    expect(screen.getByText("No completed results to compare")).toBeInTheDocument();
    expect(screen.getByText(/Reduce the input tier/)).toBeInTheDocument();
  });
});
