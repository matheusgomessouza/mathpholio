/**
 * @vitest-environment jsdom
 */
import { act, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useScramble } from "./useScramble";

function Probe({
  onReady = () => {},
  onView = false,
}: {
  onReady?: (run: () => void) => void;
  onView?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  onReady(useScramble(ref, { onView }));
  return <span ref={ref}>Career log</span>;
}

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

describe("useScramble", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("scrambles the text, then ends on the original", () => {
    stubMotion(false);
    const frames: Array<FrameRequestCallback> = [];
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      frames.push(cb);
      return frames.length;
    });
    let run = () => {};
    const { container } = render(<Probe onReady={(r) => (run = r)} />);
    act(() => run());
    const span = container.querySelector("span")!;
    expect(span.textContent).not.toBe("Career log");
    expect(span.textContent?.[6]).toBe(" ");
    while (frames.length) act(() => frames.shift()!(0));
    expect(span.textContent).toBe("Career log");
  });

  it("runs once when the element comes into view", () => {
    stubMotion(false);
    vi.stubGlobal("requestAnimationFrame", () => 0);
    let report: IntersectionObserverCallback = () => {};
    const unobserve = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(
          cb: IntersectionObserverCallback,
          init: IntersectionObserverInit
        ) {
          report = cb;
          expect(init.threshold).toBe(0.6);
        }
        observe() {}
        unobserve = unobserve;
        disconnect() {}
      }
    );
    const { container } = render(<Probe onView />);
    const span = container.querySelector("span")!;
    expect(span.textContent).toBe("Career log");
    act(() =>
      report(
        [
          {
            isIntersecting: true,
            target: span,
          } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver
      )
    );
    expect(span.textContent).not.toBe("Career log");
    expect(unobserve).toHaveBeenCalledWith(span);
  });

  it("does nothing with reduced motion", () => {
    stubMotion(true);
    let run = () => {};
    const { container } = render(<Probe onReady={(r) => (run = r)} />);
    act(() => run());
    expect(container.querySelector("span")!.textContent).toBe("Career log");
  });
});
