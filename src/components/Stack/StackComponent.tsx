import { stack } from "@/variables/data";

export function StackComponent() {
  return (
    <section id="stack" data-spec="stack">
      <div className="wrap">
        <h2>{stack.head.title}</h2>
        <p data-spec-sticky>{stack.hint}</p>
      </div>
    </section>
  );
}
