/**
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { header } from "@/variables/data";
import { HeaderComponent } from "./HeaderComponent";

describe("HeaderComponent", () => {
  afterEach(cleanup);

  it("links every section from the nav", () => {
    const { container } = render(<HeaderComponent />);
    expect(container.querySelector('[data-spec="header"]')).not.toBeNull();
    const nav = screen.getByRole("navigation", { name: header.navLabel });
    const links = Array.from(nav.querySelectorAll("a")).map((a) => [
      a.textContent,
      a.getAttribute("href"),
    ]);
    expect(links).toEqual(header.nav.map((link) => [link.label, link.href]));
    expect(
      screen.getByRole("link", { name: header.logo }).getAttribute("href")
    ).toBe("#top");
  });
});
