import React from 'react';
import NetworkActionStrip from './NetworkActionStrip';
import ThresholdConfigurationForm from './ThresholdConfigurationForm';

export function MonitorConsole() {
  return (
    <div className="console-panel">
      <NetworkActionStrip />
      <ThresholdConfigurationForm />
    </div>
  );
}

export default MonitorConsole;
