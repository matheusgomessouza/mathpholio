/**
 * @vitest-environment jsdom
 */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { boot } from "@/variables/data";
import { BOOT_SEEN_KEY, BootComponent } from "./BootComponent";

function stubMotion(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: reduce,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
  );
}

describe("BootComponent", () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("never shows with reduced motion", () => {
    stubMotion(true);
    const { container } = render(<BootComponent />);
    expect(container.querySelector('[data-spec="boot"]')).toBeNull();
  });

  it("types its lines, then fades out", () => {
    stubMotion(false);
    const { container } = render(<BootComponent />);
    const overlay = () => container.querySelector('[data-spec="boot"]')!;
    expect(overlay().textContent).toContain(boot.skip);
    act(() => vi.advanceTimersByTime(220 + 4 * 300));
    expect(overlay().textContent).toContain("Welcome, visitor.");
    expect(overlay().className).not.toMatch(/gone/);
    act(() => vi.advanceTimersByTime(2300));
    expect(overlay().className).toMatch(/gone/);
  });

  it("can be skipped with a click", () => {
    stubMotion(false);
    const { container } = render(<BootComponent />);
    const overlay = container.querySelector('[data-spec="boot"]')!;
    fireEvent.click(overlay);
    expect(overlay.className).toMatch(/gone/);
  });

  it("shows once per session", () => {
    stubMotion(false);
    sessionStorage.setItem(BOOT_SEEN_KEY, "1");
    const { container } = render(<BootComponent />);
    expect(container.querySelector('[data-spec="boot"]')).toBeNull();
  });
});
