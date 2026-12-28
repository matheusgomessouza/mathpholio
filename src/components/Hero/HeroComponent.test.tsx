/**
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { hero } from "@/variables/data";
import { HeroComponent } from "./HeroComponent";

describe("HeroComponent", () => {
  afterEach(cleanup);

  it("shows the name, the lede and both calls to action", () => {
    const { container } = render(<HeroComponent />);
    expect(container.querySelector('[data-spec="hero"]')).not.toBeNull();
    const name = screen.getByRole("heading", { level: 1, name: hero.name });
    expect(name.getAttribute("data-text")).toBe(hero.name);
    expect(container.querySelectorAll("p b")).toHaveLength(3);
    hero.ctas.forEach((cta) =>
      expect(
        screen.getByRole("link", { name: cta.label }).getAttribute("href")
      ).toBe(cta.href)
    );
  });
});
