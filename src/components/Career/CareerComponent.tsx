"use client";

import { useRef, useState } from "react";
import { SectionHeadComponent } from "@/components/SectionHead/SectionHeadComponent";
import { useCity } from "@/context/CityContext";
import { useScramble } from "@/hooks/useScramble";
import type { Job, Stat } from "@/types/interfaces";
import { career, jobs, stats } from "@/variables/data";
import styles from "./Career.module.css";

type FilterKey = (typeof career.filters)[number]["key"];

function StatCard({ stat }: { stat: Stat }) {
  const value = useRef<HTMLElement>(null);
  useScramble(value, { onView: true });
  return (
    <div className={`${styles.stat} panel`}>
      <b ref={value}>{stat.value}</b>
      <span>{stat.label}</span>
    </div>
  );
}

function Dossier({ job, dim }: { job: Job; dim: boolean }) {
  const classes = [
    styles.dos,
    "panel",
    job.now && styles.now,
    dim && styles.dim,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <article className={classes} data-tags={job.tags.join(" ")}>
      <div className={styles.meta}>
        <span className={styles.when}>{job.when}</span>
        <span className={styles.co}>{job.co}</span>
        <span className={styles.role}>{job.role}</span>
        <span className={styles.where}>{job.where}</span>
        <p className={styles.about}>{job.about}</p>
      </div>
      <div className={styles.body}>
        <h3>{job.head}</h3>
        <ul>
          {job.pts.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <div className={styles.row2}>
          {job.signals.map((signal) => (
            <em key={signal}>{signal}</em>
          ))}
          {job.stack.map((tool) => (
            <i key={tool}>{tool}</i>
          ))}
        </div>
      </div>
    </article>
  );
}

export function CareerComponent() {
  const city = useCity();
  const [filter, setFilter] = useState<FilterKey>("all");
  const dims = (job: Job) =>
    filter !== "all" && !job.tags.some((tag) => tag === filter);

  function choose(key: FilterKey) {
    setFilter(key);
    city.api.pulse();
  }

  return (
    <section className="sec" id="career" data-spec="career">
      <div className="wrap">
        <SectionHeadComponent head={career.head} />
        <div className={styles.stats}>
          {stats.map((stat) => (
            <StatCard key={stat.value} stat={stat} />
          ))}
        </div>
        <div
          className={styles.filters}
          role="group"
          aria-label={career.filtersLabel}
        >
          <span>{career.filtersIntro}</span>
          {career.filters.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={filter === item.key}
              onClick={() => choose(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className={styles.dossiers}>
          {jobs
            .filter((job) => !job.early)
            .map((job) => (
              <Dossier key={job.co} job={job} dim={dims(job)} />
            ))}
        </div>
        <p className={styles.earlierTitle}>{career.earlierTitle}</p>
        <div className={styles.earlier}>
          {jobs
            .filter((job) => job.early)
            .map((job) => (
              <Dossier key={job.co} job={job} dim={dims(job)} />
            ))}
        </div>
      </div>
    </section>
  );
}
