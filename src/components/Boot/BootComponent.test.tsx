/**
 * @vitest-environment jsdom
 */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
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

  it("sends no overlay from the server and shows after hydration", () => {
    stubMotion(false);
    const container = document.createElement("div");
    container.innerHTML = renderToString(<BootComponent />);
    expect(container.innerHTML).toBe("");
    document.body.appendChild(container);
    const onRecoverableError = vi.fn();
    let root!: Root;
    act(() => {
      root = hydrateRoot(container, <BootComponent />, { onRecoverableError });
    });
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(container.querySelector('[data-spec="boot"]')).not.toBeNull();
    act(() => root.unmount());
    container.remove();
  });

  it("keeps the boot that this visit started when it renders again", () => {
    stubMotion(false);
    const { container, rerender } = render(<BootComponent />);
    expect(sessionStorage.getItem(BOOT_SEEN_KEY)).toBe("1");
    rerender(<BootComponent />);
    expect(container.querySelector('[data-spec="boot"]')).not.toBeNull();
  });

  it("shows once per session", () => {
    stubMotion(false);
    sessionStorage.setItem(BOOT_SEEN_KEY, "1");
    const { container } = render(<BootComponent />);
    expect(container.querySelector('[data-spec="boot"]')).toBeNull();
  });
});
