/**
 * @vitest-environment jsdom
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CareerComponent } from "./CareerComponent";

describe("CareerComponent", () => {
  it("marks its area for the visual diff", () => {
    const { container } = render(<CareerComponent />);
    const area = container.querySelector('[data-spec="career"]');
    expect(area).not.toBeNull();
    expect(area?.id).toBe("career");
  });
});
