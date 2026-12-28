import type {
  BootContent,
  CareerContent,
  CityBillboard,
  CityPalette,
  ContactContent,
  HeaderContent,
  HeroContent,
  HudContent,
  Job,
  Project,
  SectionHead,
  StackContent,
  StackGroup,
  Stat,
  TerminalCommand,
  TerminalContent,
} from "@/types/interfaces";

// Every string below is ported from docs/redesign/prototype.html. Change copy here, never in a component.

const cvUrl = "https://mathpholio.vercel.app/api/download";

export const header: HeaderContent = {
  logo: "Mathpholio!",
  navLabel: "Sections",
  nav: [
    { label: "Projects", href: "#work" },
    { label: "Career", href: "#career" },
    { label: "Stack", href: "#stack" },
    { label: "Terminal", href: "#terminal" },
    { label: "Contact", href: "#contact" },
  ],
};

export const boot: BootContent = {
  skip: "Click or press any key to skip",
  lines: [
    { text: "NEO-SP GRID // node 0451 online" },
    { text: "Loading city mesh ......... ", ok: "ok" },
    { text: "Syncing rain shaders ...... ", ok: "ok" },
    { text: "Decrypting case files ..... ", ok: "ok" },
    { text: "Welcome, visitor." },
  ],
};

export const hero: HeroContent = {
  status: "Open to remote frontend and full-stack roles",
  name: "Matheus Souza",
  lede: [
    "Senior full-stack engineer, 6+ years. I build ",
    { strong: "the web app" },
    ", ",
    { strong: "the mobile app" },
    " and ",
    { strong: "the API" },
    " that keeps them in sync, with React, Next.js, React Native, Node.js and Python.",
  ],
  ctas: [
    { label: "Open case files", href: "#work" },
    { label: "Use the terminal", href: "#terminal", ghost: true },
  ],
  kana: "マテウス・ソウザ",
  scrollCue: "Scroll to fly through the city",
};

export const caseFilesHead: SectionHead = {
  title: "Case files",
  lead: "Products I've built and run myself, all live. Move your pointer over a file to inspect it.",
};

export const projects: Array<Project> = [
  {
    file: "File CMC-01",
    badge: "Open source",
    title: "Community Cares",
    description:
      "An open-source network that helps people in need find community support near them, like food, shelter and care. People suggest places, moderators approve them, and everyone finds them on a live map.",
    tags: [
      "Next.js",
      "React Native",
      "Expo",
      "Node.js",
      "Express",
      "PostgreSQL",
      "AWS S3",
      "GCP",
      "OAuth",
    ],
    link: {
      label: "Open Community Cares",
      href: "https://community-cares-web.vercel.app/",
    },
    visual: {
      kind: "map",
      label: "Illustrated map with glowing pins for support locations",
    },
    featured: true,
    surfaces: {
      label: "Community Cares parts",
      tabs: [
        {
          label: "Website",
          text: "A public Next.js site that explains the project and lists support locations.",
        },
        {
          label: "Mobile app",
          text: "An Expo app with an interactive map, so people can find help near them from their phone.",
        },
        {
          label: "Admin panel",
          text: "An admin panel where moderators approve or reject the locations people submit.",
        },
        {
          label: "Backend",
          text: "A Node.js and Express API on Render, with PostgreSQL on Aiven, photo uploads in AWS S3, OAuth sign-in and secrets kept in GCP Secret Manager.",
        },
      ],
    },
  },
  {
    file: "File FLU-02",
    badge: "In production",
    title: "Flui",
    description:
      "Operations and task management SaaS. Each organization gets an isolated tenant with Owner and Admin roles, Free, Pro and Institutional plans billed through Stripe, and an optional AI assistant. Built from zero to production.",
    tags: ["FastAPI", "React", "PostgreSQL", "Stripe"],
    link: { label: "Open Flui", href: "https://flui-gestao.vercel.app/" },
    visual: {
      kind: "tenants",
      label: "Diagram: three organizations, each in its own isolated tenant",
      tenants: [
        { name: "Org A", roles: "Owner, Admin" },
        { name: "Org B", roles: "Owner, Admin" },
        { name: "Org C", roles: "Owner, Admin" },
      ],
    },
  },
  {
    file: "File MMJ-03",
    badge: "Live",
    title: "My Money Journey",
    description:
      "Personal finance web app for organizing money and tracking goals, with Stripe subscriptions and a customer billing portal.",
    tags: ["FastAPI", "React", "Stripe"],
    link: {
      label: "Open My Money Journey",
      href: "https://mmjourney.vercel.app/",
    },
    visual: {
      kind: "envelopes",
      label:
        "Envelope split example: Essentials 50 percent, Lifestyle 30 percent, Savings 20 percent",
      envelopes: [
        { name: "Essentials", share: "50%", width: "100%", accent: "a2" },
        { name: "Lifestyle", share: "30%", width: "60%", accent: "a1" },
        { name: "Savings", share: "20%", width: "40%", accent: "a3" },
      ],
    },
  },
];

