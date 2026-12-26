import styles from "@/styles/work-process.module.css";

function WindowFrame() {
  return (
    <g>
      <rect x="43" y="12" width="133" height="83" rx="4" fill="#102738" stroke="#65ead3" strokeWidth="2" />
      <path d="M44 24h131" stroke="#65ead3" />
      <path d="M50 17h3v3h-3z" fill="#ff8d76" />
      <path d="M56 17h3v3h-3z" fill="#ffd375" />
      <path d="M62 17h3v3h-3z" fill="#65ead3" />
    </g>
  );
}

function Journey() {
  return (
    <>
      <g fill="none" stroke="#548493" strokeWidth="2">
        <path d="M49 54H76V27H98M76 54v27h22M130 27h21v27h20m-41 27h21V54" />
        <path className={styles.route} d="M49 54H76V27H151V54H171" stroke="#6dfbe0" pathLength="1" />
      </g>
      <g className={styles.popup}>
        <path fill="#6dfbe0" d="M23 35h26v4h4v30h-4v4H23v-4h-4V39h4z" />
        <path fill="#102738" d="M31 43h10v11H31zM26 65v-6h4v-2h12v2h4v6z" />
        <path fill="#245064" d="M94 15h39v25H94zM94 69h39v25H94z" />
        <path fill="#6dfbe0" d="M94 15h39v5H94zM99 24h12v12H99zM115 25h13v3h-13zM115 31h9v2h-9z" />
        <path fill="#9cbccc" d="M94 69h39v5H94zM99 78h29v4H99zM99 86h19v3H99z" />
        <path fill="#ffc667" d="M175 38h21v4h5v25h-5v4h-21v-4h-5V42h5z" />
        <path fill="#102738" d="M176 54h4v4h4v-4h4v-4h4v-4h4v7h-4v4h-4v4h-4v3h-4v-3h-4z" />
      </g>
    </>
  );
}

function Interface() {
  return (
    <>
      <WindowFrame />
      <g className={styles.popup}>
        <path fill="#37b7af" d="M50 31h38v57H50z" />
        <path fill="#102738" d="M55 40h24v4H55zM55 50h19v4H55zM55 60h26v4H55z" />
        <path fill="#95e6e5" d="M97 32h70v6H97zM97 44h54v3H97zM97 51h64v3H97z" />
        <rect x="97" y="65" width="42" height="15" rx="2" fill="#ffc667" />
        <path fill="#102738" d="M106 71h24v3h-24z" />
      </g>
      <path className={styles.cursor} d="M124 73v24l6-6 5 9 6-3-5-9h10z" stroke="#08121c" fill="#ecffff" strokeWidth="2" />
    </>
  );
}

function Backend() {
  return (
    <>
      <path stroke="#427084" strokeWidth="2" d="M33 54h156" />
      <g className={styles.packet} fill="#ffd375"><path d="M61 51h6v6h-6zM141 51h6v6h-6z" /></g>
      <g stroke="#63ecd5" strokeWidth="2" fill="#0e3547">
        <rect x="12" y="26" width="44" height="56" rx="3" />
        <path d="M12 37h44M20 46h28v14H20zM20 68h17" />
        <rect x="86" y="21" width="48" height="19" rx="2" />
        <rect x="86" y="45" width="48" height="19" rx="2" />
        <rect x="86" y="69" width="48" height="19" rx="2" />
        <path d="M165 32v43c0 11 43 11 43 0V32M165 47c0 11 43 11 43 0M165 62c0 11 43 11 43 0" />
        <ellipse cx="186.5" cy="32" rx="21.5" ry="8" />
      </g>
      <path fill="#ffce76" d="M92 28h5v5h-5zM92 52h5v5h-5zM92 76h5v5h-5z" />
      <path fill="#6dfbe0" d="M105 29h22v3h-22zM105 53h22v3h-22zM105 77h22v3h-22z" />
    </>
  );
}

function Tests() {
  return (
    <>
      <WindowFrame />
      {[33, 53, 73].map((y) => (
        <g key={y} transform={`translate(57 ${y})`}>
          <path fill="#345368" d="M0 0h106v14H0z" />
          <path fill="#b3dce8" d="M6 5h43v4H6z" />
          <path className={styles.check} d="M85 6l5 5 9-10" fill="none" stroke="#65ffb9" strokeWidth="3" />
        </g>
      ))}
    </>
  );
}

function Launch() {
  return (
    <>
      <path fill="#d6fff4" d="M33 18h3v3h-3zM67 47h4v4h-4zM52 85h2v2h-2zM161 68h3v3h-3zM144 27h5v5h-5zM179 44h2v2h-2zM69 15h2v2h-2z" />
      <g className={styles.rocket}>
        <path fill="#ff8c56" d="M98 75h24v14h-5v8h-5v7h-4v-7h-5v-8h-5z" />
        <path fill="#fff39b" d="M104 77h12v12h-4v7h-4v-7h-4z" />
        <path fill="#26c4b4" d="M94 46h32v5h6v6h5v21h-6v-6h-7v7H96v-7h-7v6h-6V57h5v-6h6z" />
        <path fill="#ecfff8" d="M94 31h5V20h22v11h5v38H94z" />
        <path fill="#ff9671" d="M99 22v-7h5V9h4V5h4v4h4v6h5v7z" />
        <path fill="#1c5468" d="M103 31h14v4h3v13h-3v4h-14v-4h-3V35h3z" />
        <path fill="#68f5df" d="M105 36h10v11h-10z" />
      </g>
    </>
  );
}

const screens = [Journey, Interface, Backend, Tests, Launch];

export function ProcessScreen({ active }: { active: number }) {
  const Scene = screens[active];
  return (
    <svg key={active} viewBox="0 0 220 110" className={styles.display} aria-hidden="true" shapeRendering="crispEdges">
      {Scene && <Scene />}
    </svg>
  );
}
