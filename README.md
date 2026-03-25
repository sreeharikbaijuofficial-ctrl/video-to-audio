# SoundRip — Video to Audio Converter

A full-stack web app to convert video files (MP4, MOV, MKV, WEBM) to audio (MP3, AAC, M4A) using React + Node.js + FFmpeg.

---

## 📁 Folder Structure

```
video-to-audio/
├── backend/
│   ├── uploads/          ← temporary video uploads (auto-created)
│   ├── outputs/          ← converted audio files (auto-created)
│   ├── server.js         ← Express API server
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── DropZone.js   ← Drag & drop file upload
    │   │   ├── DropZone.css
    │   │   ├── ProgressBar.js
    │   │   └── ProgressBar.css
    │   ├── App.js            ← Main React app
    │   ├── App.css
    │   ├── index.js
    │   └── index.css
    └── package.json
```

---

## ⚙️ Prerequisites

- **Node.js** v16+ — https://nodejs.org
- **FFmpeg** — see installation below

---

## 🔧 Step 1 — Install FFmpeg

### macOS (Homebrew)
```bash
brew install ffmpeg
```

### Windows
1. Download from https://ffmpeg.org/download.html
2. Extract and add the `bin/` folder to your System PATH
3. Verify: `ffmpeg -version`

### Ubuntu / Debian
```bash
sudo apt update && sudo apt install ffmpeg
```

### Verify installation
```bash
ffmpeg -version
```

---

## 🚀 Step 2 — Run the Backend

```bash
cd video-to-audio/backend

# Install dependencies
npm install

# Start the server
npm start
# or for auto-reload during development:
npm run dev
```

Server runs at: **http://localhost:5000**

### Backend npm packages:
| Package | Purpose |
|---|---|
| `express` | HTTP server |
| `cors` | Allow frontend requests |
| `multer` | Handle file uploads |
| `fluent-ffmpeg` | FFmpeg wrapper for Node.js |
| `nodemon` | Dev auto-reload |

---

## 🖥️ Step 3 — Run the Frontend

```bash
cd video-to-audio/frontend

# Install dependencies
npm install

# Start the React app
npm start
```

App opens at: **http://localhost:3000**

The `"proxy": "http://localhost:5000"` in `frontend/package.json` automatically routes API calls to the backend — no CORS issues.

### Frontend npm packages:
| Package | Purpose |
|---|---|
| `react` | UI framework |
| `axios` | HTTP requests with upload progress |
| `react-scripts` | Create React App tooling |

---

## 🎯 How It Works

1. User drags/drops or selects a video file (MP4, MOV, MKV, WEBM)
2. Selects output format: **MP3**, **AAC**, or **M4A**
3. Clicks **Convert** — the video is uploaded to the backend
4. FFmpeg strips the video and extracts audio in the selected format
5. The converted audio file downloads automatically in the browser
6. Temp files are deleted from the server after 60 seconds

---

## 🔌 API Reference

### `POST /convert?format=mp3|aac|m4a`

| Field | Type | Description |
|---|---|---|
| `video` | FormData file | Video file to convert |
| `format` | Query param | `mp3`, `aac`, or `m4a` |

**Response:** Binary audio file download

**Error response:**
```json
{ "error": "Error message here" }
```

### `GET /health`
Returns `{ "status": "ok" }` — use to verify server is running.

---

## 🛠️ Troubleshooting

**"FFmpeg not found" error**
→ Make sure FFmpeg is installed and in your PATH. Run `ffmpeg -version` in terminal.

**CORS errors**
→ Make sure both servers are running. The proxy in `frontend/package.json` handles this automatically.

**Port already in use**
→ Backend uses port 5000, frontend uses 3000. Kill existing processes or change ports.

**File too large**
→ Max upload size is 500MB. Edit `limits.fileSize` in `server.js` to change this.

---

## 📝 Notes

- Uploaded files and converted files are stored temporarily and auto-deleted after 60 seconds
- No files are stored permanently on the server
- Max file size: 500MB
