import { GlitchHeadingComponent } from "@/components/GlitchHeading/GlitchHeadingComponent";
import { hero } from "@/variables/data";
import styles from "./Hero.module.css";

export function HeroComponent() {
  return (
    <section className={styles.hero} data-spec="hero">
      <div className="wrap">
        <div className={styles.copy}>
          <span className={styles.status}>
            <i />
            {hero.status}
          </span>
          <GlitchHeadingComponent text={hero.name} />
          <p className={styles.lede}>
            {hero.lede.map((part, index) =>
              typeof part === "string" ? part : <b key={index}>{part.strong}</b>
            )}
          </p>
          <div className="ctas">
            {hero.ctas.map((cta) => (
              <a
                key={cta.href}
                className={cta.ghost ? "btn ghost" : "btn"}
                href={cta.href}
              >
                {cta.label}
              </a>
            ))}
          </div>
        </div>
        <div className={styles.kana} aria-hidden="true">
          {hero.kana}
        </div>
      </div>
      <div className={styles.scrollcue} aria-hidden="true">
        {hero.scrollCue}
        <span />
      </div>
    </section>
  );
}
