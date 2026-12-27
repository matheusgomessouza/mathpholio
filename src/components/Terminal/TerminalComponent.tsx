"use client";

import {
  FormEvent,
  KeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { SectionHeadComponent } from "@/components/SectionHead/SectionHeadComponent";
import { useCity } from "@/context/CityContext";
import type { TermLine } from "@/types/interfaces";
import {
  cityPalettes,
  jobs,
  stackGroups,
  terminal,
  terminalCommands,
} from "@/variables/data";
import styles from "./Terminal.module.css";

const helpText = [
  terminal.helpTitle,
  ...terminalCommands
    .filter((command) => command.summary)
    .map((command) => `  ${command.name.padEnd(12)}${command.summary}`),
].join("\n");

const careerText = jobs
  .map((job) => `${job.when}  ${job.co}, ${job.role}\n  ${job.head}`)
  .join("\n");

const stackText = stackGroups
  .map(
    (group) =>
      `${group.name}\n  ${group.tools.map((tool) => tool.name).join(", ")}`
  )
  .join("\n");

function Line({ line }: { line: TermLine }) {
  return (
    <div>
      {line.map((part, index) => {
        if (typeof part === "string") return part;
        if ("href" in part)
          return (
            <a key={index} href={part.href}>
              {part.text}
            </a>
          );
        return (
          <span key={index} className={styles[part.tone]}>
            {part.text}
          </span>
        );
      })}
    </div>
  );
}

export function TerminalComponent() {
  const city = useCity();
  const inputId = useId();
  const outRef = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Array<TermLine>>([terminal.welcome]);
  const [value, setValue] = useState("");
  const history = useRef<Array<string>>([]);
  const cursor = useRef(0);

  useEffect(() => {
    const out = outRef.current;
    if (out) out.scrollTop = out.scrollHeight;
  }, [lines]);

  function reply(name: string, input: string): TermLine | null {
    switch (name) {
      case "help":
        return [helpText];
      case "career":
        return [careerText];
      case "stack":
        return [stackText];
      case "rain": {
        const next = !city.rain;
        city.setRain(next);
        return [next ? terminal.rainOn : terminal.rainOff];
      }
      case "neon": {
        const next = (city.palette + 1) % cityPalettes.length;
        city.setPalette(next);
        return [`${terminal.palettePrefix}${cityPalettes[next].name}.`];
      }
      case "warp":
        city.api.warp();
        break;
      case "flash":
        city.api.flash();
        city.api.pulse();
        break;
      case "clear":
        return null;
    }
    const command = terminalCommands.find((item) => item.name === name);
    if (command?.output) return command.output;
    return [
      { text: `${terminal.unknownPrefix}${input}.`, tone: "w" },
      terminal.unknownSuffix,
    ];
  }

  function run(raw: string) {
    const input = raw.trim().toLowerCase();
    if (!input) return;
    history.current.push(input);
    cursor.current = history.current.length;
    const echo: TermLine = [{ text: `> ${input}`, tone: "c" }];
    const result = reply(input.split(" ")[0], input);
    setLines((previous) =>
      result === null ? [] : [...previous, echo, result]
    );
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(value);
    setValue("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const past = history.current;
    if (event.key === "ArrowUp" && cursor.current > 0) {
      cursor.current -= 1;
      setValue(past[cursor.current]);
      event.preventDefault();
    }
    if (event.key === "ArrowDown") {
      cursor.current = Math.min(past.length, cursor.current + 1);
      setValue(past[cursor.current] ?? "");
    }
  }

  return (
    <section className="sec" id="terminal" data-spec="terminal">
      <div className="wrap">
        <SectionHeadComponent head={terminal.head} />
        <div className={`${styles.term} panel`}>
          <div className={styles.bar}>
            <span>
              <b>{terminal.user}</b>
              {terminal.path}
            </span>
            <span>{terminal.hint}</span>
          </div>
          <div
            ref={outRef}
            className={styles.out}
            role="log"
            aria-live="polite"
          >
            {lines.map((line, index) => (
              <Line key={index} line={line} />
            ))}
          </div>
          <div className={styles.quick}>
            {terminal.quick.map((name) => (
              <button key={name} type="button" onClick={() => run(name)}>
                {name}
              </button>
            ))}
          </div>
          <form onSubmit={onSubmit} autoComplete="off">
            <label htmlFor={inputId}>{terminal.prompt}</label>
            <input
              id={inputId}
              className={styles.cmd}
              aria-label={terminal.inputLabel}
              placeholder={terminal.placeholder}
              spellCheck={false}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              onKeyDown={onKeyDown}
            />
          </form>
        </div>
      </div>
    </section>
  );
}
