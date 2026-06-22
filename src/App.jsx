import React from 'react';
import usePerformanceObserver from './hooks/usePerformanceObserver';
import useNetworkInfo from './hooks/useNetworkInfo';
import useOnlineStatus from './hooks/useOnlineStatus';

import MonitorConsole from './components/MonitorConsole';
import DiagnosticsStage from './components/DiagnosticsStage';
import TelemetryChart from './components/TelemetryChart';
import MonitorTelemetryHUD from './components/MonitorTelemetryHUD';

// Import local stylesheet systems
import './styles/global.css';
import './styles/monitor.css';

import { Activity } from 'lucide-react';

export function App() {
  // Initialize hooks to start collecting telemetry in the background
  usePerformanceObserver();
  useNetworkInfo();
  useOnlineStatus();

  return (
    <div className="dashboard-container">
      {/* 1. App Header */}
      <header className="app-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Activity color="#409eff" size={20} />
          <span className="app-title">Browser Network Connection Performance Monitor Sandbox</span>
        </div>
        <div style={{ fontSize: '10pt', color: 'var(--text-secondary)' }}>
          Real-time network diagnostic suite mimicking Chrome DevTools Network panel.
        </div>
      </header>

      {/* 2. Top Control Panel (Console controls + filters + thresholds) */}
      <MonitorConsole />

      {/* 3. Center Diagnostics (KPIs & waterfall data grid) */}
      <DiagnosticsStage />

      {/* 4. Real-time Recharts panel (Line, Bar, Pie, Area) */}
      <TelemetryChart />

      {/* 5. Bottom Docked HUD */}
      <MonitorTelemetryHUD />
    </div>
  );
}

export default App;
