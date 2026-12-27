import styles from "./GlitchHeading.module.css";

export function GlitchHeadingComponent({ text }: { text: string }) {
  return (
    <h1 className={styles.glitch} data-text={text}>
      {text}
    </h1>
  );
}
