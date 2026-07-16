import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

Object.defineProperty(global.navigator, "clipboard", { value: { writeText: vi.fn() }, configurable: true });
