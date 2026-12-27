/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CityProvider } from "@/context/CityContext";
import { stack, stackGroups } from "@/variables/data";
import { StackComponent } from "./StackComponent";

function setup() {
  return render(
    <CityProvider>
      <StackComponent />
    </CityProvider>
  );
}

describe("StackComponent", () => {
  afterEach(cleanup);

  it("renders the eight groups with their tool counts and the sticky hint", () => {
    const { container } = setup();
    expect(container.querySelector('[data-spec="stack"]')?.id).toBe("stack");
    const sticky = container.querySelector("[data-spec-sticky]");
    expect(sticky?.textContent).toBe(stack.hint);
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)
    ).toEqual(
      stackGroups.map((group) => `${group.name}${group.tools.length} tools`)
    );
  });

  it("shows where a tool was used and presses only that tool", () => {
    const { container } = setup();
    const saga = screen.getByRole("button", { name: "Redux-Saga" });
    fireEvent.click(saga);
    expect(container.querySelector("[data-spec-sticky]")?.textContent).toBe(
      "Redux-Saga: Async credit flows at Serasa and payment flows at Linx."
    );
    expect(saga.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(1);
  });
});
