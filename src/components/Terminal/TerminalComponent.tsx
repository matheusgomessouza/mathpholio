import { terminal } from "@/variables/data";

export function TerminalComponent() {
  return (
    <section id="terminal" data-spec="terminal">
      <div className="wrap">
        <h2>{terminal.head.title}</h2>
      </div>
    </section>
  );
}
