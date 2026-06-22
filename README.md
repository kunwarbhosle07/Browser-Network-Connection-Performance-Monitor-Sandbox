# Browser Network Connection Performance Monitor Sandbox

A premium, frontend-only real-time network diagnostics dashboard mimicking the **Chrome DevTools Network tab**. It monitors and parses resource loading timings and compiles visual telemetry stats directly from the browser's APIs.

## 🚀 Features

- **Chrome DevTools-like Waterfall**: Segmented SVG timelines representing DNS, TCP, TLS, TTFB (Latency), and Download stages of each loaded asset.
- **Real-Time KPI Panels**: Tracks and displays current connection profile (RTT, downlink bandwidth speed, online/offline indicators, and dynamic grade classification).
- **Interactive Console Actions**:
  - **Force Asset Re-Fetch**: Downloads CDN scripts, styles, images, and fonts with randomized cache-busting keys to record fresh network timings.
  - **Purge Timeline**: Clears recorded resource rows from the workbench.
  - **Flush Cache**: Empties standard caches.
  - **Snapshot System**: Captures session state and saves/loads snapshots instantly from `localStorage` across page refreshes.
- **Custom Alert Thresholds**: Allows custom latency warning thresholds (ms) and file size warning limits (bytes) to automatically highlight slow/bloated resource rows.
- **Live Recharts Panels**: Four dynamic visual graphs updating in real-time:
  1. *TTFB History* (Line Chart)
  2. *Resource Sizes* (Bar Chart)
  3. *Asset Type Distribution* (Pie Chart)
  4. *Session Latency Trends* (Area Chart with moving average duration)
- **JSON Telemetry Exports**: Allows exporting full workbench stats as a formatted `.json` report file.
- **Strict Visual Requirements**: Enforces standard **Times New Roman font** at **12pt** size throughout the entire DOM.

---

## 🛠️ Tech Stack & Requirements

- **Framework**: ReactJS + Vite (JavaScript)
- **State Management**: Zustand (with localStorage persistence)
- **Data Visualization**: Recharts
- **Icons**: Lucide React
- **Styling**: Vanilla CSS Variables, Grid, and Flexbox layouts (No Tailwind)
- **Font**: Times New Roman, 12pt throughout all DOM components

---

## 📂 Project Structure

```text
src/
├── components/
│   ├── ConnectionStatusCardPanel.jsx
│   ├── DiagnosticsStage.jsx
│   ├── MonitorConsole.jsx
│   ├── MonitorTelemetryHUD.jsx
│   ├── NetworkActionStrip.jsx
│   ├── ResourceRow.jsx
│   ├── ResourceWaterfallDataGrid.jsx
│   ├── TelemetryChart.jsx
│   ├── ThresholdConfigurationForm.jsx
│   └── WaterfallTimelineBar.jsx
├── hooks/
│   ├── useNetworkInfo.js
│   ├── useOnlineStatus.js
│   └── usePerformanceObserver.js
├── store/
│   └── networkStore.js
├── styles/
│   ├── global.css
│   └── monitor.css
├── utils/
│   ├── networkClassifier.js
│   ├── snapshotManager.js
│   └── timingParser.js
├── App.jsx
├── index.css
└── main.jsx
```

---

## 💻 Setup and Run Instructions

To run the application locally on your system, execute the following commands in the project folder:

### 1. Install Dependencies
```bash
npm install
```

### 2. Launch Local Development Server
```bash
npm run dev
```

### 3. Open in Browser
Once running, click on the local link output by Vite (usually `http://localhost:5173`) to open the app.

---

## 💡 How to Test & Populate Data

1. **Wait for Page Load**: On first load, the `PerformanceObserver` automatically grabs the navigation entry and all page initialization assets.
2. **Generate New Traffic**: Click **"Force Asset Re-Fetch"** in the top console. This issues asynchronous requests to various CDN assets (libraries, CSS files, images, fonts) with custom cache-busters, adding new timing entries to your list.
3. **Change Alert Limits**: Set the Latency Warning Limit to a low value (e.g., `50ms`) or the Max Asset Size Limit (e.g., `20000` bytes). Observe rows that violate those rules highlight in gold warning backgrounds.
4. **Filter & Sort**: Click filter buttons (JS, CSS, Images, Fonts) or click table headers (e.g., Size, Total Time) to filter and order logs.
5. **Capture & Load Snapshots**: Type a name in the Left Sidebar form, hit "Save" (or capture from the top strip), reload the browser, and click the snapshot in the list to restore it.
6. **Download Report**: Click the **"Download JSON Report"** button in the bottom HUD to inspect the raw performance metrics output.
