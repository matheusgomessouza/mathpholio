import { PointerEvent, RefObject } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/** The prototype's card tilt and glare. Touch and reduced motion get neither. */
export function useTilt<T extends HTMLElement>(ref: RefObject<T | null>) {
  const reduce = usePrefersReducedMotion();

  function onPointerMove(event: PointerEvent<T>) {
    const el = ref.current;
    if (!el || reduce || event.pointerType === "touch") return;
    const box = el.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    el.style.transform = `perspective(1000px) rotateX(${
      (0.5 - y) * 8
    }deg) rotateY(${(x - 0.5) * 10}deg)`;
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  }

  function onPointerLeave() {
    if (ref.current) ref.current.style.transform = "";
  }

  return { onPointerMove, onPointerLeave };
}
