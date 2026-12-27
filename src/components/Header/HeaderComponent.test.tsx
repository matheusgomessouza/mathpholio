/**
 * @vitest-environment jsdom
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeaderComponent } from "./HeaderComponent";

describe("HeaderComponent", () => {
  it("marks its area for the visual diff", () => {
    const { container } = render(<HeaderComponent />);
    const area = container.querySelector('[data-spec="header"]');
    expect(area).not.toBeNull();
  });
});
