import React from "react";
import "./ProgressBar.css";

export default function ProgressBar({ progress, label }) {
  return (
    <div className="progress-wrap">
      <div className="progress-header">
        <span className="progress-label">{label || "Converting…"}</span>
        <span className="progress-pct">{progress}%</span>
      </div>
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
