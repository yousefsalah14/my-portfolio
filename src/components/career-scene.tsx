import Image from "next/image";
import styles from "@/styles/career.module.css";

// Small pixel silhouettes in the sky above each stop.
const symbols: Record<string, string> = {
  "digitas-me": "M0 7h2V5h2V3h3v3H5v2H3v2h2v2h2v3H4v-2H2v-2H0zM9 17v-5h2V6h2V1h3v6h-2v6h-2v4zM18 3h3v2h2v2h2v4h-2v2h-2v2h-3v-3h2v-2h2V8h-2V6h-2z",
  stayexpo: "M0 10h6V8h4L4 2h4l9 4h5V4h6v3h-3v2h-6l-5 9h-4l2-7H8v2H2L0 6h2l3 4z",
  "shift-up-solutions": "M3 10h5V5h5V0h4v5h5v5h5v4h-6v-3h-5V8h-2v3H9v3H3zM12 13h6v6h-6z",
  armstrong: "M3 12V8h6V5h3V2h5V0h8v7h-2v4h-3v3h-4v5h-5v-4H8v-3zM16 5v4h4V5zM1 16h5v3H1z",
  evaaz: "M0 5h5V3h5V1h7v2h5v2h5v3h-5v2h-5v2h-7v-2H5V8H2v7H0zM6 12h4v2h7v-2h4v5H6z",
  ischool: "M0 7h2V3h3V1h15v2h3v4h2v10h-5v-2h-3v-2H8v2H5v2H0zM5 5v2H3v2h2v2h2V9h2V7H7V5zM14 8v3h3V8zM18 5v3h3V5z",
  "elsewedy-electric-internship": "M12 0h9l-5 7h6L8 20l3-9H5z",
};

export function CareerScene({ role, logo, character }: { role: string; logo?: string; character: string }) {
  return (
    <div className={styles.scene} aria-hidden="true">
      <div key={role} className={styles.sky}>
        <div className={styles.sun} />
        <svg viewBox="0 0 300 132" fill="currentColor" shapeRendering="crispEdges" focusable="false">
          <defs>
            <pattern id="office-lights" width="14" height="16" patternUnits="userSpaceOnUse">
              <path fill="var(--horizon)" d="M2 1h2v2H2zM6 1h2v2H6zM10 6h2v2h-2zM2 11h2v2H2z" opacity=".48" />
              <path fill="var(--sun)" d="M10 1h2v2h-2zM6 11h2v2H6z" opacity=".9" />
            </pattern>
            <path id="city-blocks" d="M0 118V81h22v10h10V65h13v4h6v25h11V84h14v19h9V90h5v-4h11v4h4v9h10V82h16v11h13V74h14v10h4v15h16V78h9v-4h9v30h8V87h12V62h19v23h9v14h10V71h12V50h5v-5h11v5h4v35h7V68h7v50Z" />
          </defs>
          <g fill="#fff9e4">
            <path d="M32 15h1v1h-1zM40 34h1v1h-1zM73 9h1v1h-1zM98 24h1v1h-1zM135 37h1v1h-1zM150 12h1v1h-1zM197 8h1v1h-1zM209 24h1v1h-1zM234 18h1v1h-1zM267 10h1v1h-1zM290 35h1v1h-1z" />
            <path d="M52 21h2v-2h1v2h2v1h-2v2h-1v-2h-2zM118 14h2v-2h1v2h2v1h-2v2h-1v-2h-2zM184 32h2v-2h1v2h2v1h-2v2h-1v-2h-2zM253 24h2v-2h1v2h2v1h-2v2h-1v-2h-2z" />
          </g>
          <g fill="var(--glow)" opacity=".52">
            <path d="M0 48h29v-3h7v-4h16v4h8v3h14v2H0zM99 35h10v-2h9v-3h14v3h6v2h9v1H99zM188 20h14v-2h6v-3h11v3h6v2h10v1h-47zM248 42h14v-4h12v-5h13v3h8v3h5v4h-52z" />
            <path d="M54 56h39v2H54zM93 61h17v1H93zM118 51h32v2h-32zM230 29h15v1h-15zM261 47h18v1h-18z" />
          </g>
          <path d={symbols[role]} fill="var(--sun)" fillRule="evenodd" transform="translate(69 23) scale(.8)" />
          <path fill="var(--distant)" d="M0 101V70h16V54h8v7h11v18h14V60h6v-4h6v4h4v16h6v-5h12v13h13v-7h9v8h12v-9h5V62h5v-4h7v4h4v20h12V65h10v3h4v15h7V55h11v6h6v9h13V51h17v22h11v11h12V59h14V47h3v-5h6v5h5v22h11V54h20v50z" />
          <g className={styles.city}>
            <use href="#city-blocks" fill="var(--building)" />
            <use href="#city-blocks" fill="url(#office-lights)" />
            <path fill="#0a1424" d="M0 120v-17h29v-9h12v-5h2v5h6v10h20v7h22v-5h9v-5h2v5h8v-9h20v9h25v-4h18v6h38V98h28v10h21V95h8v-5h6v5h7V77h3V64h1v13h6v-5h9v48z" />
            <path fill="var(--glow)" d="M15 107h13v1H15zM40 98h6v1h-6zM115 101h12v2h-12zM179 104h4v1h-4zM263 98h9v1h-9zM270 101h5v1h-5zM285 83h6v2h-6zM275 32h2v13h-2z" />
            <path fill="#ff8171" d="M275 30h2v2h-2zM284 62h2v2h-2zM42 87h2v2h-2z" />
          </g>
        </svg>
      </div>
      <div className={styles.roof} />
      {logo && (
        <div className={styles.sign} key={logo}>
          <Image src={logo} alt="" width={112} height={112} loading="lazy" unoptimized />
        </div>
      )}
      <Image className={styles.character} src={character} alt="" width={320} height={480} loading="lazy" unoptimized />
    </div>
  );
}
