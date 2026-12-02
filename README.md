<div align="center">

# 🎵 Music Player With Lyrics

**A React music player with real-time, karaoke-style synced lyrics.**

![React 18](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)

![Player with synced lyrics](docs/screenshots/player.png)

</div>

## ✨ Features

- **Synced lyrics**: the current line is highlighted and fills in as it is sung, and it stays centred while the song plays.
- **Click any lyric to jump to it.** Scrolling the lyrics yourself pauses the auto-scroll for a few seconds.
- **Full playback controls**: play/pause, previous/next, a draggable seek bar, volume and mute, shuffle, and repeat (off / all / one).
- **Playlist panel** for switching between songs.
- **Album-art backdrop** that blurs the current cover behind the player.
- **Keyboard shortcuts** and **OS media controls** (media keys, headphone buttons, lock screen) through the Media Session API.
- **Responsive**: works on phones and desktops.
- **Remembers** your volume, shuffle and repeat settings.
- **Handles failures**: a missing cover falls back to a placeholder, and a broken audio link shows an error.
- **Works offline**: a bundled demo track, *Midnight Drive*, with original music and lyrics.

## 📸 Screenshots

| Playlist | Mobile |
|---|---|
| ![Playlist panel](docs/screenshots/playlist.png) | <img src="docs/screenshots/mobile.png" alt="Mobile layout" width="300"> |

## 🚀 Getting started

Requires Node.js 18 or newer.

```bash
git clone https://github.com/voidrlm/Music-Player-With-Lyrics-Using-React.git
cd Music-Player-With-Lyrics-Using-React
npm install
npm start          # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm start` / `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build the production bundle into `build/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the unit tests (Vitest) |
| `npm run screenshots` | Regenerate the README screenshots (needs Playwright) |

## ⌨️ Keyboard shortcuts

| Key | Action |
|---|---|
| <kbd>Space</kbd> / <kbd>K</kbd> | Play / pause |
| <kbd>←</kbd> / <kbd>→</kbd> | Seek back / forward 5 s |
| <kbd>↑</kbd> / <kbd>↓</kbd> | Volume up / down |
| <kbd>N</kbd> / <kbd>P</kbd> | Next / previous track |
| <kbd>S</kbd> | Toggle shuffle |
| <kbd>R</kbd> | Cycle repeat (off → all → one) |
| <kbd>M</kbd> | Mute |
| <kbd>Q</kbd> | Show / hide the playlist |

## 🎶 Adding your own songs

Tracks live in [`src/resources/musicData.js`](src/resources/musicData.js). Each track looks like this:

```js
{
  id: 1,                       // any unique id
  title: "Song title",
  artist: "Artist",
  album: "Album",
  src: "/music/song.mp3",      // a URL, or a file you put in public/
  art: "/music/cover.jpg",
  lyrics: [
    { time: 12.5, text: "First line" },   // seconds from the start of the song
    { time: 16.0, text: "Second line" },
    { time: 20.2, text: "♪" },            // "♪" or "" shows an instrumental break
  ],
}
```

- Lines don't have to be in order; they are sorted by `time` when the app loads.
- Any `.lrc` file has the same timings: `[01:02.50] text` becomes `{ time: 62.5, text: "text" }`.
- Only use audio and lyrics you have the rights to.

## 🗂️ Project structure

```
src/
├── App.jsx                   # Layout, backdrop and keyboard shortcuts
├── components/
│   ├── PlayerCard.jsx        # Cover, track info and controls
│   ├── SeekBar.jsx           # Draggable progress bar
│   ├── Lyrics.jsx            # Synced, auto-scrolling, clickable lyrics
│   ├── Queue.jsx             # Playlist panel
│   └── Artwork.jsx           # Cover image with fallback
├── hooks/
│   ├── useAudioPlayer.js     # Audio element, playlist logic, Media Session
│   └── useKeyboardShortcuts.js
├── utils/
│   ├── lyrics.js             # Active-line lookup (binary search) and line progress
│   └── time.js
├── data/                     # Playlist assembly and the bundled demo track
└── resources/musicData.js    # Your tracks
public/demo/                  # Demo audio and cover art
```

## 🛠️ Built with

- [React 18](https://react.dev) and [Vite](https://vite.dev)
- [react-icons](https://react-icons.github.io/react-icons/) (Ionicons 5)
- [Vitest](https://vitest.dev) for unit tests and [Playwright](https://playwright.dev) for screenshots

## 📄 License

[MIT](LICENSE). The demo track's music, lyrics and cover art are original and are covered by the same license.
