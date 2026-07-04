# 🎵 NandiFy - Premium Spotify-Inspired Music Player

🎵 NandiFy is a premium, modern, responsive, and interactive music streaming platform built from scratch using vanilla **HTML5, CSS3, and JavaScript**. It features an elegant glassmorphism theme, real-time AudioContext equalizers, synchronized sliding lyrics drawers, and a drag-and-drop play queue management system.

---

## 🎵 Features

### 🎨 Visual & Dashboard Layout
* **Spotify-Inspired Grid**: Sleek dashboard containing featured hero banners, language lists, custom playlist creator, settings panels, trending tracks, and recommended carousels.
* **Full-Screen Loading Screen**: High-quality initial landing overlay displaying an animated logo, custom count-up percentage progress bar, and soft spin reveals.
* **Glassmorphism & Themes**: Backdrop blur cards with neon shadow highlights, and full Dark Mode / Light Mode support with smooth transition settings.
* **Responsive off-canvas menu**: Mobile responsive layout collapsing the left-side drawer out of bounds, responsive card grids, and mobile-friendly touch sliders.
* **Visual Equalizer**: Standard AudioContext frequency canvas drawing wave bars, with an automatic CSS equalizer bounce animation fallback to bypass browser local file CORS restrictions.

### 🕹️ Advanced Playback Controls
* **Draggable progress slider**: Custom seek track spanning the full width of the bottom bar with dragging position indicators.
* **Volume Slider & Mute**: Easy drag volume bar with mute buttons, remembering volume levels inside Local Storage.
* **Playback Speed Selector**: Dropdown to adjust track playback rates between `0.5x`, `0.75x`, `1.0x` (Normal), `1.25x`, `1.5x`, and `2.0x`.
* **Play Queue System**: Drawer supporting additions ("Add to Queue", "Play Next"), removal, clearing, and full HTML5 **Drag-and-Drop drag to reorder** array controls.
* **Lyrics Sync Drawer**: Timed scrollable karaoke lyrics parsed from LRC files (`[mm:ss] text`), highlighting active lyrics and aligning lines to center-view.
* **Rotating Cover Art**: Album cover image smoothly rotates in circles while track is playing.

### 📚 100-Song Music Library
The application features **100 demo tracks** organized by categories:
* **All Songs**: 100 tracks list
* **Telugu**: 35 tracks (IDs 1-35)
* **Hindi**: 35 tracks (IDs 36-70)
* **English**: 30 tracks (IDs 71-100)

*Note: All tracks utilize royalty-free mock audio placeholders and cover artwork to be suitable for academic submissions.*

---

## ⌨️ Keyboard Shortcuts

Keyboard shortcuts are automatically disabled while typing in the search bar or settings inputs.

| Key | Action |
| --- | --- |
| `Spacebar` | Play / Pause |
| `Left Arrow` | Previous Track / Rewind |
| `Right Arrow` | Next Track / Forward |
| `Up Arrow` | Increase Volume by 10% |
| `Down Arrow` | Decrease Volume by 10% |
| `M` | Mute / Unmute Volume |
| `F` | Add / Remove current track from Favorites |
| `L` | Toggle Lyrics Drawer |
| `S` | Toggle Shuffle Mode |
| `R` | Toggle Repeat Mode (All, One, None) |

---

## 📂 Project Structure

```text
Music Player/
│
├── index.html          # Dynamic semantic layout
├── style.css           # Glassmorphism tokens, themes, drawers, loaders
├── script.js           # 100-song definitions, audio managers, queue handlers
├── README.md           # Documentation
│
├── music/              # 100 Audio tracks (song1.mp3 to song100.mp3)
├── images/             # 100 Album artwork files (cover1.jpg to cover100.jpg)
├── lyrics/             # 100 Timed lyrics files (song1.txt to song100.txt)
└── icons/              # Vector SVG assets (logo, user, notification)
```

---

## 💾 Local Storage Keys
* `nandify_theme`: Sets layout palette (`dark` or `light`).
* `nandify_username`: Restores profile display username.
* `nandify_volume`: Saves volume level float.
* `nandify_muted`: Remembers volume mute status.
* `nandify_speed`: Preserves audio playback speed coefficient.
* `nandify_favorites`: Array of saved track IDs.
* `nandify_recently_played`: Array of track play history details.
* `nandify_shuffle_mode`: Shuffle status boolean.
* `nandify_repeat_mode`: Repeat configuration.
* `nandify_queue`: List of upcoming track IDs.
* `nandify_current_track_index`: Track index pointer.
* `nandify_playback_position`: Sound position time offset.

---

## 🚀 Getting Started

Simply open `index.html` in any modern web browser (Chrome, Firefox, Safari, Edge).

### Running with Local Web Server
Running through a local web server (e.g. `npx vite`, Live Server in VS Code, or python server) allows the browser's Web Audio API to bypass security restrictions on local files (`file://`), enabling the real-time canvas visualizer.
1. Run `python -m http.server` in the directory.
2. Open `http://localhost:8000/` in browser.

