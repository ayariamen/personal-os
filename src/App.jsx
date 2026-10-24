// App.jsx - Main Application Shell with sidebar layout

import React from "react";
import { AppProvider, useApp } from "./context/AppContext";
import Navigation, { TopBar } from "./components/Navigation";
import AudioPlayer from "./components/AudioPlayer";
import StudySessionModal from "./components/StudySessionModal";
import GlobalSearchModal from "./components/GlobalSearchModal";
import Toast from "./components/Toast";
import AIChatBot from "./components/AIChatBot";

import DashboardView from "./modules/Dashboard/DashboardView";
import AcademicEngineView from "./modules/University/AcademicEngineView";
import TimetableView from "./modules/Timetable/TimetableView";
import CyberProgressionView from "./modules/Cybersecurity/CyberProgressionView";
import WorkspaceView from "./modules/Workspace/WorkspaceView";
import GoalsView from "./modules/Goals/GoalsView";
import CareerView from "./modules/Career/CareerView";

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
      {/* Placeholder views for new nav items */}
      {(activeView === "ctfs" || activeView === "projects" || activeView === "settings") && (
        <CyberProgressionView />
      )}
    </main>
  );
}

export default function App() {
  return (
    <AppProvider>
      <div className="app-layout">
        {/* Left Sidebar */}
        <Navigation />

        {/* Right column: topbar + content */}
        <div className="app-body">
          <TopBar />
          <MainContent />
        </div>

        {/* Overlays & floating widgets */}
        <AudioPlayer />
        <AIChatBot />
        <StudySessionModal />
        <GlobalSearchModal />
        <Toast />
      </div>
    </AppProvider>
  );
}
