/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CityProvider } from "@/context/CityContext";
import { cityPalettes } from "@/variables/data";
import { TerminalComponent } from "./TerminalComponent";

function setup() {
  const view = render(
    <CityProvider>
      <TerminalComponent />
    </CityProvider>
  );
  const input = screen.getByRole("textbox", { name: "Terminal command" });
  const log = screen.getByRole("log");
  const type = (text: string) => {
    fireEvent.change(input, { target: { value: text } });
    fireEvent.submit(input.closest("form")!);
  };
  return { ...view, input, log, type };
}

describe("TerminalComponent", () => {
  afterEach(cleanup);

  it("greets the visitor and marks its area for the visual diff", () => {
    const { container, log } = setup();
    const area = container.querySelector('[data-spec="terminal"]');
    expect(area?.id).toBe("terminal");
    expect(log.textContent).toContain("connection secured");
  });

  it("lists the commands in aligned columns on help", () => {
    const { log, type, input } = setup();
    type("help");
    expect(log.textContent).toContain("> help");
    expect(log.textContent).toContain("  whoami      who runs this node");
    expect(log.textContent).toContain("  clear       clear the screen");
    expect(log.textContent).not.toContain("sudo");
    expect((input as HTMLInputElement).value).toBe("");
  });

  it("points to help when the command is unknown", () => {
    const { log, type } = setup();
    type("  Dance ");
    expect(log.textContent).toContain("> dance");
    expect(log.textContent).toContain("Unknown command: dance. Type help.");
  });

  it("runs the quick buttons", () => {
    const { log } = setup();
    fireEvent.click(screen.getByRole("button", { name: "whoami" }));
    expect(log.textContent).toContain("Last role: Senior Software Engineer");
  });

  it("switches the city palette on neon", () => {
    const { log, type } = setup();
    type("neon");
    expect(log.textContent).toContain(`Palette: ${cityPalettes[1].name}.`);
    expect(document.documentElement.style.getPropertyValue("--a1")).toBe(
      cityPalettes[1].a1
    );
  });

  it("toggles the rain", () => {
    const { log, type } = setup();
    type("rain");
    expect(log.textContent).toContain("Rain off.");
    type("rain");
    expect(log.textContent).toContain("Rain on.");
  });

  it("clears the screen", () => {
    const { log, type } = setup();
    type("whoami");
    type("clear");
    expect(log.textContent).toBe("");
  });

  it("recalls earlier commands with the arrow keys", () => {
    const { input, type } = setup();
    type("whoami");
    type("stack");
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect((input as HTMLInputElement).value).toBe("stack");
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect((input as HTMLInputElement).value).toBe("whoami");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect((input as HTMLInputElement).value).toBe("stack");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect((input as HTMLInputElement).value).toBe("");
  });

  it("links the CV", () => {
    const { type } = setup();
    type("cv");
    expect(
      screen
        .getByRole("link", { name: "mathpholio.vercel.app/api/download" })
        .getAttribute("href")
    ).toBe("https://mathpholio.vercel.app/api/download");
  });
});
