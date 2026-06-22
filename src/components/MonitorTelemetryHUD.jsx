import React from 'react';
import { useNetworkStore } from '../store/networkStore';
import { generateJSONReport, downloadJSON } from '../utils/snapshotManager';
import { Download, Info } from 'lucide-react';

export function MonitorTelemetryHUD() {
  const resources = useNetworkStore((s) => s.resources);
  const connectionInfo = useNetworkStore((s) => s.connectionInfo);
  const networkClass = useNetworkStore((s) => s.networkClass);
  const observerLatency = useNetworkStore((s) => s.observerLatency);
  const totalBytesDownloaded = useNetworkStore((s) => s.totalBytesDownloaded);
  const thresholdSettings = useNetworkStore((s) => s.thresholdSettings);
  const onlineStatus = useNetworkStore((s) => s.onlineStatus);

  // Compute stats
  const totalCount = resources.length;
  const avgTTFB = totalCount > 0
    ? Number((resources.reduce((acc, r) => acc + (r.ttfb || 0), 0) / totalCount).toFixed(1))
    : 0;

  const totalMB = Number((totalBytesDownloaded / (1024 * 1024)).toFixed(2));

  const handleExportJSON = () => {
    const reportData = generateJSONReport({
      resources,
      connectionInfo,
      networkClass,
      observerLatency,
      totalBytesDownloaded,
      thresholdSettings,
      onlineStatus,
    });
    downloadJSON(reportData, `network-telemetry-report-${Date.now()}.json`);
  };

  return (
    <div className="telemetry-hud">
      {/* Aggregated telemetry stat blocks */}
      <div className="telemetry-stats">
        <div className="stat-item">
          <span className="stat-label">Total Assets</span>
          <span className="stat-value">{totalCount}</span>
        </div>

        <div className="stat-item" title="Average Time To First Byte">
          <span className="stat-label">Avg TTFB</span>
          <span className="stat-value" style={{ color: 'var(--phase-ttfb)' }}>{avgTTFB} ms</span>
        </div>

        <div className="stat-item">
          <span className="stat-label">Downloaded</span>
          <span className="stat-value" style={{ color: 'var(--phase-download)' }}>{totalMB} MB</span>
        </div>

        <div className="stat-item" title="Duration taken to parse performance entries by the observer callback">
          <span className="stat-label">Observer Latency</span>
          <span className="stat-value">{observerLatency} ms</span>
        </div>

        <div className="stat-item">
          <span className="stat-label">Connection Profile</span>
          <span className="stat-value" style={{ color: networkClass.color }}>
            {connectionInfo.effectiveType} ({networkClass.grade})
          </span>
        </div>
      </div>

      {/* JSON Download Trigger */}
      <button
        className="action-btn"
        style={{ backgroundColor: '#2d2d30', borderColor: '#409eff', color: '#409eff' }}
        onClick={handleExportJSON}
        title="Download complete timeline telemetry state as a JSON file."
      >
        <Download size={14} />
        Download JSON Report
      </button>
    </div>
  );
}

export default MonitorTelemetryHUD;
