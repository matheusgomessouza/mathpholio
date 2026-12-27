"use client";

import { ReactNode, useRef, useState } from "react";
import { SectionHeadComponent } from "@/components/SectionHead/SectionHeadComponent";
import { useTilt } from "@/hooks/useTilt";
import type {
  Project,
  ProjectSurfaces,
  ProjectVisual,
} from "@/types/interfaces";
import { caseFilesHead, projects } from "@/variables/data";
import styles from "./CaseFiles.module.css";

const PINS = [
  [110, 105],
  [250, 70],
  [185, 185],
  [320, 150],
  [60, 210],
];

function MapArt() {
  const circles = PINS.map(([cx, cy]) => (
    <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6" />
  ));
  return (
    <svg
      viewBox="0 0 400 260"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeOpacity=".35" fill="none" strokeWidth="2">
        <path d="M0 70 L140 90 L260 60 L400 80" />
        <path d="M0 190 L120 170 L240 200 L400 175" />
        <path d="M90 0 L110 120 L80 260" />
        <path d="M230 0 L250 130 L280 260" />
        <path d="M330 0 L320 260" />
      </g>
      <g stroke="currentColor" strokeOpacity=".14" fill="none">
        <path d="M0 130 H400" />
        <path d="M170 0 V260" />
        <path d="M40 0 L60 260" />
        <path d="M0 30 L400 40" />
        <path d="M0 235 L400 225" />
      </g>
      <g className={styles.pins}>{circles}</g>
      <g className={styles.rings} fill="none" strokeWidth="2">
        {circles}
      </g>
    </svg>
  );
}

function Visual({ visual }: { visual: ProjectVisual }) {
  if (visual.kind === "map")
    return (
      <div
        className={`${styles.holo} ${styles.map}`}
        role="img"
        aria-label={visual.label}
      >
        <MapArt />
      </div>
    );
  if (visual.kind === "tenants")
    return (
      <div
        className={`${styles.holo} ${styles.tenants}`}
        role="img"
        aria-label={visual.label}
      >
        {visual.tenants.map((tenant) => (
          <div key={tenant.name}>
            <b>{tenant.name}</b>
            <span>{tenant.roles}</span>
          </div>
        ))}
      </div>
    );
  return (
    <div className={styles.holo} role="img" aria-label={visual.label}>
      <div className={styles.envs}>
        {visual.envelopes.flatMap((envelope) => {
          const accent = `var(--${envelope.accent})`;
          return [
            <div key={`${envelope.name}-label`}>
              {envelope.name}
              <b>{envelope.share}</b>
            </div>,
            <span
              key={`${envelope.name}-bar`}
              style={
                envelope.accent === "a2"
                  ? { width: envelope.width }
                  : {
                      width: envelope.width,
                      background: accent,
                      boxShadow: `0 0 12px ${accent}`,
                    }
              }
            />,
          ];
        })}
      </div>
    </div>
  );
}

function Surfaces({ surfaces }: { surfaces: ProjectSurfaces }) {
  const [active, setActive] = useState(0);
  return (
    <>
      <div className={styles.surfaces} role="group" aria-label={surfaces.label}>
        {surfaces.tabs.map((tab, index) => (
          <button
            key={tab.label}
            type="button"
            aria-pressed={index === active}
            onClick={() => setActive(index)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <p className={styles.surf} aria-live="polite">
        {surfaces.tabs[active].text}
      </p>
    </>
  );
}

function Card({ project }: { project: Project }) {
  const ref = useRef<HTMLElement>(null);
  const tilt = useTilt(ref);
  const id = (
    <div className={styles.id}>
      <span>{project.file}</span>
      <b>{project.badge}</b>
    </div>
  );
  const tags = (
    <div className={styles.tags}>
      {project.tags.map((tag) => (
        <span key={tag}>{tag}</span>
      ))}
    </div>
  );

  let body: ReactNode;
  if (project.featured) {
    body = (
      <>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {id}
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          {project.surfaces && <Surfaces surfaces={project.surfaces} />}
          {tags}
          <div className="ctas">
            <a className="btn" href={project.link.href}>
              {project.link.label}
            </a>
          </div>
        </div>
        <Visual visual={project.visual} />
      </>
    );
  } else {
    body = (
      <>
        {id}
        <Visual visual={project.visual} />
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        {tags}
        <a href={project.link.href}>{project.link.label}</a>
      </>
    );
  }

  const classes = [
    styles.card,
    "panel",
    project.featured && styles.feature,
    project.featured && styles.cc,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article ref={ref} className={classes} {...tilt}>
      {body}
    </article>
  );
}

export function CaseFilesComponent() {
  return (
    <section className="sec" id="work" data-spec="work">
      <div className="wrap">
        <SectionHeadComponent head={caseFilesHead} />
        <div className={styles.cards}>
          {projects.map((project) => (
            <Card key={project.title} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
