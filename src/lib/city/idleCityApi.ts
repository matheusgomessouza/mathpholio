import type { CityApi } from "@/types/interfaces";

const noop = () => {};

/** Used until the city mounts, and for good when WebGL is unavailable. */
export const idleCityApi: CityApi = {
  pulse: noop,
  flash: noop,
  warp: noop,
  setPalette: noop,
  setRain: noop,
  setMotion: noop,
  dispose: noop,
};
