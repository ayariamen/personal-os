// AudioPlayer.jsx - Persistent Ambient Focus YouTube Player Dock

import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { AUDIO_STREAMS } from "../data/initialData";
import { Headphones, Play, Pause, ChevronUp, ChevronDown, Volume2, Music, ExternalLink } from "lucide-react";

export default function AudioPlayer() {
  const { audioState, setAudioState } = useApp();
  const [customInput, setCustomInput] = useState("");
  const [showCustomModal, setShowCustomModal] = useState(false);

  const currentStream = AUDIO_STREAMS.find(s => s.id === audioState.streamId) || AUDIO_STREAMS[0];

  const handleTogglePlay = () => {
    setAudioState(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
  };

  const handleSelectStream = (streamId) => {
    setAudioState(prev => ({ ...prev, streamId, isPlaying: true }));
  };

  const handleApplyCustomUrl = (e) => {
    e.preventDefault();
    if (!customInput) return;
    // Extract youtube ID
    let ytId = customInput.trim();
    if (ytId.includes("v=")) {
      ytId = ytId.split("v=")[1].split("&")[0];
    } else if (ytId.includes("youtu.be/")) {
      ytId = ytId.split("youtu.be/")[1].split("?")[0];
    }
    setAudioState(prev => ({
      ...prev,
      streamId: "custom",
      customUrl: ytId,
      isPlaying: true
    }));
    setShowCustomModal(false);
  };

  const activeYoutubeId = audioState.streamId === "custom" 
    ? audioState.customUrl 
    : currentStream.youtubeId;

  return (
    <>
      <div 
        style={{
          position: "fixed",
          bottom: "16px",
          right: "16px",
          zIndex: 900,
          background: "rgba(15, 22, 39, 0.92)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(0, 242, 254, 0.25)",
          borderRadius: "14px",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5), 0 0 15px rgba(0, 242, 254, 0.15)",
          padding: audioState.isMinimized ? "8px 14px" : "14px",
          width: audioState.isMinimized ? "auto" : "330px",
          transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)"
        }}
      >
        {/* Minimized Bar */}
        {audioState.isMinimized ? (
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{
              width: "28px",
              height: "28px",
              borderRadius: "8px",
              background: audioState.isPlaying ? "rgba(0, 242, 254, 0.2)" : "rgba(255, 255, 255, 0.05)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: audioState.isPlaying ? "var(--cyan-primary)" : "var(--text-muted)"
            }}>
              <Headphones size={15} />
            </div>

            <div style={{ maxWidth: "160px" }}>
              <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {audioState.isPlaying ? currentStream.title.split("—")[0] : "Focus Radio"}
              </div>
              <div style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>
                {audioState.isPlaying ? "Playing continuously" : "Paused"}
              </div>
            </div>

            <button
              onClick={handleTogglePlay}
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                background: "var(--cyan-primary)",
                border: "none",
                color: "#070a12",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                boxShadow: "0 0 10px rgba(0, 242, 254, 0.4)"
              }}
            >
              {audioState.isPlaying ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
            </button>

            <button
              onClick={() => setAudioState(prev => ({ ...prev, isMinimized: false }))}
              style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer", display: "flex", padding: "4px" }}
              title="Expand Player"
            >
              <ChevronUp size={16} />
            </button>
          </div>
        ) : (
          /* Expanded Player */
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Headphones size={16} color="var(--cyan-primary)" />
                <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#fff" }}>Focus Audio Station</span>
              </div>
              <button
                onClick={() => setAudioState(prev => ({ ...prev, isMinimized: true }))}
                style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: "2px" }}
                title="Minimize Player"
              >
                <ChevronDown size={16} />
              </button>
            </div>

            {/* Current Playing Badge */}
            <div style={{
              background: "rgba(11, 15, 25, 0.7)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "10px",
              padding: "10px",
              marginBottom: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
            }}>
              <div style={{ overflow: "hidden", paddingRight: "8px" }}>
                <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {audioState.streamId === "custom" ? "Custom YouTube Stream" : currentStream.title}
                </div>
                <div style={{ fontSize: "0.7rem", color: "var(--cyan-primary)" }}>
                  {audioState.streamId === "custom" ? "User Provided" : currentStream.tag}
                </div>
              </div>

              <button
                onClick={handleTogglePlay}
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: audioState.isPlaying ? "var(--cyan-primary)" : "rgba(255, 255, 255, 0.1)",
                  border: "none",
                  color: audioState.isPlaying ? "#070a12" : "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  flexShrink: 0,
                  boxShadow: audioState.isPlaying ? "0 0 14px rgba(0, 242, 254, 0.5)" : "none"
                }}
              >
                {audioState.isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
              </button>
            </div>

            {/* Presets List */}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "12px" }}>
              {AUDIO_STREAMS.map(stream => {
                const isSelected = audioState.streamId === stream.id;
                return (
                  <button
                    key={stream.id}
                    onClick={() => handleSelectStream(stream.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "7px 10px",
                      borderRadius: "8px",
                      background: isSelected ? "rgba(0, 242, 254, 0.12)" : "rgba(255, 255, 255, 0.03)",
                      border: isSelected ? "1px solid rgba(0, 242, 254, 0.35)" : "1px solid transparent",
                      color: isSelected ? "#fff" : "var(--text-muted)",
                      cursor: "pointer",
                      fontSize: "0.78rem",
                      textAlign: "left",
                      transition: "all 0.15s"
                    }}
                  >
                    <span>{stream.title.split("—")[0]}</span>
                    <span style={{ fontSize: "0.68rem", opacity: 0.7 }}>{stream.tag}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom URL Trigger */}
            <button
              onClick={() => setShowCustomModal(true)}
              style={{
                width: "100%",
                padding: "6px",
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px dashed var(--border-subtle)",
                borderRadius: "8px",
                color: "var(--text-muted)",
                fontSize: "0.75rem",
                cursor: "pointer"
              }}
            >
              + Custom YouTube Link / ID
            </button>
          </div>
        )}

        {/* Hidden persistent iframe for continuous audio playback without reloading */}
        <div style={{ position: "absolute", width: "1px", height: "1px", opacity: 0, pointerEvents: "none", overflow: "hidden" }}>
          {activeYoutubeId && (
            <iframe
              id="persistent-yt-audio"
              title="Continuous Focus Radio"
              width="200"
              height="200"
              src={`https://www.youtube-nocookie.com/embed/${activeYoutubeId}?enablejsapi=1&autoplay=${audioState.isPlaying ? 1 : 0}&loop=1`}
              allow="autoplay; encrypted-media"
            />
          )}
        </div>
      </div>

      {/* Custom Stream Input Modal */}
      {showCustomModal && (
        <div className="modal-overlay" onClick={() => setShowCustomModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: "420px", padding: "20px" }}>
            <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "8px", color: "#fff" }}>
              Enter YouTube Video / Stream
            </h3>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "14px" }}>
              Paste any YouTube video URL or ID (e.g. your favorite lofi stream, ambient mix, or soundtrack).
            </p>
            <form onSubmit={handleApplyCustomUrl}>
              <input
                type="text"
                placeholder="https://www.youtube.com/watch?v=..."
                className="input-field"
                value={customInput}
                onChange={e => setCustomInput(e.target.value)}
                autoFocus
                style={{ marginBottom: "14px" }}
              />
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowCustomModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Play Stream
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
