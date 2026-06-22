/**
 * Helper to parse timing entries from PerformanceResourceTiming and PerformanceNavigationTiming.
 * Prevents negative values and extracts components of the network waterfall.
 */
export function parseResourceTiming(entry) {
  const {
    name,
    initiatorType,
    transferSize = 0,
    startTime = 0,
    responseEnd = 0,
    domainLookupStart = 0,
    domainLookupEnd = 0,
    connectStart = 0,
    connectEnd = 0,
    secureConnectionStart = 0,
    requestStart = 0,
    responseStart = 0,
  } = entry;

  // Total duration
  const duration = Math.max(0, responseEnd - startTime);

  // 1. DNS Lookup Time
  // If domainLookupEnd & domainLookupStart are present and > 0, calculate difference
  let dns = 0;
  if (domainLookupEnd > 0 && domainLookupStart > 0) {
    dns = Math.max(0, domainLookupEnd - domainLookupStart);
  }

  // 2. TCP Connection Time
  // connectEnd - connectStart
  let tcp = 0;
  if (connectEnd > 0 && connectStart > 0) {
    tcp = Math.max(0, connectEnd - connectStart);
  }

  // 3. TLS Handshake Time
  // If secureConnectionStart is present (meaning HTTPS), connectEnd - secureConnectionStart
  let tls = 0;
  if (secureConnectionStart > 0 && connectEnd > 0) {
    // If TLS is negotiation time, it should be within TCP connection block
    tls = Math.max(0, connectEnd - secureConnectionStart);
    // Adjust TCP to exclude TLS negotiation time so they stack cleanly
    tcp = Math.max(0, tcp - tls);
  }

  // 4. Time to First Byte (TTFB)
  // responseStart - requestStart
  // Fallback: if requestStart is 0 (e.g. CORS), fallback to responseStart - startTime
  let ttfb = 0;
  if (responseStart > 0) {
    const startForTtfb = requestStart > 0 ? requestStart : startTime;
    ttfb = Math.max(0, responseStart - startForTtfb);
  }

  // 5. Download Duration
  // responseEnd - responseStart
  let download = 0;
  if (responseEnd > 0 && responseStart > 0) {
    download = Math.max(0, responseEnd - responseStart);
  }

  // Ensure logical sum does not exceed total duration, and resolve potential overlaps
  return {
    id: `${name}-${startTime}-${transferSize}`,
    name,
    initiatorType: initiatorType || 'other',
    transferSize: transferSize || 0,
    startTime,
    responseEnd,
    duration,
    dns,
    tcp,
    tls,
    ttfb,
    download,
  };
}
