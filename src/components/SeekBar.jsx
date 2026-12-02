import { useState } from "react";
import { formatTime } from "../utils/time";

/** Draggable progress bar. While dragging it shows the drag position, and seeks on release. */
export default function SeekBar({ time, duration, onSeek, disabled }) {
  const [dragValue, setDragValue] = useState(null);
  const max = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const value = dragValue ?? Math.min(time, max);
  const pct = max ? (value / max) * 100 : 0;

  const commit = () => {
    if (dragValue !== null) onSeek(dragValue);
    setDragValue(null);
  };

  return (
    <div className="seek">
      <input
        type="range"
        className="range seek-range"
        min={0}
        max={max || 1}
        step={0.1}
        value={value}
        disabled={disabled || !max}
        style={{ "--fill": `${pct}%` }}
        aria-label="Seek"
        aria-valuetext={`${formatTime(value)} of ${formatTime(max)}`}
        onChange={(e) => setDragValue(Number(e.target.value))}
        onPointerUp={commit}
        onKeyUp={commit}
        onBlur={commit}
      />
      <div className="seek-times">
        <span>{formatTime(value)}</span>
        <span>{max ? `-${formatTime(max - value)}` : "--:--"}</span>
      </div>
    </div>
  );
}
