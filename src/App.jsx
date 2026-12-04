// App.jsx - Main Application Shell with sidebar layout & global shortcuts

import React, { useEffect } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import Navigation, { TopBar } from "./components/Navigation";
import AudioPlayer from "./components/AudioPlayer";
import StudySessionModal from "./components/StudySessionModal";
import GlobalSearchModal from "./components/GlobalSearchModal";
import Toast from "./components/Toast";
import AIChatBot from "../chatbot/frontend/AIChatBot";

import DashboardView from "./modules/Dashboard/DashboardView";
import AcademicEngineView from "./modules/University/AcademicEngineView";
import TimetableView from "./modules/Timetable/TimetableView";
import CyberProgressionView from "./modules/Cybersecurity/CyberProgressionView";
import WorkspaceView from "./modules/Workspace/WorkspaceView";
import GoalsView from "./modules/Goals/GoalsView";
import CareerView from "./modules/Career/CareerView";
import CTFsView from "./modules/CTFs/CTFsView";
import ProjectsView from "./modules/Projects/ProjectsView";
import SettingsView from "./modules/Settings/SettingsView";

function GlobalKeyListeners() {
  const { setIsSearchOpen, setIsCopilotOpen } = useApp();

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl+K or Cmd+K: Open Global Search
      if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      // Ctrl+Enter or Cmd+Enter: Toggle Aegis Coach Chat
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        setIsCopilotOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setIsSearchOpen, setIsCopilotOpen]);

  return null;
}

function MainContent() {
  const { activeView } = useApp();

  return (
    <main className="main-content">
      {activeView === "dashboard"   && <DashboardView />}
      {activeView === "university"  && <AcademicEngineView />}
      {activeView === "timetable"   && <TimetableView />}
      {activeView === "cyber"       && <CyberProgressionView />}
      {activeView === "workspace"   && <WorkspaceView />}
      {activeView === "goals"       && <GoalsView />}
      {activeView === "career"      && <CareerView />}
      {activeView === "ctfs"        && <CTFsView />}
      {activeView === "projects"    && <ProjectsView />}
      {activeView === "settings"    && <SettingsView />}
    </main>
  );
}

export default function App() {
  return (
    <AppProvider>
      <GlobalKeyListeners />
      <div className="app-layout">
        {/* Left Sidebar */}
        <Navigation />

        {/* Right column: topbar + content */}
        <div className="app-body">
          <TopBar />
          <MainContent />
        </div>

        {/* Overlays & widgets */}
        <AudioPlayer />
        <AIChatBot />
        <StudySessionModal />
        <GlobalSearchModal />
        <Toast />
      </div>
    </AppProvider>
  );
}
