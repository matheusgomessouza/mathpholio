/**
 * @vitest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GlitchHeadingComponent } from "./GlitchHeadingComponent";

describe("GlitchHeadingComponent", () => {
  it("copies its text into data-text for the glitch layers", () => {
    render(<GlitchHeadingComponent text="Matheus Souza" />);
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading.textContent).toBe("Matheus Souza");
    expect(heading.getAttribute("data-text")).toBe("Matheus Souza");
  });
});
