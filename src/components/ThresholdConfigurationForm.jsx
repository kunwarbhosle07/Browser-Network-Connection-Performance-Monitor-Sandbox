import React from 'react';
import { useNetworkStore } from '../store/networkStore';
import { AlertTriangle } from 'lucide-react';

export function ThresholdConfigurationForm() {
  const thresholdSettings = useNetworkStore((state) => state.thresholdSettings);
  const updateThresholds = useNetworkStore((state) => state.updateThresholds);

  const handleLatencyChange = (e) => {
    const val = Math.max(0, parseInt(e.target.value, 10) || 0);
    updateThresholds({ latencyWarningLimit: val });
  };

  const handleSizeChange = (e) => {
    const val = Math.max(0, parseInt(e.target.value, 10) || 0);
    updateThresholds({ maxAssetSizeLimit: val });
  };

  return (
    <div className="threshold-form">
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
        <AlertTriangle size={16} color="var(--text-warning)" />
        <span style={{ fontWeight: 'bold' }}>Alert Thresholds:</span>
      </div>

      {/* Latency Limit Input */}
      <div className="form-group">
        <label htmlFor="latency-limit">Latency Warning Limit:</label>
        <input
          id="latency-limit"
          type="number"
          className="form-input"
          value={thresholdSettings.latencyWarningLimit}
          onChange={handleLatencyChange}
          min="0"
          placeholder="200"
        />
        <span style={{ color: 'var(--text-secondary)', fontSize: '10pt' }}>ms</span>
      </div>

      {/* Size Limit Input */}
      <div className="form-group">
        <label htmlFor="size-limit">Max Asset Size Limit:</label>
        <input
          id="size-limit"
          type="number"
          className="form-input"
          style={{ width: '130px' }}
          value={thresholdSettings.maxAssetSizeLimit}
          onChange={handleSizeChange}
          min="0"
          placeholder="1048576"
        />
        <span style={{ color: 'var(--text-secondary)', fontSize: '10pt' }}>bytes</span>
      </div>
      
      <div style={{ fontSize: '9pt', color: 'var(--text-secondary)', fontStyle: 'italic', marginLeft: 'auto' }}>
        Rows exceeding these thresholds are highlighted in the grid.
      </div>
    </div>
  );
}

export default ThresholdConfigurationForm;
