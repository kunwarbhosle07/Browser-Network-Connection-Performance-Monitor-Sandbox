/**
 * Utility for formatting and triggering downloads of session telemetry snapshots.
 */
export function generateJSONReport(state) {
  const report = {
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    connection: state.connectionInfo,
    networkClassification: state.networkClass,
    thresholdSettings: state.thresholdSettings,
    onlineStatus: state.onlineStatus ? 'Online' : 'Offline',
    summaryStatistics: {
      totalResourcesCount: state.resources.length,
      totalBytesDownloaded: state.totalBytesDownloaded,
      averageTTFB: calculateAverageTTFB(state.resources),
      averageDuration: calculateAverageDuration(state.resources),
      observerLatencyMs: state.observerLatency,
    },
    resources: state.resources,
  };

  return JSON.stringify(report, null, 2);
}

export function downloadJSON(jsonString, filename = 'network-telemetry-report.json') {
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function calculateAverageTTFB(resources) {
  if (resources.length === 0) return 0;
  const sum = resources.reduce((acc, r) => acc + (r.ttfb || 0), 0);
  return Number((sum / resources.length).toFixed(2));
}

function calculateAverageDuration(resources) {
  if (resources.length === 0) return 0;
  const sum = resources.reduce((acc, r) => acc + (r.duration || 0), 0);
  return Number((sum / resources.length).toFixed(2));
}
