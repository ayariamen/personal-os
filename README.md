# 🖥️ Personal OS

A sleek, offline-first personal management and productivity dashboard built with React 19 and Vite. Designed to keep all your academic, career, cybersecurity progression, and personal workflow data private and organized locally on your machine.

---

## ✨ Features

- 📊 **Command Dashboard** – Centralized overview of daily priorities, active focus timers, deadlines, and key stats.
- 🎓 **Academic Engine** – Track university modules, grades, semester progress, assignments, and exam schedules.
- 📅 **Dynamic Timetable** – Weekly recurring schedule planner with class slots and color-coded activities.
- 🛡️ **Cybersecurity Progression** – Roadmaps, certification trackers (Security+, OSCP, CEH, etc.), lab logs (HTB/TryHackMe), and skill matrices.
- 🗂️ **Workspace** – Fast note-taking, checklist management, and quick scratchpad.
- 🎯 **Goals & Milestones** – Long-term vision mapping with milestone progress tracking.
- 💼 **Career Hub** – Job application pipeline, internship trackers, interview prep, and portfolio tracking.
- 🎧 **Focus Audio Player** – Built-in audio controller for ambient study streams and focus beats.
- ⏱️ **Study Session Controller** – Built-in deep work / Pomodoro session timer with session history.
- 🔍 **Global Command Palette** – Instant navigation across the entire OS (`Ctrl + K`).

---

## 🔒 Security & Privacy First

- **100% Offline & Local**: No external cloud database, telemetry, or third-party sync.
- **Zero Attack Surface**: By running locally on your own machine (`localhost:5173`), your data is never exposed to public internet crawlers, bots, or cyber attacks.
- **Private Data Storage**: All your personal plans, schedules, and career notes are saved in your browser's encrypted local client storage.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- `npm` (included with Node.js)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/<your-username>/personal-os.git
   cd personal-os
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the local server:**
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:5173
   ```

---

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Bundler / Dev Server**: [Vite 8](https://vitejs.dev/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Linter**: [Oxlint](https://oxc.rs/)
- **Animations / Effects**: Canvas Confetti, CSS Micro-interactions

---

## 📁 Project Structure

```text
personal-os/
├── src/
│   ├── components/       # Global shell components (Nav, AudioPlayer, Search, Modals)
│   ├── context/          # AppContext state & localStorage sync
│   ├── data/             # Default configurations, preset metrics
│   ├── modules/
│   │   ├── Career/       # Career & applications tracker
│   │   ├── Cybersecurity/# Security roadmap & certification tracker
│   │   ├── Dashboard/    # Central command overview
│   │   ├── Goals/        # Milestones and objectives
│   │   ├── Timetable/    # Interactive weekly planner
│   │   ├── University/   # Academic engine and course modules
│   │   └── Workspace/    # Scratchpad, notes, and task lists
│   ├── utils/            # Helper functions and formatters
│   ├── App.jsx           # Master layout controller
│   ├── index.css         # Custom design system & glassmorphism theme
│   └── main.jsx          # React DOM entry point
├── index.html            # Main HTML document
└── vite.config.js        # Vite configuration
```

---

## 📜 License

Private and personal use.

## Aegis Coach

The chatbot source is grouped under [chatbot/](chatbot/README.md). See the [live-edit guide](CHATBOT_GUIDE.md) for code locations. The existing Windows launcher and local database locations are unchanged.