export const career: CareerContent = {
  head: {
    title: "Career log",
    lead: "Six years of shipping production software for fintech, retail payments, enterprise clients, e-commerce, EdTech and B2B SaaS.",
  },
  filtersLabel: "Filter roles by area",
  filtersIntro: "Show experience in",
  filters: [
    { key: "all", label: "All" },
    { key: "frontend", label: "Frontend" },
    { key: "mobile", label: "Mobile" },
    { key: "backend", label: "Backend" },
    { key: "architecture", label: "Architecture" },
    { key: "leadership", label: "Leadership" },
  ],
  earlierTitle: "Earlier roles",
};

export const stats: Array<Stat> = [
  { value: "6+", label: "years shipping to production" },
  { value: "Millions", label: "of consumers on Lock&Unlock at Serasa" },
  { value: "4 in 6", label: "B2B SaaS MVPs in six months at Marvee" },
  { value: "Solo", label: "mobile engineer on an enterprise app at Cognizant" },
];

export const jobs: Array<Job> = [
  {
    co: "Marvee",
    role: "Senior Software Engineer",
    when: "Apr 2026 to Oct 2026",
    where: "Blumenau, Brazil",
    about:
      "B2B SaaS financial management and ERP platform for small and medium businesses across Brazil.",
    head: "Shipped four B2B SaaS products in six months, on one shared monorepo",
    pts: [
      "Delivered internal chat, recruiting, HR administration and people-and-culture MVPs in a Turborepo monorepo with shared TypeScript packages.",
      "Architected a WebSocket module in NestJS and Redis that replaced external chat tools with native real-time messaging and live ERP alerts.",
      "Enforced strict tenant isolation and RBAC across 24/7 ERP workflows, with tuned PostgreSQL and DrizzleORM queries.",
      "Removed duplicate API calls and full-page reloads on high-traffic dashboards, guarded by Vitest and Playwright.",
    ],
    signals: [
      "Architecture",
      "Multi-tenancy",
      "Real-time systems",
      "Delivery speed",
    ],
    stack: [
      "NestJS",
      "Next.js",
      "PostgreSQL",
      "Redis",
      "WebSockets",
      "TanStack Query",
      "Playwright",
    ],
    tags: ["frontend", "backend", "architecture", "leadership"],
  },
  {
    co: "Crimson Education",
    role: "Capstone Project Advisor and CS Tutor",
    when: "Dec 2024 to now",
    where: "Auckland, New Zealand (remote, part-time)",
    about:
      "Global EdTech consultancy that supports international students with technical mentorship.",
    now: true,
    head: "Mentoring computer science students to ship full-stack apps from scratch",
    pts: [
      "Coaches students through React, TypeScript, Node.js, Express, MySQL and Prisma capstones.",
      "Fixes tight coupling and API security gaps by teaching layered architecture, clean code and CORS policies.",
      "Runs GitHub PR reviews, CI/CD and multi-service deploys on Vercel, Render and Aiven.",
    ],
    signals: ["Mentoring", "Code review", "Architecture"],
    stack: ["React", "TypeScript", "Express", "MySQL", "Prisma", "CI/CD"],
    tags: ["frontend", "backend", "architecture", "leadership"],
  },
  {
    co: "Linx",
    role: "Software Engineer",
    when: "Dec 2024 to Mar 2025",
    where: "Blumenau, Brazil",
    about:
      "Leading Brazilian retail management software and enterprise POS payments provider across Latin America.",
    head: "Built in-person card payments for iOS and Android Smart POS terminals",
    pts: [
      "Built React Native and TypeScript payment features bridged to native Kotlin and Java modules.",
      "Prevented transaction desync during high-volume checkouts with predictable Axios and Redux-Saga flows against backend REST contracts.",
      "Cut release turnaround with Styled-Components libraries and automated Azure DevOps pipelines.",
    ],
    signals: ["Payments", "Native integration", "CI/CD"],
    stack: [
      "React Native",
      "TypeScript",
      "Kotlin",
      "Java",
      "Redux-Saga",
      "Azure DevOps",
    ],
    tags: ["mobile", "frontend"],
  },
  {
    co: "Cognizant",
    role: "Software Engineer",
    when: "Apr 2022 to Jun 2024",
    where: "São Paulo, Brazil",
    about:
      "Global IT consulting firm delivering enterprise web and mobile platforms for large corporate clients.",
    head: "Sole mobile engineer on an enterprise app, from discovery to both app stores",
    pts: [
      "Owned continuous iOS and Android releases of a crop science app with React Native, Expo EAS and Azure DevOps.",
      "Architected multi-tenant, white-label React and Redux apps and a design system grounded in Domain-Driven Design.",
      "Built fast large-dataset pagination over consolidated enterprise data feeds.",
      "Sped up incident response with automated Datadog alerts, Jest and Testing Library.",
    ],
    signals: [
      "Sole ownership",
      "Design system",
      "Domain-Driven Design",
      "Observability",
    ],
    stack: [
      "React Native",
      "Expo EAS",
      "React",
      "Redux",
      "TypeScript",
      "Datadog",
    ],
    tags: ["mobile", "frontend", "architecture", "leadership"],
  },
  {
    co: "Serasa",
    role: "Software Engineer",
    when: "Jul 2021 to Feb 2022",
    where: "Blumenau, Brazil",
    about:
      "Brazil's largest credit bureau and consumer financial platform, an Experian company serving tens of millions of users.",
    head: "Delivered Lock&Unlock, the credit protection feature used by millions of consumers",
    pts: [
      "Built asynchronous flows and micro-frontends in React, Angular, Redux-Saga and TypeScript.",
      "Prevented data exposure and broken account views during partial API outages with validation and error boundaries.",
      "Standardized Figma-to-React delivery across squads with shared libraries and Jenkins pipelines.",
    ],
    signals: ["Scale", "Security", "Micro-frontends"],
    stack: ["React", "Angular", "TypeScript", "Redux-Saga", "Jest", "Jenkins"],
    tags: ["frontend", "architecture"],
  },
  {
    co: "Prospecta Digital",
    role: "Software Engineer",
    when: "Aug 2020 to May 2021",
    where: "São José do Rio Preto, Brazil",
    about:
      "Digital commerce agency running high-traffic stores and ERP integrations.",
    early: true,
    head: "Faster stores with better Core Web Vitals and checkout conversion",
    pts: [
      "Built real-time Bling! ERP integrations that removed inventory mismatches, with WCAG 2.0 compliant components.",
    ],
    signals: ["Performance", "Integrations"],
    stack: ["JavaScript", "WordPress", "Tray", "Lighthouse"],
    tags: ["frontend"],
  },
  {
    co: "W3midia",
    role: "Software Engineer",
    when: "Jun to Jul 2020",
    where: "São José do Rio Preto, Brazil",
    about: "Boutique agency building custom websites and CMS platforms.",
    early: true,
    head: "CMS templates that let editors publish without a developer",
    pts: [
      "Improved mobile responsiveness and cross-browser stability across client sites.",
    ],
    signals: ["CMS"],
    stack: ["WordPress", "PHP", "JavaScript"],
    tags: ["frontend", "backend"],
  },
];

