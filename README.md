# Musical Text Editor

A minimalist, focused text editor built with Electron and React that adapts its soundtrack to your typing rhythm. Write at your own pace while the app seamlessly switches between four distinct music moods based on your typing speed.

## ✨ Features

- **Adaptive Music Engine:** The built-in soundtrack changes based on your typing speed (BPM):
  - 🌙 **Chill Ambient (≤95 BPM):** Synthwave radio for slow, thoughtful writing.
  - ☕ **Lofi Chill (≤120 BPM):** Classic Lofi hip-hop for a steady pace.
  - 🎯 **Focused Flow (≤145 BPM):** Focused beats for deep concentration.
  - ⚡ **High Energy (>145 BPM):** Upbeat Chillhop for fast, energetic typing.
- **Typing Metrics:** Real-time tracking of your BPM (Beats Per Minute), CPM (Characters Per Minute), and total keystrokes.
- **Mood Lock:** Found the perfect vibe? Lock the current music mood to prevent it from changing.
- **Integrated Metronome:** Toggle a subtle Web Audio API metronome that clicks precisely at your current typing BPM to keep you on rhythm.
- **YouTube Embed:** Integrated, distraction-free YouTube iframe that plays 24/7 ad-free radio streams.
- **Rich Editor:** Unstyled, distraction-free text area using `JetBrains Mono` font for a developer-friendly typing experience.
- **Dark & Light Modes:** Built-in theme toggling that adjusts the entire app interface.
- **Native OS Integration:** Open and save local text/markdown files seamlessly.

## 🚀 Tech Stack

- **Framework:** [Electron Forge](https://www.electronforge.io/)
- **Frontend:** [React](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling:** Custom CSS with complete theme variable support
- **Language:** TypeScript

## 🖥️ Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/musictexteditor.git
   cd musictexteditor
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the application in development mode:
   ```bash
   npm start
   ```

### Building for Production

To package the application into a standalone executable for your operating system:

```bash
npm run make
```

The compiled binaries will be available in the `out/` directory.

## 🎮 How to Use

1. **Start Typing:** Just start typing in the editor. Your BPM and CPM will immediately begin calculating.
2. **Play Music:** Click **"Play Lofi Girl"** in the top right to start the adaptive soundtrack.
3. **Lock Mood:** If you like the current track but plan to stop typing (which would Normally revert to "Chill Ambient"), click the 🔓 icon in the mood bar to lock it.
4. **Metronome:** Click **"Play BPM"** to hear a subtle click track that matches your current typing speed.
5. **Themes:** Use the ☀️/🌙 icon in the top right to switch between Light and Dark modes.
6. **Save/Open:** Use the toolbar buttons or standard keyboard shortcuts (Ctrl+S / Cmd+S).

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgements

- Music streams provided by [Lofi Girl](https://www.youtube.com/@LofiGirl) and [Chillhop Music](https://www.youtube.com/@ChillhopMusic).
- Built heavily inspired by aesthetic, distraction-free writing environments.
