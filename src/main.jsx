import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error("Personal OS Error caught by boundary:", error, info);
    this.setState({ info });
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: "40px",
          color: "#fff",
          background: "#0b0f19",
          minHeight: "100vh",
          fontFamily: "system-ui, sans-serif"
        }}>
          <h1 style={{ color: "#f43f5e", marginBottom: "16px" }}>⚡ Aegis OS Encountered an Error</h1>
          <p style={{ marginBottom: "16px", color: "#94a3b8" }}>
            The UI encountered an issue rendering:
          </p>
          <pre style={{
            background: "#1e293b",
            padding: "20px",
            borderRadius: "8px",
            color: "#f87171",
            overflowX: "auto",
            fontSize: "0.9rem"
          }}>
            {this.state.error?.toString()}
            {this.state.info?.componentStack}
          </pre>
          <button 
            onClick={() => {
              localStorage.clear();
              window.location.reload();
            }}
            style={{
              marginTop: "20px",
              padding: "10px 20px",
              background: "#00f2fe",
              border: "none",
              borderRadius: "8px",
              color: "#070a12",
              fontWeight: "bold",
              cursor: "pointer"
            }}
          >
            Clear Local Cache & Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
