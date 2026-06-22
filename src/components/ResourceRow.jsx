import React from 'react';
import WaterfallTimelineBar from './WaterfallTimelineBar';
import { useNetworkStore } from '../store/networkStore';

/**
 * Format bytes to readable string (e.g., KB or MB).
 */
function formatBytes(bytes) {
  if (bytes === 0) return 'cached';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

/**
 * Format durations to a fixed decimal.
 */
function formatMs(ms) {
  if (ms === 0) return '0 ms';
  if (ms < 1) return `${ms.toFixed(2)} ms`;
  return `${ms.toFixed(0)} ms`;
}

export function ResourceRow({ resource, maxTotalTime }) {
  const thresholdSettings = useNetworkStore((state) => state.thresholdSettings);
  
  const { name, initiatorType, transferSize, dns, tcp, tls, ttfb, download, duration } = resource;

  // Check if this row exceeds warning thresholds
  const isSlow = duration > thresholdSettings.latencyWarningLimit;
  const isLarge = transferSize > thresholdSettings.maxAssetSizeLimit;
  const hasWarning = isSlow || isLarge;

  // Extract file name from URL path
  let displayName = name;
  try {
    const url = new URL(name);
    displayName = url.pathname.split('/').pop() || url.hostname;
    if (!displayName) displayName = name;
  } catch (e) {
    // If not a valid URL, keep full name
  }

  // Details for warning title
  let warningReason = '';
  if (isSlow && isLarge) {
    warningReason = `Warning: Latency exceeds ${thresholdSettings.latencyWarningLimit}ms and Size exceeds ${formatBytes(thresholdSettings.maxAssetSizeLimit)}`;
  } else if (isSlow) {
    warningReason = `Warning: Latency exceeds ${thresholdSettings.latencyWarningLimit}ms`;
  } else if (isLarge) {
    warningReason = `Warning: Size exceeds ${formatBytes(thresholdSettings.maxAssetSizeLimit)}`;
  }

  return (
    <tr className={hasWarning ? 'row-warning' : ''} title={hasWarning ? warningReason : name}>
      <td className="resource-name-cell" title={name}>
        {displayName}
      </td>
      <td>{initiatorType}</td>
      <td>{formatBytes(transferSize)}</td>
      <td>{formatMs(dns)}</td>
      <td>{formatMs(tcp)}</td>
      <td>{formatMs(tls)}</td>
      <td>{formatMs(ttfb)}</td>
      <td>{formatMs(download)}</td>
      <td><strong>{formatMs(duration)}</strong></td>
      <td>
        <WaterfallTimelineBar resource={resource} maxTotalTime={maxTotalTime} />
      </td>
    </tr>
  );
}

export default ResourceRow;
