/**
 * @vitest-environment jsdom
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TerminalComponent } from "./TerminalComponent";

describe("TerminalComponent", () => {
  it("marks its area for the visual diff", () => {
    const { container } = render(<TerminalComponent />);
    const area = container.querySelector('[data-spec="terminal"]');
    expect(area).not.toBeNull();
    expect(area?.id).toBe("terminal");
  });
});
