/**
 * Index of the lyric line that is being sung at `time`, or -1 before the
 * first line. `lines` must be sorted by `time`. Binary search, so it's cheap
 * to call on every animation frame.
 */
export function findActiveLine(lines, time) {
  let lo = 0;
  let hi = lines.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lines[mid].time <= time) {
      found = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return found;
}

/** 0..1 progress through line `index`, used for the karaoke fill. */
export function lineProgress(lines, index, time, duration) {
  if (index < 0 || index >= lines.length) return 0;
  const start = lines[index].time;
  const end = lines[index + 1]?.time ?? (Number.isFinite(duration) ? duration : start + 4);
  if (end <= start) return 1;
  return Math.min(1, Math.max(0, (time - start) / (end - start)));
}
