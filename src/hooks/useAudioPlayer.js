import { useCallback, useEffect, useRef, useState } from "react";

const SETTINGS_KEY = "lyrics-player:settings";
const REPEAT_MODES = ["off", "all", "one"];

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY)) ?? {};
  } catch {
    return {};
  }
}

function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Private mode / storage disabled: settings just won't persist.
  }
}

/**
 * Owns a single <audio> element and exposes playlist-aware controls.
 *
 * `time` is updated on every animation frame while playing (instead of the
 * ~4 Hz `timeupdate` event) so the lyrics highlight moves smoothly.
 */
export function useAudioPlayer(tracks) {
  const [audio] = useState(() => new Audio());
  const saved = useRef(loadSettings()).current;

  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(NaN);
  const [status, setStatus] = useState("idle"); // idle | loading | ready | error
  const [volume, setVolumeState] = useState(saved.volume ?? 0.8);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(!!saved.shuffle);
  const [repeat, setRepeat] = useState(REPEAT_MODES.includes(saved.repeat) ? saved.repeat : "all");

  const track = tracks[index];
  const autoplayRef = useRef(false);
  const historyRef = useRef([]);

  // --- persistence ------------------------------------------------------
  useEffect(() => saveSettings({ volume, shuffle, repeat }), [volume, shuffle, repeat]);

  useEffect(() => {
    audio.volume = volume;
    audio.muted = muted;
  }, [audio, volume, muted]);

  // --- low-level playback ----------------------------------------------
  const play = useCallback(() => {
    autoplayRef.current = true;
    const promise = audio.play();
    promise?.catch((err) => {
      // AbortError: a newer load() interrupted this play() — harmless.
      if (err.name === "NotAllowedError") {
        autoplayRef.current = false;
        setIsPlaying(false);
      } else if (err.name !== "AbortError") {
        setStatus("error");
      }
    });
  }, [audio]);

  const pause = useCallback(() => {
    autoplayRef.current = false;
    audio.pause();
  }, [audio]);

  const toggle = useCallback(() => (audio.paused ? play() : pause()), [audio, play, pause]);

  const seek = useCallback(
    (seconds) => {
      if (!Number.isFinite(seconds)) return;
      const max = Number.isFinite(audio.duration) ? audio.duration : seconds;
      audio.currentTime = Math.min(Math.max(0, seconds), max);
      setTime(audio.currentTime);
    },
    [audio]
  );

  // --- playlist navigation ---------------------------------------------
  const select = useCallback(
    (i, { autoplay = true } = {}) => {
      if (i === index) {
        seek(0);
        if (autoplay) play();
        return;
      }
      historyRef.current.push(index);
      autoplayRef.current = autoplay;
      setIndex(i);
    },
    [index, play, seek]
  );

  const pickNext = useCallback(() => {
    if (shuffle && tracks.length > 1) {
      let i;
      do i = Math.floor(Math.random() * tracks.length);
      while (i === index);
      return i;
    }
    return (index + 1) % tracks.length;
  }, [index, shuffle, tracks.length]);

  const next = useCallback(() => select(pickNext(), { autoplay: autoplayRef.current || isPlaying }), [
    isPlaying,
    pickNext,
    select,
  ]);

  const prev = useCallback(() => {
    // Like most players: the first press restarts the song.
    if (audio.currentTime > 3) {
      seek(0);
      return;
    }
    const fromHistory = shuffle ? historyRef.current.pop() : undefined;
    const i = fromHistory ?? (index - 1 + tracks.length) % tracks.length;
    autoplayRef.current = autoplayRef.current || isPlaying;
    setIndex(i);
  }, [audio, index, isPlaying, seek, shuffle, tracks.length]);

  const cycleRepeat = useCallback(
    () => setRepeat((r) => REPEAT_MODES[(REPEAT_MODES.indexOf(r) + 1) % REPEAT_MODES.length]),
    []
  );

  const setVolume = useCallback((v) => {
    setVolumeState(Math.min(1, Math.max(0, v)));
    setMuted(false);
  }, []);

  const toggleMute = useCallback(() => setMuted((m) => !m), []);

  // --- load a track whenever the index changes -------------------------
  useEffect(() => {
    if (!track) return;
    setStatus("loading");
    setTime(0);
    setDuration(NaN);
    audio.src = track.src;
    audio.load();
    if (autoplayRef.current) play();
  }, [audio, track, play]);

  // --- audio element events --------------------------------------------
  const onEndedRef = useRef();
  onEndedRef.current = () => {
    if (repeat === "one") {
      seek(0);
      play();
    } else if (repeat === "off" && !shuffle && index === tracks.length - 1) {
      autoplayRef.current = false;
      setIsPlaying(false);
    } else {
      select(pickNext(), { autoplay: true });
    }
  };

  useEffect(() => {
    const on = {
      play: () => setIsPlaying(true),
      pause: () => setIsPlaying(false),
      loadedmetadata: () => setDuration(audio.duration),
      durationchange: () => setDuration(audio.duration),
      waiting: () => setStatus("loading"),
      canplay: () => setStatus("ready"),
      playing: () => setStatus("ready"),
      error: () => {
        setStatus("error");
        setIsPlaying(false);
      },
      timeupdate: () => setTime(audio.currentTime),
      ended: () => onEndedRef.current(),
    };
    Object.entries(on).forEach(([event, fn]) => audio.addEventListener(event, fn));
    return () => Object.entries(on).forEach(([event, fn]) => audio.removeEventListener(event, fn));
  }, [audio]);

  // Smooth clock while playing.
  useEffect(() => {
    if (!isPlaying) return undefined;
    let frame;
    const loop = () => {
      setTime(audio.currentTime);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [audio, isPlaying]);

  useEffect(() => () => audio.pause(), [audio]);

  // --- OS media controls (lock screen, headphones, media keys) ----------
  useEffect(() => {
    if (!("mediaSession" in navigator) || !track) return;
    const base = new URL(track.art, window.location.href).href;
    navigator.mediaSession.metadata = new window.MediaMetadata({
      title: track.title,
      artist: track.artist,
      album: track.album,
      artwork: [{ src: base, sizes: "512x512" }],
    });
  }, [track]);

  useEffect(() => {
    if (!("mediaSession" in navigator)) return undefined;
    const handlers = {
      play,
      pause,
      previoustrack: prev,
      nexttrack: next,
      seekto: (e) => seek(e.seekTime),
    };
    Object.entries(handlers).forEach(([action, fn]) => {
      try {
        navigator.mediaSession.setActionHandler(action, fn);
      } catch {
        // Action not supported by this browser.
      }
    });
    return () =>
      Object.keys(handlers).forEach((action) => {
        try {
          navigator.mediaSession.setActionHandler(action, null);
        } catch {
          // ignore
        }
      });
  }, [play, pause, prev, next, seek]);

  return {
    track,
    index,
    isPlaying,
    time,
    duration,
    status,
    volume,
    muted,
    shuffle,
    repeat,
    play,
    pause,
    toggle,
    seek,
    next,
    prev,
    select,
    setVolume,
    toggleMute,
    toggleShuffle: () => setShuffle((s) => !s),
    cycleRepeat,
  };
}
