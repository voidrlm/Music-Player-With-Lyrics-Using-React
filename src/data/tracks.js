import { musicDB } from "../resources/musicData";
import { demoTrack } from "./demoTrack";

/** The playlist: the bundled demo first, then the tracks in resources/musicData.js. */
export const tracks = [demoTrack, ...musicDB].map((track) => ({
  ...track,
  lyrics: [...(track.lyrics ?? [])].sort((a, b) => a.time - b.time),
}));
