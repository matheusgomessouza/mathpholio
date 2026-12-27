"use client";

import { useEffect, useRef } from "react";
import { useCity } from "@/context/CityContext";
import { createCity } from "@/lib/city/createCity";
import { cityBillboard, cityPalettes } from "@/variables/data";
import styles from "./City.module.css";

export function CityCanvasComponent() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const { setApi } = useCity();

  useEffect(() => {
    if (!canvas.current) return;
    const api = createCity(canvas.current, {
      palettes: cityPalettes,
      billboard: cityBillboard,
      displayFont:
        getComputedStyle(document.documentElement)
          .getPropertyValue("--font-display")
          .trim() || "sans-serif",
      flash: flash.current,
    });
    setApi(api);
    return () => {
      setApi(null);
      api.dispose();
    };
  }, [setApi]);

  return (
    <>
      <div ref={flash} className={styles.flash} />
      <canvas ref={canvas} id="city" data-spec="city" aria-hidden="true" />
    </>
  );
}
