import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import ComparePage from "@/app/compare/page";

describe("language comparison workspace", () => {
  afterEach(cleanup);

  it("selects competitors, changes workload, and builds a matching race link", () => {
    render(<ComparePage />);

    expect(screen.getByText("Stable toolchains · verified 17 Jul 2026")).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "Selected language characteristics" })).toBeInTheDocument();
    expect(screen.getByText("Clang++ 22.1.6 · C++23 · LLVM 22")).toBeInTheDocument();
    expect(screen.getByText("rustc 1.97.0 · Rust 2024")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove C++" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Remove Python" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Remove Python" }));
    fireEvent.click(screen.getByRole("button", { name: "Select Go" }));
    fireEvent.change(screen.getByLabelText("Comparison algorithm"), { target: { value: "matrix-multiply" } });

    expect(screen.getByRole("heading", { name: /Matrix Multiplication/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Go" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Race this selection/ })).toHaveAttribute("href", "/?algorithm=matrix-multiply&languages=cpp,rust,java,go&seed=20260717");
  });

  it("keeps at least two and at most four languages selected", () => {
    render(<ComparePage />);
    fireEvent.click(screen.getByRole("button", { name: "Remove Python" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove Java" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove Rust" }));
    expect(screen.getByRole("button", { name: "Remove Rust" })).toBeInTheDocument();
    expect(screen.getByText("Select 2–4 languages · 2 selected")).toBeInTheDocument();
  });
});
