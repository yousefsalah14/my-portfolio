"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { portfolioPath, type Locale } from "@/lib/locale";
import { driveCopy, numberLabel, pickupsPerLeg, vehicles, type Vehicle, type Stop } from "./route";
import { points, type Reward } from "./traffic";
import { CircuitMap } from "./circuit-map";
import { ChallengeList, useChallenges } from "./challenges";
import { DriveControls, Icon } from "./drive-controls";
import type { Driver } from "./driver";
import styles from "./drive.module.css";

type Props = {
  locale: Locale;
  name: string;
  avatar: string;
  stops: Stop[];
  projects: { name: string; text: string; image?: string; href: string; label?: string }[];
  contacts: { label: string; url: string }[];
};
const bestScoreKey = "yousef-drive-best";

type Mode = "loading" | "ready" | "static" | "failed";
type Panel = "map" | "station" | "garage" | null;

export function Drive({ locale, name, avatar, stops, projects, contacts }: Props) {
  const copy = driveCopy[locale];
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Driver | null>(null);
  const dashboard = useRef<HTMLElement>(null);
  const speed = useRef<HTMLOutputElement>(null);
  const fractionRef = useRef(0);
  const progress = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ id: number; x: number; y: number } | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle>("racer");
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [muted, setMuted] = useState(false);
  const [boosted, setBoosted] = useState(false);
  const [atStation, setAtStation] = useState(false);
  const [showSidePanel, setShowSidePanel] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const resumeHere = useRef(false);
  const drivingBeforeGarage = useRef(false);
  const [mode, setMode] = useState<Mode>("loading");
  const [override, setOverride] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [showGoals, setShowGoals] = useState(false);
  const challenges = useChallenges(locale, stops);
  const report = challenges.report;
  const [current, setCurrent] = useState(0);
  const [racing, setRacing] = useState(false);
  const [project, setProject] = useState(0);
  const [collected, setCollected] = useState(0);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [crashScore, setCrashScore] = useState<number | null>(null);
  const [bonus, setBonus] = useState<Reward>();
  const [parked, setParked] = useState(false);
  const stop = stops[current];
  const work = projects[project];
  const home = portfolioPath(locale);
  const preview = atStation && !dismissed && !panel;
  const last = current === stops.length - 1;
  const ready = mode === "ready";

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(bestScoreKey));
      if (Number.isSafeInteger(saved) && saved > 0) setBest(saved);
    } catch {
      // Best scores also work in memory.
    }
  }, []);
  useEffect(() => {
    const high = Math.max(score, crashScore ?? 0);
    if (high <= best) return;
    setBest(high);
    try {
      localStorage.setItem(bestScoreKey, String(high));
    } catch {
      // Storage may be disabled.
    }
  }, [score, best, crashScore]);

  useEffect(() => {
    const wide = matchMedia("(min-width: 48rem) and (min-height: 541px)");
    const update = () => setShowSidePanel(wide.matches);
    update();
    wide.addEventListener("change", update);
    return () => wide.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const surface = canvas.current!;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let disposed = false;
    function unavailable() {
      if (disposed) return;
      engine.current?.dispose();
      engine.current = null;
      setMode("failed");
      setPanel("map");
    }
    async function load() {
      if (!override && (preference.matches || saveData)) {
        setMode("static");
        setPanel("map");
        return;
      }
      try {
        const { createDriver } = await import("./driver");
        if (disposed) return;
        engine.current = createDriver(surface, stops, locale, {
          progress: (index, fraction) => {
            fractionRef.current = fraction;
            const segment = progress.current?.children[index]?.firstElementChild as HTMLElement | null;
            if (segment) segment.style.transform = `scaleX(${fraction})`;
          },
          speed: (value) => {
            if (speed.current) speed.current.textContent = String(value);
          },
          driving(active) {
            setRacing(active);
            if (active) setCrashScore(null);
          },
          score(total, reason) {
            setScore(total);
            setBonus(reason);
            if (!total) setCrashScore(null);
          },
          crash(total) {
            swipe.current = null;
            setCrashScore(total);
          },
          audioBlocked: setAudioBlocked,
          challenge: report,
          collect: setCollected,
          boost: setBoosted,
          station(visible) {
            setAtStation(visible);
            if (!visible) setDismissed(false);
          },
          section(index) {
            setCurrent(index);
            setProject(0);
            setDismissed(false);
          },
        });
        let saved: Vehicle | undefined;
        try {
          const stored = localStorage.getItem("cairo-circuit-car");
          saved = vehicles.find((id) => id === stored);
        } catch {
          /* The garage also works without storage. */
        }
        if (saved) {
          engine.current.vehicle(saved);
          setVehicle(saved);
        }
        setMode("ready");
      } catch {
        unavailable();
      }
    }
    function pause() {
      swipe.current = null;
      engine.current?.pause();
    }
    function reduce() {
      if (!preference.matches) return;
      disposed = true;
      pause();
      engine.current?.dispose();
      engine.current = null;
      setOverride(false);
      setMode("static");
      setPanel("map");
    }
    function hide() {
      if (document.hidden) pause();
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause();
    });
    observer.observe(surface);
    surface.addEventListener("webglcontextlost", unavailable);
    window.addEventListener("blur", pause);
    window.addEventListener("pagehide", pause);
    document.addEventListener("visibilitychange", hide);
    preference.addEventListener("change", reduce);
    void load();
    return () => {
      disposed = true;
      observer.disconnect();
      surface.removeEventListener("webglcontextlost", unavailable);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("blur", pause);
      window.removeEventListener("pagehide", pause);
      preference.removeEventListener("change", reduce);
      engine.current?.dispose();
      engine.current = null;
    };
  }, [override, stops, locale, report]);

  useEffect(() => {
    if (ready) engine.current?.mute(muted);
  }, [ready, muted]);

  useEffect(() => {
    const popup = dialog.current!;
    if (panel) {
      setBonus(undefined);
      swipe.current = null;
      engine.current?.pause();
      if (!popup.open) popup.showModal();
      if (panel === "garage") engine.current?.previews(popup.querySelectorAll("canvas"));
      popup.scrollTop = 0;
      popup.querySelector("h2")?.focus({ preventScroll: true });
    } else if (popup.open) {
      setShowGoals(false);
      popup.close();
      dashboard.current?.focus({ preventScroll: true });
    }
  }, [panel, current, showGoals]);

  function openGarage() {
    drivingBeforeGarage.current = racing;
    setPanel("garage");
  }
  function switchCar(id: Vehicle) {
    engine.current?.vehicle(id);
    setVehicle(id);
    try {
      localStorage.setItem("cairo-circuit-car", id);
    } catch {
      /* Session only. */
    }
    closePanel();
  }
  function stopHere() {
    resumeHere.current = true;
    setParked(true);
    setDismissed(true);
    setProject(0);
    setPanel("station");
  }
  function leaveStation(start: boolean) {
    if (!resumeHere.current) return depart(last ? 0 : current + 1, start);
    resumeHere.current = false;
    setParked(false);
    setPanel(null);
    if (start) engine.current?.race();
  }
  function park(i: number) {
    resumeHere.current = false;
    engine.current?.seek(i, true);
    setParked(true);
    setCurrent(i);
    setProject(0);
    setPanel("station");
  }
  function depart(index: number, start = true) {
    resumeHere.current = false;
    setDismissed(false);
    engine.current?.seek(index);
    setParked(false);
    setCurrent(index);
    setPanel(null);
    if (start) engine.current?.race();
  }
  function closePanel() {
    if (!ready) {
      if (panel === "station") setPanel("map");
      else window.location.assign(home);
    } else if (panel === "station") {
      leaveStation(false);
    } else if (panel === "garage") {
      setPanel(null);
      if (drivingBeforeGarage.current) engine.current?.race();
    } else setPanel(parked ? "station" : null);
  }
  function steerSwipe(event: PointerEvent<HTMLCanvasElement>) {
    const start = swipe.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const range = Math.min(110, event.currentTarget.clientWidth * 0.2);
    engine.current?.steer(Math.abs(dx) > 7 ? dx / range : 0);
  }
  function releaseSwipe() {
    if (!swipe.current) return;
    swipe.current = null;
    engine.current?.steer(0);
  }
  const exit = (
    <a
      href={current === 0 && panel !== "station" ? home : stop.href}
      className={styles.exit}
      aria-label={copy.exit}
      title={copy.exit}
    >
      <Icon kind="exit" />
      <span>{copy.exit}</span>
    </a>
  );
  return (
    <main className={styles.game} ref={dashboard} tabIndex={-1} aria-label={copy.title}>
      <h1 className="sr-only">{copy.title}</h1>
      <canvas
        ref={canvas}
        aria-hidden="true"
        onPointerDown={(event) => {
          if (!event.isPrimary) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        }}
        onPointerMove={steerSwipe}
        onPointerUp={releaseSwipe}
        onLostPointerCapture={releaseSwipe}
        onPointerCancel={releaseSwipe}
      />
      <header className={styles.header}>
        <div className={styles.brand}>
          <img src={avatar} alt="" width={44} height={44} />
          <div>
            <b>{copy.title}</b>
            <span>{name}</span>
          </div>
        </div>
        <button
          aria-label={muted ? copy.unmute : copy.mute}
          title={muted ? copy.unmute : copy.mute}
          disabled={!ready}
          onClick={(event) => {
            engine.current?.mute(!muted);
            setMuted(!muted);
            if (event.detail) dashboard.current?.focus({ preventScroll: true });
          }}
        >
          <Icon kind={muted ? "silent" : "sound"} />
        </button>
        <button
          className={styles.garageButton}
          onClick={openGarage}
          disabled={!ready}
          title={copy.garage + " (G)"}
          aria-label={copy.garage}
        >
          <Icon kind="garage" /> <span>{copy.garage}</span>
        </button>
        <button
          onClick={() => setPanel("map")}
          aria-label={copy.map}
          title={copy.map + " (M)"}
          className={styles.mapButton}
        >
          <Icon kind="map" />
          <span>{copy.map}</span>
        </button>
        {exit}
      </header>
      <div className={styles.status}>
        <div className={styles.scoreline}>
          <div>
            <span dir="ltr">
              {numberLabel(current + 1)} / {numberLabel(stops.length)}
            </span>{" "}
            {stop.title} <span className={styles.place}>· {stop.place}</span>
          </div>
          <b className={styles.score} title={copy.best + " " + best}>
            <Icon kind="trophy" /> <span className="sr-only">{copy.score}</span>
            <bdi dir="ltr">{score}</bdi>
          </b>
        </div>
        <div className={styles.progress} ref={progress}>
          {stops.map((s, i) => (
            <i data-active={i < current} key={s.id}>
              <b hidden={i !== current} />
            </i>
          ))}
        </div>
        {challenges.notice && !audioBlocked && crashScore === null && !panel && (
          <div className={styles.earned} role="status">
            <Icon kind="trophy" /> {challenges.notice} ✓
          </div>
        )}
        {crashScore !== null && !panel && (
          <div className={styles.crash} role="status">
            <strong>{copy.crash}</strong>
            <div>
              {copy.score} <bdi>{crashScore}</bdi> · {copy.best} <bdi>{best}</bdi>
            </div>
            <b>{copy.retry}</b>
          </div>
        )}
      </div>
      {audioBlocked && !muted && !panel && ready && (
        <button className={styles.retryAudio} onClick={() => engine.current?.retryAudio()}>
          <Icon kind="sound" /> {copy.retryAudio}
        </button>
      )}
      <div className={styles.dash} data-boost={boosted}>
        <span dir="ltr">
          <output ref={speed} aria-live="off">
            0
          </output>{" "}
          {copy.units}
        </span>
        <span dir="ltr">
          <span className="sr-only">{copy.collected}</span>
          <Icon kind="star" /> {collected} / {stops.length * pickupsPerLeg}
        </span>
      </div>
      {!panel && crashScore === null && bonus && (
        <span className={styles.reward} key={score} role="status">
          <Icon kind="race" /> {copy.rewards[bonus]} <b dir="ltr">+{points[bonus]}</b>
        </span>
      )}
      {mode === "loading" && (
        <p className={styles.loading} role="status">
          {copy.ready}
        </p>
      )}
      <DriveControls
        locale={locale}
        engine={engine}
        enabled={ready && !panel}
        racing={racing}
        muted={muted}
        garage={openGarage}
        map={() => setPanel("map")}
        stop={stopHere}
      />
      {!showSidePanel ? (
        <button
          className={`${styles.explore} ${styles.stationAction}`}
          disabled={!ready}
          onClick={stopHere}
          aria-haspopup="dialog"
          aria-keyshortcuts="E"
        >
          {copy.actions[stop.id] ?? copy.skip}
          <Icon kind={locale === "ar" ? "left" : "right"} />
        </button>
      ) : preview ? (
        <aside className={styles.station} aria-label={stop.title} aria-live="polite">
          <div className={styles.stationCard}>
            <header>
              <div>
                <small>
                  <bdi dir="ltr">
                    {numberLabel(current + 1)} / {numberLabel(stops.length)}
                  </bdi>{" "}
                  · {stop.place}
                </small>
                <h2>{stop.title}</h2>
              </div>
              <button onClick={() => setDismissed(true)} aria-label={copy.dismiss} title={copy.dismiss}>
                ×
              </button>
            </header>
            <div className={styles.intro}>
              <img src={avatar} alt="" width={52} height={52} />
              <p>{stop.story}</p>
            </div>
          </div>
          <button className={styles.explore} onClick={stopHere} aria-keyshortcuts="E">
            <Icon kind="pause" /> {copy.stopHere}
          </button>
        </aside>
      ) : (
        <button className={styles.explore} disabled={!ready} onClick={stopHere} aria-keyshortcuts="E">
          {copy.skip} <b>↗</b>
        </button>
      )}
      <dialog
        className={styles.popup}
        data-panel={panel}
        ref={dialog}
        aria-labelledby={panel === "map" && showGoals && ready ? "goals-heading" : "drive-heading"}
        onCancel={(e) => {
          e.preventDefault();
          closePanel();
        }}
      >
        <header>
          {exit}
          {panel === "map" && ready && (
            <button
              className={styles.goalsToggle}
              aria-expanded={showGoals}
              onClick={() => setShowGoals((open) => !open)}
            >
              <Icon kind={showGoals ? "map" : "trophy"} />
              {showGoals ? copy.map : challenges.labels.title}
              {!showGoals && (
                <bdi dir="ltr">
                  {challenges.completed}/{challenges.count}
                </bdi>
              )}
            </button>
          )}
          {panel === "station" && (
            <button onClick={() => setPanel("map")}>
              <Icon kind="map" />
              {copy.map}
            </button>
          )}
          {ready && (
            <button aria-label={copy.back} onClick={closePanel}>
              ×
            </button>
          )}
        </header>
        {panel === "garage" ? (
          <>
            <h2 id="drive-heading" tabIndex={-1}>
              {copy.choose}
            </h2>
            <div className={styles.garage}>
              {vehicles.map((id) => (
                <button key={id} onClick={() => switchCar(id)} aria-pressed={id === vehicle}>
                  <canvas width={330} height={180} aria-hidden="true" />
                  <span>{copy.vehicles[id]}</span>
                </button>
              ))}
            </div>
          </>
        ) : panel === "map" ? (
          <>
            {showGoals && ready && (
              <>
                <ChallengeList challenges={challenges} />
                <p className={styles.best}>
                  <Icon kind="trophy" /> {copy.best} <bdi>{best}</bdi>
                </p>
                <p>{copy.scoring}</p>
              </>
            )}
            <div hidden={showGoals && ready}>
              <CircuitMap
                locale={locale}
                stops={stops}
                current={current}
                progress={fractionRef.current}
                ready={ready}
                visited={challenges.visited}
                park={park}
                depart={depart}
              />
              {ready ? (
                <details className={styles.instructions}>
                  <summary>{copy.instructions}</summary>
                  <p>{copy.controls}</p>
                  <p>{copy.scoring}</p>
                  <p className={styles.keys}>{copy.keys}</p>
                  <a href="/audio/drive/credits.txt" target="_blank" rel="noopener">
                    {copy.credits} ↗
                  </a>
                </details>
              ) : (
                <p>{mode === "failed" ? copy.fallback : copy.reduced}</p>
              )}
              {mode === "static" && (
                <button
                  className={styles.race}
                  onClick={() => {
                    setMode("loading");
                    setCurrent(0);
                    setCollected(0);
                    setScore(0);
                    setCrashScore(null);
                    setAtStation(false);
                    setDismissed(false);
                    setParked(false);
                    setOverride(true);
                    setPanel(null);
                  }}
                >
                  {copy.drive}
                </button>
              )}
            </div>
          </>
        ) : (
          panel === "station" && (
            <>
              <small>
                {numberLabel(current + 1)} / {numberLabel(stops.length)} · {stop.place}
              </small>
              <h2 id="drive-heading" tabIndex={-1}>
                {stop.title}
              </h2>
              <div className={styles.speaker}>
                <img src={avatar} alt={name} width={72} height={72} />
                <p>{stop.story}</p>
              </div>
              {stop.id === "projects" && work && (
                <div className={styles.work}>
                  {work.image && <img src={work.image} alt="" width={420} height={190} />}
                  {work.label && <small>{work.label}</small>}
                  <div>
                    <button
                      aria-label={copy.previous}
                      onClick={() => setProject((project + projects.length - 1) % projects.length)}
                    >
                      ‹
                    </button>
                    <strong aria-live="polite">{work.name}</strong>
                    <button
                      aria-label={copy.following}
                      onClick={() => setProject((project + 1) % projects.length)}
                    >
                      ›
                    </button>
                  </div>
                  <p>{work.text}</p>
                  <a href={work.href}>{copy.case} ↗</a>
                </div>
              )}
              {stop.text && <p>{stop.id === "testimonials" ? <q>{stop.text}</q> : stop.text}</p>}
              {stop.items.length > 0 && (
                <ul className={styles.details}>
                  {stop.items.map((item) => (
                    <li key={item}>
                      <bdi>{item}</bdi>
                    </li>
                  ))}
                </ul>
              )}
              {stop.id === "contact" && (
                <div className={styles.contacts}>
                  {contacts.map((link) => (
                    <a key={link.url} href={link.url} download={link.url.endsWith(".pdf") || undefined}>
                      {link.label} ↗
                    </a>
                  ))}
                </div>
              )}
              <footer>
                <a href={stop.href}>{copy.section} ↗</a>
                {ready && (
                  <button className={styles.race} onClick={() => leaveStation(true)}>
                    {last && !resumeHere.current ? copy.replay : copy.next} <Icon kind="race" />
                  </button>
                )}
              </footer>
            </>
          )
        )}
      </dialog>
    </main>
  );
}
