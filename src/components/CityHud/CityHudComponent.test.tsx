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

const ambience = vi.hoisted(() => ({
  setPlaying: vi.fn(),
  dispose: vi.fn(),
  fails: false,
  channels: [] as unknown[],
}));
vi.mock("@/lib/sound/createAmbience", () => ({
  createAmbience: (_ctx: unknown, options: { channel?: unknown }) => {
    ambience.channels.push(options.channel);
    if (ambience.fails) throw new Error("chunk failed");
    return ambience;
  },
}));

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1";
const MAC =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15";

function setDevice(userAgent: string, maxTouchPoints: number) {
  Object.defineProperty(navigator, "userAgent", {
    configurable: true,
    get: () => userAgent,
  });
  Object.defineProperty(navigator, "maxTouchPoints", {
    configurable: true,
    get: () => maxTouchPoints,
  });
}

function spyMedia() {
  const play = vi
    .spyOn(HTMLMediaElement.prototype, "play")
    .mockResolvedValue(undefined);
  const pause = vi
    .spyOn(HTMLMediaElement.prototype, "pause")
    .mockReturnValue(undefined);
  return { play, pause };
}

const contexts: FakeAudioContext[] = [];
class FakeAudioContext {
  resume = vi.fn(async () => {});
  close = vi.fn(async () => {});
  constructor() {
    contexts.push(this);
  }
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
    ambience.fails = false;
    ambience.channels.length = 0;
    contexts.length = 0;
    vi.restoreAllMocks();
    for (const key of ["userAgent", "maxTouchPoints"]) {
      Reflect.deleteProperty(navigator, key);
    }
  });

  it.each([
    ["an iPhone", IPHONE, 5],
    ["an iPad that reports a Mac user agent", MAC, 5],
  ])(
    "plays a silent media loop inside the click on %s",
    async (_name, userAgent, touchPoints) => {
      vi.stubGlobal("AudioContext", FakeAudioContext);
      setDevice(userAgent, touchPoints);
      const { play } = spyMedia();
      setup();
      fireEvent.click(button("Sound"));
      expect(play).toHaveBeenCalledTimes(1);
      const audio = play.mock.contexts[0] as HTMLAudioElement;
      expect(audio.src).toMatch(/\/sound\/silence\.wav$/);
      expect(audio.loop).toBe(true);
      await waitFor(() => expect(ambience.channels).toEqual([audio]));
      fireEvent.click(button("Sound"));
      fireEvent.click(button("Sound"));
      expect(play).toHaveBeenCalledTimes(2);
      expect(play.mock.contexts[1]).toBe(audio);
    }
  );

  it("keeps the sound on when the media loop fails to play", async () => {
    vi.stubGlobal("AudioContext", FakeAudioContext);
    setDevice(IPHONE, 5);
    // A plain function: a spy handles the promise it returns, which would hide the rejection.
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = () =>
      Promise.reject(new Error("NotSupportedError"));
    try {
      setup();
      fireEvent.click(button("Sound"));
      await waitFor(() =>
        expect(ambience.setPlaying).toHaveBeenLastCalledWith(true)
      );
      expect(button("Sound").getAttribute("aria-pressed")).toBe("true");
    } finally {
      HTMLMediaElement.prototype.play = play;
    }
  });

  it("pauses the media loop when the HUD unmounts before the engine fails to load", async () => {
    vi.stubGlobal("AudioContext", FakeAudioContext);
    setDevice(IPHONE, 5);
    const { pause } = spyMedia();
    ambience.fails = true;
    setup();
    fireEvent.click(button("Sound"));
    cleanup();
    await waitFor(() => expect(contexts[0].close).toHaveBeenCalledTimes(1));
    expect(pause).toHaveBeenCalledTimes(1);
  });

  it("plays no media loop on a desktop Mac", async () => {
    vi.stubGlobal("AudioContext", FakeAudioContext);
    setDevice(MAC, 0);
    const { play } = spyMedia();
    setup();
    fireEvent.click(button("Sound"));
    await waitFor(() => expect(ambience.channels).toEqual([undefined]));
    expect(play).not.toHaveBeenCalled();
  });

  it("pauses the media loop when the engine fails to load", async () => {
    vi.stubGlobal("AudioContext", FakeAudioContext);
    setDevice(IPHONE, 5);
    const { pause } = spyMedia();
    ambience.fails = true;
    setup();
    fireEvent.click(button("Sound"));
    await waitFor(() => expect(pause).toHaveBeenCalledTimes(1));
    expect(button("Sound").getAttribute("aria-pressed")).toBe("false");
  });

  it("closes the context and turns the button off when the engine fails to load", async () => {
    vi.stubGlobal("AudioContext", FakeAudioContext);
    ambience.fails = true;
    setup();
    fireEvent.click(button("Sound"));
    fireEvent.click(button("Sound"));
    fireEvent.click(button("Sound"));
    await waitFor(() => expect(contexts[0].close).toHaveBeenCalledTimes(1));
    expect(button("Sound").getAttribute("aria-pressed")).toBe("false");
    ambience.fails = false;
    fireEvent.click(button("Sound"));
    expect(contexts).toHaveLength(2);
    await waitFor(() =>
      expect(ambience.setPlaying).toHaveBeenLastCalledWith(true)
    );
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
