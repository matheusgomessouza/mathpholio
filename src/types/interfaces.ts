export interface LinkItem {
  label: string;
  href: string;
}

/** Text with emphasised runs, e.g. the hero lede's <b> segments. */
export type RichText = Array<string | { strong: string }>;

export type Tone = "c" | "w" | "e";

/** One terminal line: plain text, coloured runs (`c`, `w`, `e` classes) or a link. */
export type TermLine = Array<
  string | { text: string; tone: Tone } | { text: string; href: string }
>;

export interface HeaderContent {
  logo: string;
  navLabel: string;
  nav: Array<LinkItem>;
}

export interface BootLine {
  text: string;
  ok?: string;
}

export interface BootContent {
  skip: string;
  lines: Array<BootLine>;
}

export interface HeroContent {
  status: string;
  name: string;
  lede: RichText;
  ctas: Array<LinkItem & { ghost?: boolean }>;
  kana: string;
  scrollCue: string;
}

export interface SectionHead {
  title: string;
  lead: string;
}

export interface Tenant {
  name: string;
  roles: string;
}

export interface Envelope {
  name: string;
  share: string;
  width: string;
  accent: "a1" | "a2" | "a3";
}

export type ProjectVisual =
  | { kind: "map"; label: string }
  | { kind: "tenants"; label: string; tenants: Array<Tenant> }
  | { kind: "envelopes"; label: string; envelopes: Array<Envelope> };

export interface ProjectSurfaces {
  label: string;
  tabs: Array<{ label: string; text: string }>;
}

export interface Project {
  file: string;
  badge: string;
  title: string;
  description: string;
  tags: Array<string>;
  link: LinkItem;
  visual: ProjectVisual;
  featured?: boolean;
  surfaces?: ProjectSurfaces;
}

export interface Stat {
  value: string;
  label: string;
}

export type JobTag =
  | "frontend"
  | "mobile"
  | "backend"
  | "architecture"
  | "leadership";

export interface Job {
  co: string;
  role: string;
  when: string;
  where: string;
  about: string;
  head: string;
  pts: Array<string>;
  signals: Array<string>;
  stack: Array<string>;
  tags: Array<JobTag>;
  now?: boolean;
  early?: boolean;
}

export interface CareerContent {
  head: SectionHead;
  filtersLabel: string;
  filtersIntro: string;
  filters: Array<{ key: "all" | JobTag; label: string }>;
  earlierTitle: string;
}

export interface StackTool {
  name: string;
  note: string;
}

export interface StackGroup {
  name: string;
  tools: Array<StackTool>;
}

export interface StackContent {
  head: SectionHead;
  hint: string;
  toolsUnit: string;
}

export interface TerminalCommand {
  name: string;
  /** Shown in `help`; commands without one stay hidden. */
  summary?: string;
  /** Fixed reply; commands without one build their reply at run time. */
  output?: TermLine;
}

export interface TerminalContent {
  head: SectionHead;
  user: string;
  path: string;
  hint: string;
  inputLabel: string;
  placeholder: string;
  prompt: string;
  welcome: TermLine;
  helpTitle: string;
  quick: Array<string>;
  rainOn: string;
  rainOff: string;
  palettePrefix: string;
  unknownPrefix: string;
  unknownSuffix: string;
}

export interface ContactContent {
  title: string;
  lead: string;
  email: string;
  links: Array<LinkItem>;
  linkMark: string;
  fields: {
    name: string;
    email: string;
    company: string;
    optional: string;
    topic: string;
    message: string;
  };
  topics: Array<string>;
  submit: string;
  sending: string;
  sent: string;
  failed: string;
  needsOne: string;
  needsMany: string;
  fine: Array<string>;
}

export interface CityPalette {
  name: string;
  a1: string;
  a2: string;
  a3: string;
  fog: number;
}

export interface CityBillboard {
  title: string;
  subtitle: string;
}

export interface HudContent {
  label: string;
  rain: string;
  neon: string;
  warp: string;
  motion: string;
  sound: string;
}

export interface CityApi {
  pulse: () => void;
  flash: () => void;
  warp: () => void;
  setPalette: (index: number) => void;
  setRain: (on: boolean) => void;
  setMotion: (on: boolean) => void;
  dispose: () => void;
}

export type ContactFormProps = {
  name: string;
  email: string;
  company: string;
  topic: string;
  message: string;
};
