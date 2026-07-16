import { describe, expect, it } from "vitest";
import { languageById, languages, toolchainSnapshot } from "@/data/languages";

describe("toolchain catalog", () => {
  it("tracks the verified stable compiler and runtime snapshot", () => {
    expect(toolchainSnapshot.date).toBe("2026-07-17");
    expect(languages).toHaveLength(15);
    expect(Object.fromEntries(languages.map(({ id, toolchain }) => [id, toolchain]))).toEqual({
      c: "Clang 22.1.6 · C23 · LLVM 22",
      cpp: "Clang++ 22.1.6 · C++23 · LLVM 22",
      rust: "rustc 1.97.0 · Rust 2024",
      go: "Go 1.26.5 · gc",
      java: "OpenJDK 26.0.1 · HotSpot",
      csharp: "C# 14 · .NET 10.0.9 · RyuJIT",
      kotlin: "Kotlin 2.4.10 · OpenJDK 26.0.1",
      swift: "Swift 6.3.3 · LLVM",
      python: "CPython 3.14.6",
      javascript: "Node.js 26.5.0 · V8 14.6",
      typescript: "TypeScript 7.0.2 · Node.js 26.5.0",
      ruby: "Ruby 4.0.6 · YJIT",
      php: "PHP 8.5.8 · OPcache JIT",
      dart: "Dart 3.12.2 · VM",
      scala: "Scala 3.8.4 · OpenJDK 26.0.1",
    });
    expect(languageById.cpp.toolchain).toContain("C++23");
  });
});
