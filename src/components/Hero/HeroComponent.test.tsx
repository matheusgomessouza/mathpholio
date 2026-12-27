/**
 * @vitest-environment jsdom
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroComponent } from "./HeroComponent";

describe("HeroComponent", () => {
  it("marks its area for the visual diff", () => {
    const { container } = render(<HeroComponent />);
    const area = container.querySelector('[data-spec="hero"]');
    expect(area).not.toBeNull();
  });
});
