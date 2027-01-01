/**
 * @vitest-environment jsdom
 */
import * as THREE from "three";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cityBillboard, cityPalettes } from "@/variables/data";
import { createCity } from "./createCity";

const renderers: Array<FakeRenderer> = [];
let webglFails = false;

class FakeRenderer {
  outputColorSpace = "";
  setPixelRatio = vi.fn();
  setSize = vi.fn();
  render = vi.fn();
  dispose = vi.fn();
  constructor() {
    if (webglFails) throw new Error("Error creating WebGL context.");
    renderers.push(this);
  }
}

vi.mock("three", async (importOriginal) => ({
  ...(await importOriginal<typeof import("three")>()),
  // A function and not an arrow: since vitest 4, the code calls the mock with `new`. The function
  // also reads FakeRenderer at call time, after this hoisted factory.
  WebGLRenderer: vi.fn(function () {
    return new FakeRenderer();
  }),
}));

const fillText = vi.fn();
const frames = new Map<number, FrameRequestCallback>();
let nextFrame = 1;

function runFrame() {
  const pending = [...frames.values()];
  frames.clear();
  pending.forEach((cb) => cb(performance.now()));
  return pending.length;
}

function start() {
  const flash = document.createElement("div");
  const api = createCity(document.createElement("canvas"), {
    palettes: cityPalettes,
    billboard: cityBillboard,
    displayFont: "'Chakra Petch'",
    flash,
  });
  runFrame();
  const scene = renderers[0].render.mock.calls[0][0] as THREE.Scene;
  return { api, flash, scene };
}

function find<T extends THREE.Object3D>(
  scene: THREE.Scene,
  test: (o: THREE.Object3D) => boolean
) {
  const found: Array<T> = [];
  scene.traverse((o) => test(o) && found.push(o as T));
  return found;
}

describe("createCity", () => {
  beforeEach(() => {
    renderers.length = 0;
    frames.clear();
    webglFails = false;
    fillText.mockReset();
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      frames.set(nextFrame, cb);
      return nextFrame++;
    });
    vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
      () =>
        ({
          fillRect: () => {},
          strokeRect: () => {},
          clearRect: () => {},
          fillText,
        } as unknown as CanvasRenderingContext2D)
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.body.className = "";
  });

  it("builds the desktop scene with the prototype's counts and linear output", () => {
    const { scene } = start();
    const [buildings] = find<THREE.InstancedMesh>(
      scene,
      (o) => o instanceof THREE.InstancedMesh
    );
    expect(buildings.count).toBe(1400);
    const [rain] = find<THREE.LineSegments>(
      scene,
      (o) => o instanceof THREE.LineSegments && !(o instanceof THREE.GridHelper)
    );
    expect(rain.geometry.getAttribute("position").count).toBe(4200 * 2);
    expect(renderers[0].outputColorSpace).toBe(THREE.LinearSRGBColorSpace);
    expect(fillText).toHaveBeenCalledWith(cityBillboard.title, 256, 130);
  });

  it("uses the phone counts and pixel-ratio cap below 700px", () => {
    vi.stubGlobal("innerWidth", 390);
    vi.stubGlobal("devicePixelRatio", 3);
    const { scene } = start();
    const [buildings] = find<THREE.InstancedMesh>(
      scene,
      (o) => o instanceof THREE.InstancedMesh
    );
    expect(buildings.count).toBe(700);
    const [traffic] = find<THREE.Points>(
      scene,
      (o) => o instanceof THREE.Points
    );
    expect(traffic.geometry.getAttribute("position").count).toBe(90);
    expect(renderers[0].setPixelRatio).toHaveBeenCalledWith(1.25);
  });

  it("recolours the scene and the billboard when the palette changes", () => {
    const { api, scene } = start();
    fillText.mockClear();
    api.setPalette(1);
    const amber = cityPalettes[1];
    const hex = (c: THREE.Color) => `#${c.getHexString()}`;
    const [grid] = find<THREE.GridHelper>(
      scene,
      (o) => o instanceof THREE.GridHelper
    );
    expect(hex(grid.material.color)).toBe(amber.a1);
    const [traffic] = find<THREE.Points>(
      scene,
      (o) => o instanceof THREE.Points
    );
    expect(hex((traffic.material as THREE.PointsMaterial).color)).toBe(
      amber.a3
    );
    expect((scene.fog as THREE.FogExp2).color.getHex()).toBe(amber.fog);
    const signColours = new Set(
      find<THREE.Mesh>(
        scene,
        (o) =>
          o instanceof THREE.Mesh &&
          o.geometry instanceof THREE.PlaneGeometry &&
          !(o.material as THREE.MeshBasicMaterial).map &&
          (o.material as THREE.MeshBasicMaterial).blending ===
            THREE.AdditiveBlending
      ).map((s) => hex((s.material as THREE.MeshBasicMaterial).color))
    );
    expect(
      [...signColours].every((c) => [amber.a1, amber.a2, amber.a3].includes(c))
    ).toBe(true);
    expect(fillText).toHaveBeenCalledWith(cityBillboard.title, 256, 130);
  });

  it("frees every geometry, material, texture and the renderer on dispose", () => {
    const { api, scene } = start();
    const freed = new Set<unknown>();
    const owned = new Set<THREE.EventDispatcher<{ dispose: object }>>();
    scene.traverse((o) => {
      const { geometry, material } = o as THREE.Mesh;
      if (geometry) owned.add(geometry);
      (Array.isArray(material) ? material : material ? [material] : []).forEach(
        (mat) => {
          owned.add(mat);
          const map = (mat as THREE.MeshBasicMaterial).map;
          if (map) owned.add(map);
        }
      );
    });
    owned.forEach((item) =>
      item.addEventListener("dispose", () => freed.add(item))
    );
    const removed = vi.spyOn(window, "removeEventListener");
    expect(frames.size).toBe(1);
    api.dispose();
    expect(frames.size).toBe(0);
    expect(freed.size).toBe(owned.size);
    expect(renderers[0].dispose).toHaveBeenCalled();
    expect(removed.mock.calls.map(([type]) => type)).toEqual(
      expect.arrayContaining(["resize", "pointermove", "scroll"])
    );
    window.dispatchEvent(new Event("scroll"));
    expect(frames.size).toBe(0);
  });

  it("draws one still frame per scroll while motion is off, and ignores warp and flash", () => {
    const { api, flash } = start();
    api.setMotion(false);
    runFrame();
    expect(runFrame()).toBe(0);
    window.dispatchEvent(new Event("scroll"));
    expect(runFrame()).toBe(1);
    expect(runFrame()).toBe(0);
    api.flash();
    expect(flash.style.opacity).toBe("");
    api.setMotion(true);
    api.flash();
    expect(flash.style.opacity).toBe("0.18");
  });

  it("stops while the tab is hidden", () => {
    start();
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    runFrame();
    expect(runFrame()).toBe(0);
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: false,
    });
    document.dispatchEvent(new Event("visibilitychange"));
    expect(runFrame()).toBe(1);
  });

  it("falls back to the CSS city when WebGL is unavailable", () => {
    webglFails = true;
    const api = createCity(document.createElement("canvas"), {
      palettes: cityPalettes,
      billboard: cityBillboard,
      displayFont: "sans-serif",
    });
    expect(document.body.classList.contains("no3d")).toBe(true);
    expect(() => {
      api.pulse();
      api.warp();
      api.flash();
      api.setPalette(2);
    }).not.toThrow();
    api.dispose();
    expect(document.body.classList.contains("no3d")).toBe(false);
  });
});
