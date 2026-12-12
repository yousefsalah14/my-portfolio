import type { Vehicle } from "./route";

type Sound = "motor" | "rev" | "horn";

// Use the browser's media player directly in the visitor's gesture. No async
// fetch/decode step before play(), and no dependence on a running AudioContext.
// Recording sources and licences are in public/audio/drive/credits.txt.
export function createMotor(onBlocked: (blocked: boolean) => void) {
  let vehicle: Vehicle = "racer";
  let muted = false;
  let moving = false;
  let kmh = 0;
  const tracks = new Map<Sound, HTMLAudioElement>();
  const failed = new Set<Sound>();
  const request = { motor: 0, rev: 0, horn: 0 };

  function rate() {
    return 0.82 + kmh * 0.008 - Math.floor(kmh / 36) * 0.14;
  }

  function track(sound: Sound) {
    const existing = tracks.get(sound);
    if (existing && !existing.error) return existing;
    const loop = sound === "motor";
    const audio = new Audio(`/audio/drive/${vehicle}-${sound}.${loop ? "wav" : "mp3"}`);
    audio.loop = loop;
    audio.volume = loop ? 0.42 : 0.76;
    if (loop) audio.preservesPitch = false;
    tracks.set(sound, audio);
    return audio;
  }

  async function play(sound: Sound, restart = true) {
    if (muted || document.hidden) return;
    const id = ++request[sound];
    try {
      const audio = track(sound);
      if (restart && audio.currentTime) audio.currentTime = 0;
      if (audio.loop) audio.playbackRate = rate();
      await audio.play();
      if (id === request[sound] && failed.delete(sound)) onBlocked(failed.size > 0);
    } catch {
      // Ignore cancelled starts after mute, pause, or a newer press.
      if (id !== request[sound]) return;
      failed.add(sound);
      onBlocked(true);
    }
  }

  function start() {
    if (muted || document.hidden) return;
    if (!moving) {
      moving = true;
      void play("rev");
      void play("motor");
    } else if (tracks.get("motor")?.paused) void play("motor", false);
  }

  // Non-mouse pointerdown can precede the first trusted activation. Try again
  // synchronously on pointerup without replaying sounds that already started.
  function activate() {
    if (!moving || muted) return;
    for (const sound of ["motor", "rev"] as const) {
      const audio = tracks.get(sound);
      if (failed.has(sound) || (audio?.paused && !audio.ended)) void play(sound, false);
    }
  }

  function stop() {
    moving = false;
    for (const [sound, audio] of tracks) {
      request[sound]++;
      audio.pause();
    }
    if (failed.size) {
      failed.clear();
      onBlocked(false);
    }
  }

  function unload() {
    stop();
    for (const audio of tracks.values()) {
      audio.removeAttribute("src");
      audio.load();
    }
    tracks.clear();
  }

  return {
    start,
    stop,
    activate,
    vehicle(id: Vehicle) {
      if (vehicle === id) return;
      const restart = moving;
      unload();
      vehicle = id;
      if (restart) start();
    },
    speed(value: number) {
      kmh = value;
      const motor = tracks.get("motor");
      if (moving && motor && Math.abs(motor.playbackRate - rate()) >= 0.035) motor.playbackRate = rate();
    },
    rev() {
      void play("rev");
    },
    honk() {
      void play("horn");
    },
    retry() {
      for (const sound of failed) void play(sound);
    },
    mute(value: boolean, driving: boolean) {
      if (value === muted) return;
      muted = value;
      if (muted) stop();
      else if (driving) start();
      else void play("rev");
    },
    dispose: unload,
  };
}
