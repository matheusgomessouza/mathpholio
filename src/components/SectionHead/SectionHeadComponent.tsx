import type { SectionHead } from "@/types/interfaces";

export function SectionHeadComponent({ head }: { head: SectionHead }) {
  return (
    <div className="sec-head">
      <h2>{head.title}</h2>
      <p>{head.lead}</p>
    </div>
  );
}
