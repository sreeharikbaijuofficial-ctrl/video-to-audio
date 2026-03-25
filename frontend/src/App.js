import React, { useState, useRef } from "react";
import axios from "axios";
import DropZone from "./components/DropZone";
import ProgressBar from "./components/ProgressBar";
import "./App.css";

const FORMATS = [
  {
    value: "mp3",
    label: "MP3",
    desc: "Most compatible",
    icon: "♫",
  },
  {
    value: "aac",
    label: "AAC",
    desc: "Efficient quality",
    icon: "♬",
  },
  {
    value: "m4a",
    label: "M4A",
    desc: "Apple standard",
    icon: "♩",
  },
];

const STATUS = {
  IDLE: "idle",
  UPLOADING: "uploading",
  CONVERTING: "converting",
  DONE: "done",
  ERROR: "error",
};

export default function App() {
  const [file, setFile] = useState(null);
  const [format, setFormat] = useState("mp3");
  const [status, setStatus] = useState(STATUS.IDLE);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const cancelToken = useRef(null);

  const handleConvert = async () => {
    if (!file) return alert("Please select a video file first.");

    setStatus(STATUS.UPLOADING);
    setProgress(0);
    setErrorMsg("");

    const formData = new FormData();
    formData.append("video", file);

    // Create cancel token for axios
    cancelToken.current = axios.CancelToken.source();

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || ""}/convert?format=${format}`,
        formData,
        {
          responseType: "blob",
          cancelToken: cancelToken.current.token,
          onUploadProgress: (e) => {
            const pct = Math.round((e.loaded * 50) / e.total); // 0–50 for upload
            setProgress(pct);
            if (pct >= 50) setStatus(STATUS.CONVERTING);
          },
        }
      );

      // Simulate conversion progress 50→99 (server-side, no real events)
      let fake = 50;
      const tick = setInterval(() => {
        fake = Math.min(fake + Math.random() * 8 + 2, 99);
        setProgress(Math.round(fake));
        if (fake >= 99) clearInterval(tick);
      }, 300);

      // Wait for response (already received by axios)
      clearInterval(tick);
      setProgress(100);
      setStatus(STATUS.DONE);

      // ── Trigger auto-download ──────────────────────────────────────────────
      const ext = format;
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `converted.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

    } catch (err) {
      if (axios.isCancel(err)) {
        setStatus(STATUS.IDLE);
        return;
      }

      // Parse blob error response
      let message = "Conversion failed. Please try again.";
      if (err.response?.data instanceof Blob) {
        try {
          const text = await err.response.data.text();
          const json = JSON.parse(text);
          message = json.error || message;
        } catch { }
      } else if (err.response?.data?.error) {
        message = err.response.data.error;
      }

      setErrorMsg(message);
      setStatus(STATUS.ERROR);
    }
  };

  const handleCancel = () => {
    if (cancelToken.current) cancelToken.current.cancel("User cancelled.");
    setStatus(STATUS.IDLE);
    setProgress(0);
  };

  const handleReset = () => {
    setFile(null);
    setFormat("mp3");
    setStatus(STATUS.IDLE);
    setProgress(0);
    setErrorMsg("");
  };

  const isProcessing = status === STATUS.UPLOADING || status === STATUS.CONVERTING;
  const isDone = status === STATUS.DONE;
  const isError = status === STATUS.ERROR;

  return (
    <div className="app">
      {/* ── Header ───────────────────────────────────────────────────────────── */}
      <header className="app__header">
        <div className="app__logo">
          <span className="app__logo-mark">◉</span>
          <span className="app__logo-text">SoundRip</span>
        </div>
        <p className="app__tagline">Video → Audio Converter</p>
      </header>

      {/* ── Card ─────────────────────────────────────────────────────────────── */}
      <main className="app__card">

        {/* Step 1 — Upload */}
        <section className="app__section">
          <label className="app__step-label">
            <span className="app__step-num">01</span> Upload Video
          </label>
          <DropZone file={file} onChange={setFile} />
        </section>

        {/* Step 2 — Format */}
        <section className="app__section">
          <label className="app__step-label">
            <span className="app__step-num">02</span> Choose Output Format
          </label>
          <div className="format-grid">
            {FORMATS.map((f) => (
              <button
                key={f.value}
                className={`format-btn ${format === f.value ? "format-btn--active" : ""}`}
                onClick={() => setFormat(f.value)}
                disabled={isProcessing}
              >
                <span className="format-btn__icon">{f.icon}</span>
                <span className="format-btn__label">{f.label}</span>
                <span className="format-btn__desc">{f.desc}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Progress */}
        {isProcessing && (
          <ProgressBar
            progress={progress}
            label={status === STATUS.UPLOADING ? "Uploading…" : "Converting with FFmpeg…"}
          />
        )}

        {/* Error */}
        {isError && (
          <div className="app__error">
            <span className="app__error-icon">⚠</span>
            {errorMsg}
          </div>
        )}

        {/* Success */}
        {isDone && (
          <div className="app__success">
            <span className="app__success-icon">✓</span>
            <div>
              <p className="app__success-title">Conversion complete!</p>
              <p className="app__success-sub">Your {format.toUpperCase()} file downloaded automatically.</p>
            </div>
          </div>
        )}

        {/* ── Action buttons ─────────────────────────────────────────────────── */}
        <div className="app__actions">
          {!isDone ? (
            <>
              <button
                className="btn btn--primary"
                onClick={handleConvert}
                disabled={!file || isProcessing}
              >
                {isProcessing ? (
                  <>
                    <span className="btn__spinner" />
                    {status === STATUS.UPLOADING ? "Uploading…" : "Converting…"}
                  </>
                ) : (
                  <>
                    <span>⊛</span> Convert to {format.toUpperCase()}
                  </>
                )}
              </button>
              {isProcessing && (
                <button className="btn btn--ghost" onClick={handleCancel}>
                  Cancel
                </button>
              )}
            </>
          ) : (
            <button className="btn btn--secondary" onClick={handleReset}>
              ↺ Convert Another File
            </button>
          )}
        </div>

      </main>

      {/* ── Footer ───────────────────────────────────────────────────────────── */}
      <footer className="app__footer">
        Powered by <strong>FFmpeg</strong> · Files are deleted automatically after conversion
      </footer>
    </div>
  );
}
