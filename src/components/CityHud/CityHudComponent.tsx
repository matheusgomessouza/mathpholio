"use client";

import { useCity } from "@/context/CityContext";
import { cityPalettes, hud } from "@/variables/data";
import styles from "./CityHud.module.css";

export function CityHudComponent() {
  const { palette, rain, motion, api, setPalette, setRain, setMotion } =
    useCity();
  return (
    <div
      className={`${styles.hud} panel`}
      data-spec="hud"
      role="group"
      aria-label={hud.label}
    >
      <button type="button" aria-pressed={rain} onClick={() => setRain(!rain)}>
        {hud.rain}
      </button>
      <button
        type="button"
        onClick={() => setPalette((palette + 1) % cityPalettes.length)}
      >
        {hud.neon}
      </button>
      <button type="button" onClick={() => api.warp()}>
        {hud.warp}
      </button>
      <button
        type="button"
        aria-pressed={motion}
        onClick={() => setMotion(!motion)}
      >
        {hud.motion}
      </button>
    </div>
  );
}
