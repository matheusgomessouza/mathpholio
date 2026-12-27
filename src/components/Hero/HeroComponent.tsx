import { hero } from "@/variables/data";

export function HeroComponent() {
  return (
    <section data-spec="hero">
      <div className="wrap">
        <h1>{hero.name}</h1>
      </div>
    </section>
  );
}
