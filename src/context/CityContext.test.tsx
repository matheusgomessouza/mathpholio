/**
 * @vitest-environment jsdom
 */
import { act, renderHook } from "@testing-library/react";
import { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { cityPalettes } from "@/variables/data";
import { CityProvider, idleCityApi, useCity } from "./CityContext";

const wrapper = ({ children }: { children: ReactNode }) => (
  <CityProvider>{children}</CityProvider>
);

describe("CityContext", () => {
  it("lets sections call the city before it exists", () => {
    const { result } = renderHook(() => useCity(), { wrapper });
    expect(result.current.api).toBe(idleCityApi);
    expect(() => result.current.api.pulse()).not.toThrow();
  });

  it("writes the palette accents on the root element", () => {
    const { result } = renderHook(() => useCity(), { wrapper });
    act(() => result.current.setPalette(1));
    const root = document.documentElement.style;
    expect(root.getPropertyValue("--a1")).toBe(cityPalettes[1].a1);
    expect(root.getPropertyValue("--a2")).toBe(cityPalettes[1].a2);
    expect(root.getPropertyValue("--a3")).toBe(cityPalettes[1].a3);
  });

  it("passes state to a registered city", () => {
    const { result } = renderHook(() => useCity(), { wrapper });
    const city = { ...idleCityApi, setRain: vi.fn(), setPalette: vi.fn() };
    act(() => result.current.setApi(city));
    act(() => result.current.setRain(false));
    expect(city.setRain).toHaveBeenLastCalledWith(false);
    act(() => result.current.setPalette(2));
    expect(city.setPalette).toHaveBeenLastCalledWith(2);
  });

  it("keeps setApi stable when the api changes", () => {
    const { result } = renderHook(() => useCity(), { wrapper });
    const first = result.current.setApi;
    act(() => result.current.setApi({ ...idleCityApi }));
    expect(result.current.setApi).toBe(first);
  });

  it("refuses to run outside the provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useCity())).toThrow(/CityProvider/);
  });
});
