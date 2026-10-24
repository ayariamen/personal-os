// App.jsx - Main Application Shell & Master Controller

import React from "react";
import { AppProvider, useApp } from "./context/AppContext";
import Navigation from "./components/Navigation";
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
    <main style={{ minHeight: "calc(100vh - 65px)", paddingBottom: "100px" }}>
      {activeView === "dashboard" && <DashboardView />}
      {activeView === "university" && <AcademicEngineView />}
      {activeView === "timetable" && <TimetableView />}
      {activeView === "cyber" && <CyberProgressionView />}
      {activeView === "workspace" && <WorkspaceView />}
      {activeView === "goals" && <GoalsView />}
      {activeView === "career" && <CareerView />}
    </main>
  );
}

export default function App() {
  return (
    <AppProvider>
      <div className="app-shell" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <Navigation />
        <MainContent />
        <AudioPlayer />
        <AIChatBot />
        <StudySessionModal />
        <GlobalSearchModal />
        <Toast />
      </div>
    </AppProvider>
  );
}
