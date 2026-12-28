"use client";

import { useRef } from "react";
import { useScramble } from "@/hooks/useScramble";
import type { LinkItem } from "@/types/interfaces";
import { header } from "@/variables/data";
import styles from "./Header.module.css";

function NavLink({ link }: { link: LinkItem }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const scramble = useScramble(ref);
  return (
    <a ref={ref} href={link.href} onMouseEnter={scramble}>
      {link.label}
    </a>
  );
}

export function HeaderComponent() {
  return (
    <header className={styles.header} data-spec="header">
      <div className="wrap">
        <a className={styles.logo} href="#top">
          <i />
          {header.logo}
        </a>
        <nav className={styles.nav} aria-label={header.navLabel}>
          {header.nav.map((link) => (
            <NavLink key={link.href} link={link} />
          ))}
        </nav>
      </div>
    </header>
  );
}
