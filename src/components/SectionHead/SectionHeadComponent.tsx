"use client";

import { useRef } from "react";
import { useScramble } from "@/hooks/useScramble";
import type { SectionHead } from "@/types/interfaces";

export function SectionHeadComponent({ head }: { head: SectionHead }) {
  const title = useRef<HTMLHeadingElement>(null);
  useScramble(title, { onView: true });
  return (
    <div className="sec-head">
      <h2 ref={title}>{head.title}</h2>
      <p>{head.lead}</p>
    </div>
  );
}
