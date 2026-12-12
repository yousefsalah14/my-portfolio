import styles from "@/styles/portfolio.module.css";

const paths = {
  download: "M12 3v11m-4-4 4 4 4-4M5 16v3a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3",
  external: "M7 17 17 7M8 7h9v9",
  email: "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm-1 2 9 6 9-6",
  whatsapp: "M21 11.8a8.8 8.8 0 0 1-12.6 7.9L4 20.8l1-4.1a8.8 8.8 0 1 1 16-4.9ZM9.5 8l-.7 1a1 1 0 0 0-.1.9 9.8 9.8 0 0 0 5.3 5.3 1 1 0 0 0 .9-.1l.9-.7M9.5 8l1 1.5m5.3 4.9-1.5-1",
  github: "M9 19c-3.8 1.2-4-2-6-2.5M15 22v-3.1a2.7 2.7 0 0 0-.8-2.1c2.7-.3 5.5-1.3 5.5-6a4.7 4.7 0 0 0-1.2-3.2 4.4 4.4 0 0 0-.1-3.3s-1-.3-3.4 1.2a12 12 0 0 0-6 0C6.6 4 5.6 4.3 5.6 4.3a4.4 4.4 0 0 0-.1 3.3 4.7 4.7 0 0 0-1.2 3.3c0 4.6 2.8 5.6 5.5 5.9a2.7 2.7 0 0 0-.8 2.1V22",
  linkedin: "M3 9h4v11H3zM5 6h.01M11 20V9h4v2a3.4 3.4 0 0 1 6 2.3V20h-4v-6a1 1 0 0 0-2 0v6Z",
  phone: "m7 3 3 5-2 1.7a13 13 0 0 0 6.3 6.3L16 14l5 3v2a2 2 0 0 1-2.2 2C10.6 20.2 3.8 13.4 3 5.2A2 2 0 0 1 5 3Z",
  link: "M10 13.5a4 4 0 0 0 5.7 0l3.3-3.3a4 4 0 0 0-5.7-5.7l-1.8 1.8m2.5 4.2a4 4 0 0 0-5.7 0L5 13.8a4 4 0 0 0 5.7 5.7l1.8-1.8",
  replay: "M3 12a9 9 0 1 1 2.6 6.4M3 6v6h6",
  down: "M12 5v14m-5-5 5 5 5-5",
  up: "M12 19V5m-5 5 5-5 5 5",
  chevron: "m6 9 6 6 6-6",
  left: "M19 12H5m7 7-7-7 7-7",
  right: "M5 12h14m-7-7 7 7-7 7",
  play: "m8 5 11 7-11 7z",
  pause: "M9 5v14M15 5v14",
  close: "m6 6 12 12M6 18 18 6",
  menu: "M4 6h16M4 12h16M4 18h16",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  moon: "M21 13.2A9.1 9.1 0 0 1 10.8 3 9 9 0 1 0 21 13.2Z",
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  gallery: "M4 4h3v16H4zM10.5 4h3v16h-3zM17 4h3v16h-3z",
  image: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M16 9h.01",
  education: "m2 9 10-5 10 5-10 5-10-5Zm4 2v5c3 3 9 3 12 0v-5m4-2v7",
  volunteering: "M20.8 4.7a5.1 5.1 0 0 0-7.2 0L12 6.3l-1.6-1.6a5.1 5.1 0 1 0-7.2 7.2L12 21l8.8-9.1a5.1 5.1 0 0 0 0-7.2Z",
  award: "M8 3h8v6a4 4 0 0 1-8 0V3ZM8 5H4v1a4 4 0 0 0 4 4m8-5h4v1a4 4 0 0 1-4 4m-4 3v5m-4 3h8m-7 0v-3h6v3",
  judging: "m13 4 7 7-3 3-7-7zM11 8l-7 7 2 2 7-7m-9 11h12",
  application: "M3 4h18v16H3zM3 8h18M9 11l-3 3 3 3m6-6 3 3-3 3m-2-6-2 6",
  website: "M3 4h18v16H3zM3 8h18M6 11h6v6H6zM15 12h3m-3 4h3",
  dashboard: "M3 4h18v16H3zM3 8h18M7 17v-3m5 3v-5m5 5v-6",
  integration: "M3 9h6v6H3zM16 3h5v5h-5zm0 13h5v5h-5zM9 12h3m4-6.5h-4v13h4",
  server: "M3 4h18v6H3zm0 10h18v6H3zM7 7h.01M7 17h.01m4-10h6m-6 10h6",
  rightToLeft: "M6 5h14M10 9h10m-14 4h14m0 5H5m3-3-3 3 3 3",
  form: "M5 3h14v18H5zm4 5h6m-6 4h6m-6 4 1.5 1.5L14 14",
  spreadsheet: "M3 4h18v16H3zm0 5h18M3 14h18M9 9v11m6-11v11",
  bidirectional: "M4 8h16m-4-4 4 4-4 4m4 4H4m4-4-4 4 4 4",
  events: "M3 12h4l3-7 4 14 3-7h4",
  database: "M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0Zm0 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",
  responsive: "M3 5h16v9H3zM9 14v4m-3 0h6m3-1h6v5h-6z",
  language: "M3 6h11m-5-3v3m3 0c-1 5-4 8-9 10m2-7c1 3 4 6 7 7m2 5 4-10 4 10m-6-3h4",
  key: "M15 4a5 5 0 0 0-4.6 7L3 18.4V21h3v-3h3v-3l2.7-2.7A5 5 0 1 0 15 4Zm1 4h.01",
  access: "M12 3 4 6v5c0 5 3 8 8 10 5-2 8-5 8-10V6Zm-4 9 3 3 5-6",
  indexing: "M4 6h2m-2 6h2m-2 6h2m4-12h10m-10 6h6m-6 6h8",
  validate: "M8 12l3 3 5-6m5 3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  motion: "m10 5 10 7-10 7zM3 8h3m-4 4h4m-3 4h3",
  stack: "m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5",
  testing: "M9 3h6m-5 0v7l-6 8a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-8V3M7 16h10",
} as const;

export type ActionIconName = keyof typeof paths;

export function ActionIcon({ name, className = styles.actionIcon, size = 18 }: {
  name: ActionIconName;
  className?: string;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-directional={name === "left" || name === "right" ? "" : undefined}
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
