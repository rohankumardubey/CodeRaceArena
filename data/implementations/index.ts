import type { LanguageId } from "@/types/benchmark";

const implementations: Partial<Record<string, Partial<Record<LanguageId, string>>>> = {
  "quick-sort": {
    javascript: `function quickSort(a, lo = 0, hi = a.length - 1) {\n  if (lo >= hi) return;\n  const pivot = a[(lo + hi) >>> 1];\n  let i = lo, j = hi;\n  while (i <= j) {\n    while (a[i] < pivot) i++;\n    while (a[j] > pivot) j--;\n    if (i <= j) [a[i++], a[j--]] = [a[j], a[i]];\n  }\n  quickSort(a, lo, j);\n  quickSort(a, i, hi);\n}`,
    python: `def quick_sort(a, lo=0, hi=None):\n    hi = len(a) - 1 if hi is None else hi\n    if lo >= hi: return\n    pivot = a[(lo + hi) // 2]\n    i, j = lo, hi\n    while i <= j:\n        while a[i] < pivot: i += 1\n        while a[j] > pivot: j -= 1\n        if i <= j:\n            a[i], a[j] = a[j], a[i]\n            i, j = i + 1, j - 1\n    quick_sort(a, lo, j)\n    quick_sort(a, i, hi)`,
    rust: `fn quick_sort(a: &mut [i32]) {\n    if a.len() <= 1 { return; }\n    let pivot = a[a.len() / 2];\n    let (mut i, mut j) = (0, a.len() - 1);\n    while i <= j {\n        while a[i] < pivot { i += 1; }\n        while a[j] > pivot { j -= 1; }\n        if i <= j { a.swap(i, j); i += 1; if j > 0 { j -= 1; } }\n    }\n    if j > 0 { quick_sort(&mut a[..=j]); }\n    quick_sort(&mut a[i..]);\n}`,
  },
};

const generic: Partial<Record<LanguageId, string>> = {
  c: `// Equivalent release implementation\nint run_benchmark(Input input) {\n  Result result = algorithm(input);\n  return validate(result);\n}`,
  cpp: `// Built with -O3\nauto run_benchmark(const Input& input) {\n  auto result = algorithm(input);\n  return validate(result);\n}`,
  rust: `fn run_benchmark(input: Input) -> Output {\n    let result = algorithm(input);\n    validate(&result);\n    result\n}`,
  go: `func runBenchmark(input Input) Output {\n    result := algorithm(input)\n    validate(result)\n    return result\n}`,
  java: `static Output runBenchmark(Input input) {\n  var result = algorithm(input);\n  validate(result);\n  return result;\n}`,
  csharp: `static Output RunBenchmark(Input input) {\n  var result = Algorithm(input);\n  Validate(result);\n  return result;\n}`,
  kotlin: `fun runBenchmark(input: Input): Output =\n  algorithm(input).also(::validate)`,
  swift: `func runBenchmark(_ input: Input) -> Output {\n  let result = algorithm(input)\n  validate(result)\n  return result\n}`,
  python: `def run_benchmark(input_data):\n    result = algorithm(input_data)\n    validate(result)\n    return result`,
  javascript: `export function runBenchmark(input) {\n  const result = algorithm(input);\n  validate(result);\n  return result;\n}`,
  typescript: `export function runBenchmark(input: Input): Output {\n  const result = algorithm(input);\n  validate(result);\n  return result;\n}`,
  ruby: `def run_benchmark(input)\n  result = algorithm(input)\n  validate(result)\n  result\nend`,
  php: `function runBenchmark(array $input): array {\n  $result = algorithm($input);\n  validate($result);\n  return $result;\n}`,
  dart: `Output runBenchmark(Input input) {\n  final result = algorithm(input);\n  validate(result);\n  return result;\n}`,
  scala: `def runBenchmark(input: Input): Output = {\n  val result = algorithm(input)\n  validate(result)\n  result\n}`,
};

export function getImplementation(algorithmId: string, languageId: LanguageId) {
  return implementations[algorithmId]?.[languageId] || generic[languageId] || "// Implementation unavailable";
}
