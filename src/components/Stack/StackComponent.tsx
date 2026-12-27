"use client";

import { useState } from "react";
import { SectionHeadComponent } from "@/components/SectionHead/SectionHeadComponent";
import { useCity } from "@/context/CityContext";
import { stack, stackGroups } from "@/variables/data";
import styles from "./Stack.module.css";

export function StackComponent() {
  const city = useCity();
  const [selected, setSelected] = useState<{ group: string; tool: string }>();

  const note = selected
    ? stackGroups
        .find((group) => group.name === selected.group)
        ?.tools.find((tool) => tool.name === selected.tool)?.note
    : undefined;

  function choose(group: string, tool: string) {
    setSelected({ group, tool });
    city.api.pulse();
  }

  return (
    <section className="sec" id="stack" data-spec="stack">
      <div className="wrap">
        <SectionHeadComponent head={stack.head} />
        <p
          className={`${styles.info} panel`}
          data-spec-sticky
          aria-live="polite"
        >
          {selected ? `${selected.tool}: ${note}` : stack.hint}
        </p>
        <div className={styles.stack}>
          {stackGroups.map((group) => (
            <div key={group.name} className={`${styles.layer} panel`}>
              <h3>
                {group.name}
                <small>
                  {group.tools.length} {stack.toolsUnit}
                </small>
              </h3>
              <div className={styles.chips}>
                {group.tools.map((tool) => (
                  <button
                    key={tool.name}
                    type="button"
                    aria-pressed={
                      selected?.group === group.name &&
                      selected.tool === tool.name
                    }
                    onClick={() => choose(group.name, tool.name)}
                  >
                    {tool.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