export const stack: StackContent = {
  head: {
    title: "Stack",
    lead: "Eight areas, from interface to infrastructure, grouped the way my CV groups them.",
  },
  hint: "Select any tool below to see where I've used it.",
  toolsUnit: "tools",
};

export const stackGroups: Array<StackGroup> = [
  {
    name: "Frontend",
    tools: [
      {
        name: "React",
        note: "Every role since Serasa, plus Flui, My Money Journey and Marvee dashboards.",
      },
      {
        name: "Next.js",
        note: "Marvee products and the Community Cares website.",
      },
      {
        name: "TypeScript",
        note: "Default language since 2021, web and mobile.",
      },
      {
        name: "Redux-Saga",
        note: "Async credit flows at Serasa and payment flows at Linx.",
      },
      {
        name: "TanStack Query",
        note: "Removed duplicate API calls on Marvee dashboards.",
      },
      {
        name: "React Hook Form and Zod",
        note: "Typed, validated forms across Marvee products.",
      },
      {
        name: "TailwindCSS",
        note: "Styling for recent product work.",
      },
      {
        name: "WCAG",
        note: "Accessible components since the Prospecta Digital e-commerce work.",
      },
    ],
  },
  {
    name: "Mobile",
    tools: [
      {
        name: "React Native",
        note: "Linx Smart POS payments, the Cognizant crop science app and Community Cares.",
      },
      {
        name: "Expo EAS",
        note: "Shipped Cognizant releases to the App Store and Google Play as the sole mobile engineer.",
      },
      {
        name: "Kotlin and Java",
        note: "Native POS payment modules bridged into React Native at Linx.",
      },
      {
        name: "Styled-Components",
        note: "Shared UI libraries for the Linx mobile app.",
      },
    ],
  },
  {
    name: "Backend",
    tools: [
      {
        name: "Node.js",
        note: "APIs since Serasa, from Express services to NestJS platforms.",
      },
      {
        name: "NestJS",
        note: "Multi-tenant ERP services and a WebSocket module at Marvee.",
      },
      {
        name: "Express",
        note: "The Community Cares API and Crimson student capstones.",
      },
      {
        name: "Python and FastAPI",
        note: "The Flui and My Money Journey backends.",
      },
      {
        name: "WebSockets",
        note: "Real-time messaging and live ERP alerts at Marvee.",
      },
      {
        name: "REST and GraphQL",
        note: "API contracts across every role.",
      },
      {
        name: "OAuth and JWT",
        note: "Sign-in for Flui, My Money Journey and Community Cares.",
      },
      {
        name: "Stripe",
        note: "Subscriptions, plans and billing portals in Flui and My Money Journey.",
      },
    ],
  },
  {
    name: "Databases",
    tools: [
      {
        name: "PostgreSQL",
        note: "Flui, My Money Journey, Marvee and Community Cares.",
      },
      {
        name: "Redis",
        note: "Caching and real-time fan-out at Marvee.",
      },
      {
        name: "MySQL",
        note: "Crimson capstone projects.",
      },
      {
        name: "MongoDB",
        note: "Document stores, locally in Docker or on Atlas.",
      },
      {
        name: "DrizzleORM",
        note: "Query layer for Marvee multi-tenant services.",
      },
      {
        name: "PrismaORM",
        note: "Taught and used in Crimson capstones.",
      },
      {
        name: "SQLAlchemy",
        note: "ORM behind Flui and My Money Journey.",
      },
    ],
  },
  {
    name: "Cloud",
    tools: [
      {
        name: "AWS",
        note: "Lambda, API Gateway and S3; S3 stores Community Cares uploads.",
      },
      {
        name: "GCP",
        note: "Cloud Run and Secret Manager; Community Cares keeps its secrets there.",
      },
      {
        name: "Vercel",
        note: "Frontends for Flui, My Money Journey and Community Cares.",
      },
      {
        name: "Render",
        note: "Hosts the Flui, My Money Journey and Community Cares APIs.",
      },
      {
        name: "Aiven",
        note: "Managed PostgreSQL for Community Cares.",
      },
      {
        name: "Docker",
        note: "Containerized local setups and workflows since Cognizant.",
      },
    ],
  },
  {
    name: "DevOps",
    tools: [
      {
        name: "GitHub Actions",
        note: "CI/CD for Flui and My Money Journey.",
      },
      {
        name: "Azure DevOps",
        note: "Mobile pipelines at Cognizant and Linx.",
      },
      {
        name: "Jenkins",
        note: "Automated releases with Bitbucket at Serasa.",
      },
      {
        name: "Turborepo",
        note: "The Marvee monorepo with shared TypeScript packages.",
      },
      {
        name: "Linux",
        note: "Day-to-day development and server work.",
      },
    ],
  },
  {
    name: "Testing and monitoring",
    tools: [
      {
        name: "Jest",
        note: "Unit and functional tests at Serasa, Cognizant and Linx.",
      },
      {
        name: "Vitest",
        note: "Unit tests at Marvee.",
      },
      {
        name: "Playwright",
        note: "End-to-end tests guarding Marvee dashboards.",
      },
      {
        name: "Supertest",
        note: "API tests for Node.js services.",
      },
      {
        name: "TDD",
        note: "Tests first on new modules.",
      },
      {
        name: "Datadog",
        note: "Custom alerts and dashboards at Cognizant.",
      },
      {
        name: "Sentry",
        note: "Error tracking for Flui and My Money Journey.",
      },
      {
        name: "UptimeRobot",
        note: "Uptime checks for Flui and My Money Journey.",
      },
    ],
  },
  {
    name: "Architecture and AI",
    tools: [
      {
        name: "System design",
        note: "Multi-tenant SaaS from data model to deploy.",
      },
      {
        name: "Clean Architecture",
        note: "Layered controllers, services and repositories, also taught at Crimson.",
      },
      {
        name: "Domain-Driven Design",
        note: "Design system and white-label apps at Cognizant.",
      },
      {
        name: "Micro-frontends",
        note: "The Lock&Unlock feature at Serasa.",
      },
      {
        name: "BFF",
        note: "Backend-for-frontend layers that shape APIs per client.",
      },
      {
        name: "LLM integration",
        note: "OpenRouter API with structured outputs and deterministic fallbacks; the Flui AI assistant.",
      },
      {
        name: "Agentic workflows",
        note: "Claude Code, OpenCode CLI and MCP in daily development.",
      },
    ],
  },
];

