import { IoClose } from "react-icons/io5";
import Artwork from "./Artwork";

export default function Queue({ tracks, currentIndex, isPlaying, onSelect, onClose }) {
  return (
    <aside className="queue" aria-label="Up next">
      <header className="queue-header">
        <h2>Playlist</h2>
        <button className="icon-btn small" onClick={onClose} aria-label="Close playlist">
          <IoClose />
        </button>
      </header>
      <ol className="queue-list">
        {tracks.map((t, i) => (
          <li key={t.id}>
            <button
              className={`queue-item ${i === currentIndex ? "is-current" : ""}`}
              onClick={() => onSelect(i)}
              aria-current={i === currentIndex ? "true" : undefined}
            >
              <Artwork src={t.art} loading="lazy" />
              <span className="queue-text">
                <span className="queue-title">{t.title}</span>
                <span className="queue-artist">{t.artist}</span>
              </span>
              {i === currentIndex && isPlaying ? (
                <span className="eq" aria-label="Now playing">
                  <i />
                  <i />
                  <i />
                </span>
              ) : (
                <span className="queue-badge">{t.lyrics.length ? "Lyrics" : ""}</span>
              )}
            </button>
          </li>
        ))}
      </ol>
    </aside>
  );
}
