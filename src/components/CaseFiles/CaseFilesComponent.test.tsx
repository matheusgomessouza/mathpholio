/**
 * @vitest-environment jsdom
 */
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { projects } from "@/variables/data";
import { CaseFilesComponent } from "./CaseFilesComponent";

const surfaces = projects[0].surfaces!;

describe("CaseFilesComponent", () => {
  afterEach(cleanup);

  it("renders every case file from data.ts", () => {
    const { container } = render(<CaseFilesComponent />);
    expect(container.querySelector('[data-spec="work"]')?.id).toBe("work");
    projects.forEach((project) => {
      expect(screen.getByRole("heading", { name: project.title })).toBeTruthy();
      expect(
        screen
          .getByRole("link", { name: project.link.label })
          .getAttribute("href")
      ).toBe(project.link.href);
      expect(
        screen.getByRole("img", { name: project.visual.label })
      ).toBeTruthy();
    });
  });

  it("switches the Community Cares caption with its tabs", () => {
    render(<CaseFilesComponent />);
    expect(screen.getByText(surfaces.tabs[0].text)).toBeTruthy();
    const backend = screen.getByRole("button", { name: "Backend" });
    fireEvent.click(backend);
    expect(screen.getByText(surfaces.tabs[3].text)).toBeTruthy();
    expect(screen.queryByText(surfaces.tabs[0].text)).toBeNull();
    expect(backend.getAttribute("aria-pressed")).toBe("true");
    expect(
      screen
        .getByRole("button", { name: "Website" })
        .getAttribute("aria-pressed")
    ).toBe("false");
  });

  it("tilts a card under a mouse but not under a finger", () => {
    // jsdom has neither PointerEvent nor layout boxes.
    class TestPointerEvent extends MouseEvent {
      pointerType: string;
      constructor(type: string, init: PointerEventInit = {}) {
        super(type, init);
        this.pointerType = init.pointerType ?? "";
      }
    }
    const move = (target: Element, pointerType: string) =>
      act(() => {
        target.dispatchEvent(
          new TestPointerEvent("pointermove", {
            bubbles: true,
            pointerType,
            clientX: 5,
            clientY: 5,
          })
        );
      });
    render(<CaseFilesComponent />);
    const card = screen
      .getByRole("heading", { name: "Flui" })
      .closest("article")!;
    card.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 100, height: 100 } as DOMRect);
    move(card, "touch");
    expect(card.style.transform).toBe("");
    move(card, "mouse");
    expect(card.style.transform).toContain("perspective(1000px)");
    expect(card.style.getPropertyValue("--gx")).toBe("5%");
    fireEvent.pointerLeave(card);
    expect(card.style.transform).toBe("");
  });
});
