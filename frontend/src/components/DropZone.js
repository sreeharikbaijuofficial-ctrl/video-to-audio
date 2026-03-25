import React, { useRef, useState } from "react";
import "./DropZone.css";

const ACCEPTED = [".mp4", ".mov", ".mkv", ".webm"];
const ACCEPTED_MIME = ["video/mp4", "video/quicktime", "video/x-matroska", "video/webm"];

export default function DropZone({ file, onChange }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (f) => {
    if (!f) return;
    if (!ACCEPTED_MIME.includes(f.type) && !ACCEPTED.some((ext) => f.name.endsWith(ext))) {
      alert("Unsupported file type. Please use mp4, mov, mkv, or webm.");
      return;
    }
    onChange(f);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div
      className={`dropzone ${dragging ? "dropzone--dragging" : ""} ${file ? "dropzone--filled" : ""}`}
      onClick={() => !file && inputRef.current.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(",")}
        style={{ display: "none" }}
        onChange={(e) => handleFile(e.target.files[0])}
      />

      {!file ? (
        <div className="dropzone__empty">
          <div className="dropzone__icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M15 10l4.553-2.07A1 1 0 0121 8.845v6.31a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"/>
            </svg>
          </div>
          <p className="dropzone__label">Drop video here or <span className="dropzone__link">browse</span></p>
          <p className="dropzone__hint">MP4 · MOV · MKV · WEBM — up to 500MB</p>
        </div>
      ) : (
        <div className="dropzone__filled">
          <div className="dropzone__file-icon">▶</div>
          <div className="dropzone__file-info">
            <p className="dropzone__filename">{file.name}</p>
            <p className="dropzone__filesize">{formatSize(file.size)}</p>
          </div>
          <button
            className="dropzone__remove"
            onClick={(e) => { e.stopPropagation(); onChange(null); }}
            title="Remove file"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
