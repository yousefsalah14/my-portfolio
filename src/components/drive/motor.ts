import type { Vehicle } from "./route";

type Sound = "rev" | "horn";

// Use the browser's media player directly in the visitor's gesture. No async
// fetch/decode step before play(), and no dependence on a running AudioContext.
// Recording sources and licences are in public/audio/drive/credits.txt.
export function createMotor(onBlocked: (blocked: boolean) => void) {
  let vehicle: Vehicle = "racer";
  let muted = false;
  const tracks = new Map<Sound, HTMLAudioElement>();
  const failed = new Set<Sound>();
  const request = { rev: 0, horn: 0 };

  function track(sound: Sound) {
    const existing = tracks.get(sound);
    if (existing && !existing.error) return existing;
    const audio = new Audio(`/audio/drive/${vehicle}-${sound}.mp3`);
    audio.volume = 0.76;
    tracks.set(sound, audio);
    return audio;
  }

  async function play(sound: Sound) {
    if (muted || document.hidden) return;
    const id = ++request[sound];
    try {
      const audio = track(sound);
      if (audio.currentTime) audio.currentTime = 0;
      await audio.play();
      if (id === request[sound] && failed.delete(sound)) onBlocked(failed.size > 0);
    } catch {
      // Ignore cancelled starts after mute, pause, or a newer press.
      if (id !== request[sound]) return;
      failed.add(sound);
      onBlocked(true);
    }
  }

  function stop() {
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
    start() {
      void play("rev");
    },
    // A first touch may only authorize audio on release. A successful start
    // must never be replayed or resumed by a later press of Race.
    activate() {
      if (failed.has("rev")) void play("rev");
    },
    stop,
    vehicle(id: Vehicle) {
      if (vehicle === id) return;
      unload();
      vehicle = id;
    },
    honk() {
      void play("horn");
    },
    retry() {
      for (const sound of failed) void play(sound);
    },
    mute(value: boolean) {
      if (value === muted) return;
      muted = value;
      if (muted) stop();
    },
    dispose: unload,
  };
}
