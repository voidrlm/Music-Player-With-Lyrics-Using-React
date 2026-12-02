import { describe, expect, it } from "vitest";
import { findActiveLine, lineProgress } from "./lyrics";
import { formatTime } from "./time";

const lines = [
  { time: 2, text: "a" },
  { time: 5, text: "b" },
  { time: 9, text: "c" },
];

describe("findActiveLine", () => {
  it("is -1 before the first line", () => {
    expect(findActiveLine(lines, 0)).toBe(-1);
    expect(findActiveLine(lines, 1.99)).toBe(-1);
  });
  it("finds the line whose start time has passed", () => {
    expect(findActiveLine(lines, 2)).toBe(0);
    expect(findActiveLine(lines, 4.9)).toBe(0);
    expect(findActiveLine(lines, 5)).toBe(1);
    expect(findActiveLine(lines, 100)).toBe(2);
  });
  it("handles empty lyrics", () => {
    expect(findActiveLine([], 3)).toBe(-1);
  });
});

describe("lineProgress", () => {
  it("goes from 0 to 1 between a line and the next one", () => {
    expect(lineProgress(lines, 0, 2, 20)).toBe(0);
    expect(lineProgress(lines, 0, 3.5, 20)).toBeCloseTo(0.5);
    expect(lineProgress(lines, 0, 6, 20)).toBe(1);
  });
  it("uses the song's duration for the last line", () => {
    expect(lineProgress(lines, 2, 14.5, 20)).toBeCloseTo(0.5);
  });
});

describe("formatTime", () => {
  it("formats minutes and seconds", () => {
    expect(formatTime(0)).toBe("0:00");
    expect(formatTime(75.4)).toBe("1:15");
    expect(formatTime(3600)).toBe("60:00");
  });
  it("shows a placeholder for unknown durations", () => {
    expect(formatTime(NaN)).toBe("--:--");
    expect(formatTime(Infinity)).toBe("--:--");
  });
});
