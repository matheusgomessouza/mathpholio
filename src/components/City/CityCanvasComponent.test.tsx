/**
 * @vitest-environment jsdom
 */
import { cleanup, render } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CityProvider, idleCityApi, useCity } from "@/context/CityContext";
import type { CityApi } from "@/types/interfaces";
import { CityCanvasComponent } from "./CityCanvasComponent";

const city = { ...idleCityApi, dispose: vi.fn(), pulse: vi.fn() };
const createCity = vi.hoisted(() => vi.fn());
vi.mock("@/lib/city/createCity", () => ({ createCity }));

let current: CityApi = idleCityApi;
function Spy() {
  const { api } = useCity();
  useEffect(() => {
    current = api;
  }, [api]);
  return null;
}

describe("CityCanvasComponent", () => {
  afterEach(cleanup);

  it("registers the city while mounted and frees it on unmount", () => {
    createCity.mockReturnValue(city);
    const { container, unmount } = render(
      <CityProvider>
        <CityCanvasComponent />
        <Spy />
      </CityProvider>
    );
    const canvas = container.querySelector("canvas#city");
    expect(canvas?.getAttribute("data-spec")).toBe("city");
    expect(canvas?.getAttribute("aria-hidden")).toBe("true");
    expect(createCity.mock.calls[0][0]).toBe(canvas);
    expect(current).toBe(city);
    unmount();
    expect(city.dispose).toHaveBeenCalledTimes(1);
  });
});
