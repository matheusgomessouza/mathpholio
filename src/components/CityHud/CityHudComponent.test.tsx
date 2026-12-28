/**
 * @vitest-environment jsdom
 */
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CityProvider, idleCityApi, useCity } from "@/context/CityContext";
import { cityPalettes } from "@/variables/data";
import { CityHudComponent } from "./CityHudComponent";

const ambience = vi.hoisted(() => ({ setPlaying: vi.fn(), dispose: vi.fn() }));
vi.mock("@/lib/sound/createAmbience", () => ({
  createAmbience: () => ambience,
}));

class FakeAudioContext {
  resume = vi.fn(async () => {});
  close = vi.fn(async () => {});
}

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
    ambience.setPlaying.mockReset();
    ambience.dispose.mockReset();
  });

  it("turns the sound on and off with aria-pressed", async () => {
    vi.stubGlobal("AudioContext", FakeAudioContext);
    setup();
    expect(button("Sound").getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(button("Sound"));
    expect(button("Sound").getAttribute("aria-pressed")).toBe("true");
    await waitFor(() =>
      expect(ambience.setPlaying).toHaveBeenLastCalledWith(true)
    );
    fireEvent.click(button("Sound"));
    expect(button("Sound").getAttribute("aria-pressed")).toBe("false");
    await waitFor(() =>
      expect(ambience.setPlaying).toHaveBeenLastCalledWith(false)
    );
  });

  it("keeps the last choice when the user clicks twice before the engine loads", async () => {
    vi.stubGlobal("AudioContext", FakeAudioContext);
    setup();
    fireEvent.click(button("Sound"));
    fireEvent.click(button("Sound"));
    await waitFor(() => expect(ambience.setPlaying).toHaveBeenCalledTimes(2));
    expect(ambience.setPlaying).not.toHaveBeenCalledWith(true);
    expect(button("Sound").getAttribute("aria-pressed")).toBe("false");
  });

  it("leaves the sound off when the browser has no Web Audio", async () => {
    vi.stubGlobal("AudioContext", undefined);
    setup();
    fireEvent.click(button("Sound"));
    expect(button("Sound").getAttribute("aria-pressed")).toBe("false");
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(ambience.setPlaying).not.toHaveBeenCalled();
  });

  it("disposes the engine when the HUD unmounts", async () => {
    vi.stubGlobal("AudioContext", FakeAudioContext);
    setup();
    fireEvent.click(button("Sound"));
    await waitFor(() => expect(ambience.setPlaying).toHaveBeenCalled());
    cleanup();
    await waitFor(() => expect(ambience.dispose).toHaveBeenCalledTimes(1));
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
