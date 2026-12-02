import {
  IoPlay,
  IoPause,
  IoPlaySkipBack,
  IoPlaySkipForward,
  IoShuffle,
  IoRepeat,
  IoVolumeHigh,
  IoVolumeLow,
  IoVolumeMute,
  IoList,
} from "react-icons/io5";
import SeekBar from "./SeekBar";
import Artwork from "./Artwork";

function RepeatIcon({ mode }) {
  return (
    <span className="repeat-icon">
      <IoRepeat />
      {mode === "one" && <span className="repeat-one">1</span>}
    </span>
  );
}

export default function PlayerCard({ player, onToggleQueue, queueOpen }) {
  const { track, isPlaying, status, volume, muted, shuffle, repeat } = player;
  const VolumeIcon = muted || volume === 0 ? IoVolumeMute : volume < 0.5 ? IoVolumeLow : IoVolumeHigh;
  const statusText =
    status === "error" ? "Couldn't load this track" : status === "loading" && isPlaying ? "Buffering…" : track.album;

  return (
    <section className="player" aria-label="Player">
      <div className={`cover ${isPlaying ? "is-playing" : ""}`}>
        <Artwork src={track.art} alt={`${track.album} cover art`} draggable={false} />
      </div>

      <div className="meta">
        <div className="meta-text">
          <h1 className="title" title={track.title}>
            {track.title}
          </h1>
          <p className="artist">{track.artist}</p>
          <p className={`album ${status === "error" ? "is-error" : ""}`}>{statusText}</p>
        </div>
        <button
          className={`icon-btn ${queueOpen ? "is-active" : ""}`}
          onClick={onToggleQueue}
          aria-label="Up next"
          aria-pressed={queueOpen}
          title="Up next (Q)"
        >
          <IoList />
        </button>
      </div>

      <SeekBar time={player.time} duration={player.duration} onSeek={player.seek} disabled={status === "error"} />

      <div className="controls">
        <button
          className={`icon-btn ${shuffle ? "is-active" : ""}`}
          onClick={player.toggleShuffle}
          aria-label="Shuffle"
          aria-pressed={shuffle}
          title="Shuffle (S)"
        >
          <IoShuffle />
        </button>
        <button className="icon-btn big" onClick={player.prev} aria-label="Previous" title="Previous (P)">
          <IoPlaySkipBack />
        </button>
        <button
          className="play-btn"
          onClick={player.toggle}
          aria-label={isPlaying ? "Pause" : "Play"}
          title={isPlaying ? "Pause (Space)" : "Play (Space)"}
        >
          {status === "loading" && isPlaying ? <span className="spinner" /> : isPlaying ? <IoPause /> : <IoPlay />}
        </button>
        <button className="icon-btn big" onClick={player.next} aria-label="Next" title="Next (N)">
          <IoPlaySkipForward />
        </button>
        <button
          className={`icon-btn ${repeat !== "off" ? "is-active" : ""}`}
          onClick={player.cycleRepeat}
          aria-label={`Repeat: ${repeat}`}
          title={`Repeat: ${repeat} (R)`}
        >
          <RepeatIcon mode={repeat} />
        </button>
      </div>

      <div className="volume">
        <button className="icon-btn small" onClick={player.toggleMute} aria-label={muted ? "Unmute" : "Mute"} title="Mute (M)">
          <VolumeIcon />
        </button>
        <input
          type="range"
          className="range volume-range"
          min={0}
          max={1}
          step={0.01}
          value={muted ? 0 : volume}
          style={{ "--fill": `${(muted ? 0 : volume) * 100}%` }}
          onChange={(e) => player.setVolume(Number(e.target.value))}
          aria-label="Volume"
        />
      </div>
    </section>
  );
}
