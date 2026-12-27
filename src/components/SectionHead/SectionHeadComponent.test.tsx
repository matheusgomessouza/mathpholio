/**
 * @vitest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SectionHeadComponent } from "./SectionHeadComponent";

describe("SectionHeadComponent", () => {
  it("shows the title as a level 2 heading with its lead", () => {
    render(<SectionHeadComponent head={{ title: "Stack", lead: "Lead" }} />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Stack" })
    ).toBeTruthy();
    expect(screen.getByText("Lead")).toBeTruthy();
  });
});
