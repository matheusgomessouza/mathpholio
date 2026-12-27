import { career } from "@/variables/data";

export function CareerComponent() {
  return (
    <section id="career" data-spec="career">
      <div className="wrap">
        <h2>{career.head.title}</h2>
      </div>
    </section>
  );
}
