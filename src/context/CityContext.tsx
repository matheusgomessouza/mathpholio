"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { idleCityApi } from "@/lib/city/idleCityApi";
import type { CityApi } from "@/types/interfaces";
import { cityPalettes } from "@/variables/data";

export { idleCityApi };

interface CityContextValue {
  palette: number;
  rain: boolean;
  motion: boolean;
  api: CityApi;
  setPalette: (index: number) => void;
  setRain: (on: boolean) => void;
  setMotion: (on: boolean) => void;
  setApi: (api: CityApi | null) => void;
}

const CityContext = createContext<CityContextValue | null>(null);

export function CityProvider({ children }: { children: ReactNode }) {
  const reduce = usePrefersReducedMotion();
  const [palette, setPalette] = useState(0);
  const [rain, setRain] = useState(true);
  const [motion, setMotion] = useState(!reduce);
  // As in the prototype, the Motion control follows the system setting whenever that setting changes.
  // React adjusts the state during the render that sees the change, so no effect renders twice.
  const [reduceSeen, setReduceSeen] = useState(reduce);
  if (reduceSeen !== reduce) {
    setReduceSeen(reduce);
    setMotion(!reduce);
  }
  const [api, setApi] = useState<CityApi>(idleCityApi);
  // Stable, so the city can register itself from an effect without re-running that effect.
  const registerApi = useCallback(
    (next: CityApi | null) => setApi(next ?? idleCityApi),
    []
  );

  useEffect(() => {
    const colours = cityPalettes[palette];
    const root = document.documentElement.style;
    root.setProperty("--a1", colours.a1);
    root.setProperty("--a2", colours.a2);
    root.setProperty("--a3", colours.a3);
    api.setPalette(palette);
  }, [palette, api]);

  useEffect(() => api.setRain(rain), [rain, api]);
  useEffect(() => api.setMotion(motion), [motion, api]);

  const value = useMemo<CityContextValue>(
    () => ({
      palette,
      rain,
      motion,
      api,
      setPalette,
      setRain,
      setMotion,
      setApi: registerApi,
    }),
    [palette, rain, motion, api, registerApi]
  );

  return <CityContext.Provider value={value}>{children}</CityContext.Provider>;
}

export function useCity() {
  const value = useContext(CityContext);
  if (!value) throw new Error("useCity must be used inside CityProvider");
  return value;
}