export const terminal: TerminalContent = {
  head: {
    title: "Terminal",
    lead: "Talk to the site directly. Some commands change the city behind this page.",
  },
  user: "matheus@neo-sp",
  path: ":~",
  hint: "type help",
  inputLabel: "Terminal command",
  placeholder: "help",
  prompt: ">",
  welcome: [
    { text: "NEO-SP GRID", tone: "w" },
    " // connection secured. Type ",
    { text: "help", tone: "c" },
    " to begin.",
  ],
  helpTitle: "Commands:",
  quick: ["help", "whoami", "projects", "neon", "warp", "flash"],
  rainOn: "Rain on.",
  rainOff: "Rain off.",
  palettePrefix: "Palette: ",
  unknownPrefix: "Unknown command: ",
  unknownSuffix: " Type help.",
};

export const terminalCommands: Array<TerminalCommand> = [
  { name: "help" },
  {
    name: "whoami",
    summary: "who runs this node",
    output: [
      "Matheus Souza. Senior full-stack engineer, 6+ years.\nReact, Next.js, React Native, Node.js, Python.\nLast role: Senior Software Engineer at Marvee.\nOpen to remote full-stack roles.",
    ],
  },
  {
    name: "projects",
    summary: "list case files",
    output: [
      'CMC-01  Community Cares    open-source support map\nFLU-02  Flui               multi-tenant operations SaaS\nMMJ-03  My Money Journey   personal finance SaaS\n\nScroll up to "Case files" to inspect them.',
    ],
  },
  { name: "career", summary: "list roles" },
  { name: "stack", summary: "list tools" },
  {
    name: "contact",
    summary: "how to reach me",
    output: [
      "Use the form at the bottom of the page, or:\nEmail: matheuscoworking@outlook.com\nGitHub: github.com/matheusgomessouza\nLinkedIn: linkedin.com/in/matheus-gomes-de-souza",
    ],
  },
  {
    name: "cv",
    summary: "download my CV",
    output: [
      "Your CV link: ",
      { text: "mathpholio.vercel.app/api/download", href: cvUrl },
    ],
  },
  { name: "rain", summary: "toggle the rain" },
  { name: "neon", summary: "switch the city palette" },
  { name: "warp", summary: "jump forward", output: ["Engaging warp."] },
  { name: "flash", summary: "lightning strike", output: ["Lightning strike."] },
  { name: "clear", summary: "clear the screen" },
  {
    name: "sudo",
    output: [{ text: "Permission denied.", tone: "e" }, " Nice try."],
  },
];

