import { useState } from "react";
import PlayerCard from "./components/PlayerCard";
import Lyrics from "./components/Lyrics";
import Queue from "./components/Queue";
import { useAudioPlayer } from "./hooks/useAudioPlayer";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { tracks } from "./data/tracks";

export default function App() {
  const player = useAudioPlayer(tracks);
  const [queueOpen, setQueueOpen] = useState(false);
  const { track } = player;

  useKeyboardShortcuts({
    " ": player.toggle,
    k: player.toggle,
    n: player.next,
    p: player.prev,
    ArrowRight: () => player.seek(player.time + 5),
    ArrowLeft: () => player.seek(player.time - 5),
    ArrowUp: () => player.setVolume(player.volume + 0.05),
    ArrowDown: () => player.setVolume(player.volume - 0.05),
    m: player.toggleMute,
    s: player.toggleShuffle,
    r: player.cycleRepeat,
    q: () => setQueueOpen((o) => !o),
    Escape: () => setQueueOpen(false),
  });

  return (
    <div className="app">
      <div className="backdrop" aria-hidden="true">
        <img key={track.art} src={track.art} alt="" onError={(e) => (e.currentTarget.style.display = "none")} />
      </div>

      <main className={`layout ${queueOpen ? "with-queue" : ""}`}>
        <PlayerCard player={player} queueOpen={queueOpen} onToggleQueue={() => setQueueOpen((o) => !o)} />
        <Lyrics track={track} time={player.time} duration={player.duration} onSeek={(t) => {
          player.seek(t);
          if (!player.isPlaying) player.play();
        }} />
        {queueOpen && (
          <Queue
            tracks={tracks}
            currentIndex={player.index}
            isPlaying={player.isPlaying}
            onSelect={(i) => player.select(i)}
            onClose={() => setQueueOpen(false)}
          />
        )}
      </main>

      <footer className="hints" aria-hidden="true">
        <span><kbd>Space</kbd> play/pause</span>
        <span><kbd>←</kbd><kbd>→</kbd> seek 5s</span>
        <span><kbd>N</kbd>/<kbd>P</kbd> next/prev</span>
        <span><kbd>Q</kbd> playlist</span>
        <span>Click a lyric to jump to it</span>
      </footer>
    </div>
  );
}
