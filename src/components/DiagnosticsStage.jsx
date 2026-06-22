import React from 'react';
import ConnectionStatusCardPanel from './ConnectionStatusCardPanel';
import ResourceWaterfallDataGrid from './ResourceWaterfallDataGrid';

export function DiagnosticsStage() {
  return (
    <div className="diagnostics-stage">
      <ConnectionStatusCardPanel />
      <ResourceWaterfallDataGrid />
    </div>
  );
}

export default DiagnosticsStage;
