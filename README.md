# AsciiFlow

A sleek, responsive web application that converts any video into real-time looping ASCII art entirely in your browser using HTML5 Canvas, JavaScript, and Tailwind CSS.

Built by [Biswajit Rakshit](https://github.com/biswajitrakshit).

---

## Features

- **Real-Time Video to ASCII Conversion**: Dynamically renders video frames into ASCII characters using an expanded 64-character density ramp for rich detail.
- **Dual Color Modes**:
  - **Full Color Mode**: Preserves original pixel RGB color information while rendering ASCII characters.
  - **Black & White (B&W) Mode**: Clean monochrome text rendering.
- **Adjustable Resolution**: Interactive width slider (40% to 192%) to balance retro aesthetic and fine detail.
- **Custom Video Support**: Load any local video file via drag-and-drop or file picker, with fallback modal support for missing files or restrictive CORS environments.
- **Responsive & Modern UI**: Built with Tailwind CSS, custom dark-mode scrollbars, Google Fonts (*Inter* and *JetBrains Mono*), and responsive layouts.

---

## Project Structure

```text
Ascii_Art/
├── index.html      # Main HTML layout, UI components, and controls
├── style.css       # Custom CSS styles, ASCII output container, and scrollbars
├── script.js       # Core logic for video rendering, canvas capture, and UI event handling
└── README.md       # Project documentation
```

---

## Getting Started

### Prerequisites
You only need a modern web browser (Chrome, Firefox, Safari, Edge) that supports HTML5 `<video>` and `<canvas>`.

### Running Locally
1. Clone or download the repository to your local machine.
2. Place a sample video named `clip.mp4` in the project root directory (optional, or use the **Load Video** button to select your own video file).
3. Open `index.html` directly in your browser, or serve it using a local development server (e.g., Python HTTP server or Live Server in VS Code):
   ```bash
   python3 -m http.server 8000
   ```
4. Navigate to `http://localhost:8000` in your browser.

---

## How It Works

1. **Hidden Video & Canvas**: The source video plays silently (`autoplay loop muted playsinline`) inside a hidden `<video>` element.
2. **Frame Sampling**: Using `requestAnimationFrame`, the app draws each frame onto a hidden HTML5 `<canvas>` element scaled down to match the user-selected width while preserving aspect ratio.
3. **Brightness Calculation**: The canvas pixel data (`RGBA`) is analyzed using luminance weights (`0.299 * R + 0.587 * G + 0.114 * B`) with a contrast adjustment.
4. **Character Mapping**: Each calculated brightness value is mapped to a character in the density string (` .-=+\\/||#@`), outputting either styled colored HTML spans or crisp monospace text inside a `<pre>` element.

---

## License

&copy; 2026 Biswajit Rakshit. All rights reserved.
