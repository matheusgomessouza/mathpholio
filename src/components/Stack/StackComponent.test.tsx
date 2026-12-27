/**
 * @vitest-environment jsdom
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StackComponent } from "./StackComponent";

describe("StackComponent", () => {
  it("marks its area for the visual diff", () => {
    const { container } = render(<StackComponent />);
    const area = container.querySelector('[data-spec="stack"]');
    expect(area).not.toBeNull();
    expect(area?.id).toBe("stack");
    expect(area?.querySelector("[data-spec-sticky]")).not.toBeNull();
  });
});
