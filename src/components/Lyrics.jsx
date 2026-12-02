import { useEffect, useRef, useState } from "react";
import { findActiveLine, lineProgress } from "../utils/lyrics";

const USER_SCROLL_PAUSE_MS = 3000;

/**
 * Lyrics that follow the song: the current line is highlighted (with a
 * karaoke-style fill), kept centred, and any line can be clicked to jump there.
 */
export default function Lyrics({ track, time, duration, onSeek }) {
  const lines = track.lyrics;
  const active = findActiveLine(lines, time);
  const progress = lineProgress(lines, active, time, duration);
  const containerRef = useRef(null);
  const lineRefs = useRef([]);
  const [userScrolledAt, setUserScrolledAt] = useState(0);

  // Back to the top when the song changes.
  useEffect(() => {
    containerRef.current?.scrollTo({ top: 0 });
    setUserScrolledAt(0);
  }, [track.id]);

  // Keep the active line centred, unless the listener is scrolling around.
  useEffect(() => {
    if (active < 0 || Date.now() - userScrolledAt < USER_SCROLL_PAUSE_MS) return;
    const el = lineRefs.current[active];
    const box = containerRef.current;
    if (!el || !box) return;
    const top = el.offsetTop - box.clientHeight / 2 + el.clientHeight / 2;
    box.scrollTo({ top, behavior: "smooth" });
  }, [active, userScrolledAt]);

  if (!lines.length) {
    return (
      <section className="lyrics lyrics-empty" aria-label="Lyrics">
        <p className="lyrics-empty-title">No lyrics for this song</p>
        <p className="lyrics-empty-hint">
          Add a <code>lyrics</code> array of <code>{"{ time, text }"}</code> lines to this track in{" "}
          <code>src/resources/musicData.js</code>.
        </p>
      </section>
    );
  }

  const markScrolled = () => setUserScrolledAt(Date.now());

  return (
    <section
      className="lyrics"
      aria-label="Lyrics"
      ref={containerRef}
      onWheel={markScrolled}
      onTouchMove={markScrolled}
    >
      <div className="lyrics-spacer" />
      {lines.map((line, i) => {
        const state = i === active ? "is-active" : i < active ? "is-past" : "is-future";
        const instrumental = !line.text.trim() || line.text.trim() === "♪";
        return (
          <button
            key={`${line.time}-${i}`}
            ref={(el) => (lineRefs.current[i] = el)}
            className={`lyric ${state} ${instrumental ? "is-instrumental" : ""}`}
            style={i === active ? { "--progress": `${progress * 100}%` } : undefined}
            onClick={(e) => {
              if (e.detail > 0) e.currentTarget.blur(); // mouse click: no lingering focus ring
              setUserScrolledAt(0);
              onSeek(line.time);
            }}
            aria-current={i === active ? "true" : undefined}
          >
            {instrumental ? (
              <span className="dots" aria-label="Instrumental">
                <i />
                <i />
                <i />
              </span>
            ) : (
              line.text
            )}
          </button>
        );
      })}
      <div className="lyrics-spacer" />
    </section>
  );
}
