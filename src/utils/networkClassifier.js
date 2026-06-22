/**
 * Classifies network quality based on RTT (Round Trip Time) and downlink bandwidth.
 * 
 * Rules:
 * - Excellent: RTT < 100ms and downlink > 10 Mbps
 * - Good: RTT < 200ms
 * - Poor: RTT < 500ms
 * - Very Poor: otherwise
 */
export function classifyNetwork(rtt, downlink) {
  // Safe default fallback check
  const R = rtt !== undefined && rtt !== null ? rtt : 100; // default to good 100ms
  const D = downlink !== undefined && downlink !== null ? downlink : 10; // default to good 10 Mbps

  if (R < 100 && D > 10) {
    return {
      grade: 'Excellent',
      class: 'grade-excellent',
      color: '#67c23a',
    };
  } else if (R < 200) {
    return {
      grade: 'Good',
      class: 'grade-good',
      color: '#409eff',
    };
  } else if (R < 500) {
    return {
      grade: 'Poor',
      class: 'grade-poor',
      color: '#e6a23c',
    };
  } else {
    return {
      grade: 'Very Poor',
      class: 'grade-verypoor',
      color: '#f44336',
    };
  }
}
