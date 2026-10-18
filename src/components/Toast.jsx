// Toast.jsx - Dynamic floating status notifications

import React from "react";
import { useApp } from "../context/AppContext";
import { CheckCircle, AlertCircle, Info } from "lucide-react";

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;

  const isSuccess = toast.type === "success";
  const isError = toast.type === "error";

  return (
    <div style={{
      position: "fixed",
      top: "70px",
      right: "24px",
      zIndex: 1100,
      display: "flex",
      alignItems: "center",
      gap: "10px",
      padding: "12px 18px",
      borderRadius: "12px",
      background: isSuccess ? "rgba(16, 185, 129, 0.95)" : isError ? "rgba(244, 63, 94, 0.95)" : "rgba(30, 41, 59, 0.95)",
      backdropFilter: "blur(12px)",
      color: "#ffffff",
      boxShadow: "0 10px 25px rgba(0, 0, 0, 0.4)",
      fontSize: "0.86rem",
      fontWeight: 600,
      animation: "scaleUp 0.2s cubic-bezier(0.16, 1, 0.3, 1)"
    }}>
      {isSuccess ? <CheckCircle size={18} /> : isError ? <AlertCircle size={18} /> : <Info size={18} />}
      <span>{toast.message}</span>
    </div>
  );
}
