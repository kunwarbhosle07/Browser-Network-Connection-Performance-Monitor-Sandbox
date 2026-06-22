import React from 'react';

/**
 * SVG Timeline bar representing connection phases for a resource.
 * Scaled relative to the maximum timeline duration in the current session.
 */
export function WaterfallTimelineBar({ resource, maxTotalTime }) {
  const { startTime, duration, dns, tcp, tls, ttfb, download } = resource;

  const maxTime = maxTotalTime || 1;

  // Calculate percentages relative to the session timeline limit
  const startPercent = (startTime / maxTime) * 100;
  const dnsWidth = (dns / maxTime) * 100;
  const tcpWidth = (tcp / maxTime) * 100;
  const tlsWidth = (tls / maxTime) * 100;
  const ttfbWidth = (ttfb / maxTime) * 100;
  const downloadWidth = (download / maxTime) * 100;
  const totalWidth = (duration / maxTime) * 100;

  // Stacking calculation
  const dnsStart = startPercent;
  const tcpStart = dnsStart + dnsWidth;
  const tlsStart = tcpStart + tcpWidth;
  const ttfbStart = tlsStart + tlsWidth;
  const downloadStart = ttfbStart + ttfbWidth;

  const hasPhases = (dns + tcp + tls + ttfb + download) > 0;

  // Create a tooltip explaining the details
  const tooltipText = `
Start Time: ${startTime.toFixed(2)} ms
Total Duration: ${duration.toFixed(2)} ms
------------------------
DNS Lookup: ${dns.toFixed(2)} ms
TCP Connect: ${tcp.toFixed(2)} ms
TLS Handshake: ${tls.toFixed(2)} ms
TTFB (Latency): ${ttfb.toFixed(2)} ms
Download: ${download.toFixed(2)} ms
  `.trim();

  return (
    <div className="waterfall-cell" title={tooltipText}>
      <svg className="waterfall-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
        {hasPhases ? (
          <>
            {/* DNS Segment */}
            {dnsWidth > 0 && (
              <rect x={dnsStart} y="15" width={Math.max(0.5, dnsWidth)} height="70" fill="var(--phase-dns)" />
            )}
            {/* TCP Segment */}
            {tcpWidth > 0 && (
              <rect x={tcpStart} y="15" width={Math.max(0.5, tcpWidth)} height="70" fill="var(--phase-tcp)" />
            )}
            {/* TLS Segment */}
            {tlsWidth > 0 && (
              <rect x={tlsStart} y="15" width={Math.max(0.5, tlsWidth)} height="70" fill="var(--phase-tls)" />
            )}
            {/* TTFB Segment */}
            {ttfbWidth > 0 && (
              <rect x={ttfbStart} y="15" width={Math.max(0.5, ttfbWidth)} height="70" fill="var(--phase-ttfb)" />
            )}
            {/* Download Segment */}
            {downloadWidth > 0 && (
              <rect x={downloadStart} y="15" width={Math.max(0.5, downloadWidth)} height="70" fill="var(--phase-download)" />
            )}
          </>
        ) : (
          /* Fallback bar if detailed timing metrics are hidden/missing */
          <rect x={startPercent} y="30" width={Math.max(0.5, totalWidth)} height="40" fill="#666" />
        )}
      </svg>
    </div>
  );
}

export default WaterfallTimelineBar;
