"use client";

import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { boot } from "@/variables/data";
import styles from "./Boot.module.css";

export const BOOT_SEEN_KEY = "mathpholio:boot-seen";

/**
 * The boot screen types its lines, then fades out after 2.3 s, or at once on a click or key.
 * It shows once per session and never with reduced motion. It mounts on the client only, so
 * the server never sends an overlay that a reduced-motion visitor would see flash.
 */
export function BootComponent() {
  const reduce = usePrefersReducedMotion();
  const [active, setActive] = useState(false);
  const [shown, setShown] = useState(0);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (reduce || sessionStorage.getItem(BOOT_SEEN_KEY)) return;
    sessionStorage.setItem(BOOT_SEEN_KEY, "1");
    setActive(true);
  }, [reduce]);

  useEffect(() => {
    if (!active || gone) return;
    const end = () => setGone(true);
    const timers = boot.lines.map((_, i) =>
      window.setTimeout(() => setShown(i + 1), 220 + i * 300)
    );
    timers.push(window.setTimeout(end, 2300));
    window.addEventListener("keydown", end, { once: true });
    return () => {
      timers.forEach(window.clearTimeout);
      window.removeEventListener("keydown", end);
    };
  }, [active, gone]);

  if (!active) return null;

  return (
    <div
      className={`${styles.boot} ${gone ? styles.gone : ""}`}
      data-spec="boot"
      aria-hidden="true"
      onClick={() => setGone(true)}
    >
      <small>{boot.skip}</small>
      <div>
        {boot.lines.slice(0, shown).map((line) => (
          <div key={line.text}>
            {line.text}
            {line.ok && <span className={styles.ok}>{line.ok}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