export const contact: ContactContent = {
  title: "Hiring, or have a product to ship?",
  lead: "Send me a message and I'll reply within a couple of days.",
  email: "matheuscoworking@outlook.com",
  links: [
    { label: "GitHub", href: "https://www.github.com/matheusgomessouza" },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/matheus-gomes-de-souza",
    },
    { label: "Download CV", href: cvUrl },
  ],
  linkMark: "↗",
  fields: {
    name: "Name",
    email: "Email",
    company: "Company",
    optional: "(optional)",
    topic: "What's it about?",
    message: "Message",
  },
  topics: ["A full-time role", "A freelance project", "Something else"],
  submit: "Send message",
  // The prototype only drafts a mailto link; these three states are the live site's existing EmailJS copy.
  sending: "Sending",
  sent: "Message sent.",
  failed: "Error on sending message, please try again.",
  needsOne: " needs a valid value.",
  needsMany: " need a valid value.",
  fine: [
    "Based in Brazil, working remotely",
    "Built with Next.js and Three.js",
  ],
};

export const hud: HudContent = {
  label: "City controls",
  rain: "Rain",
  neon: "Neon",
  warp: "Warp",
  motion: "Motion",
  sound: "Sound",
};

export const cityBillboard: CityBillboard = {
  title: "マテウス",
  subtitle: "full-stack systems",
};

export const cityPalettes: Array<CityPalette> = [
  {
    name: "magenta",
    a1: "#ff2e88",
    a2: "#2ef2ff",
    a3: "#ffb547",
    fog: 0x1c0832,
  },
  { name: "amber", a1: "#ff8a1f", a2: "#29f0c8", a3: "#ffe066", fog: 0x221006 },
  {
    name: "violet",
    a1: "#a45bff",
    a2: "#b8ff3d",
    a3: "#ff5fd2",
    fog: 0x110630,
  },
];
