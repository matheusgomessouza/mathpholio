/**
 * @vitest-environment jsdom
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CityProvider, idleCityApi, useCity } from "@/context/CityContext";
import { cityPalettes } from "@/variables/data";
import { CityHudComponent } from "./CityHudComponent";

const api = {
  ...idleCityApi,
  warp: vi.fn(),
  setRain: vi.fn(),
  setMotion: vi.fn(),
};

function FakeCity() {
  const { setApi } = useCity();
  useEffect(() => setApi(api), [setApi]);
  return null;
}

function setup() {
  render(
    <CityProvider>
      <FakeCity />
      <CityHudComponent />
    </CityProvider>
  );
}

const button = (name: string) => screen.getByRole("button", { name });
const accent = () => document.documentElement.style.getPropertyValue("--a1");

describe("CityHudComponent", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    Object.values(api).forEach((fn) => "mockReset" in fn && fn.mockReset());
  });

  it("toggles rain and motion with aria-pressed", () => {
    setup();
    expect(button("Rain").getAttribute("aria-pressed")).toBe("true");
    expect(button("Motion").getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(button("Rain"));
    expect(button("Rain").getAttribute("aria-pressed")).toBe("false");
    expect(api.setRain).toHaveBeenLastCalledWith(false);
    fireEvent.click(button("Motion"));
    expect(button("Motion").getAttribute("aria-pressed")).toBe("false");
    expect(api.setMotion).toHaveBeenLastCalledWith(false);
  });

  it("cycles the three palettes and warps", () => {
    setup();
    expect(accent()).toBe(cityPalettes[0].a1);
    fireEvent.click(button("Neon"));
    expect(accent()).toBe(cityPalettes[1].a1);
    fireEvent.click(button("Neon"));
    fireEvent.click(button("Neon"));
    expect(accent()).toBe(cityPalettes[0].a1);
    expect(button("Neon").hasAttribute("aria-pressed")).toBe(false);
    fireEvent.click(button("Warp"));
    expect(api.warp).toHaveBeenCalledTimes(1);
  });

  it("starts with motion off when the system asks for reduced motion", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        matches: true,
        addEventListener: () => {},
        removeEventListener: () => {},
      }))
    );
    setup();
    expect(button("Motion").getAttribute("aria-pressed")).toBe("false");
    expect(api.setMotion).toHaveBeenLastCalledWith(false);
  });
});
