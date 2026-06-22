import React, { useState } from 'react';
import { useNetworkStore } from '../store/networkStore';
import { Network, Activity, Globe, Award, ShieldAlert, Trash2 } from 'lucide-react';

export function ConnectionStatusCardPanel() {
  const connectionInfo = useNetworkStore((state) => state.connectionInfo);
  const networkClass = useNetworkStore((state) => state.networkClass);
  const onlineStatus = useNetworkStore((state) => state.onlineStatus);
  const snapshotHistory = useNetworkStore((state) => state.snapshotHistory);
  const saveSnapshot = useNetworkStore((state) => state.saveSnapshot);
  const loadSnapshot = useNetworkStore((state) => state.loadSnapshot);
  const deleteSnapshot = useNetworkStore((state) => state.deleteSnapshot);

  const [snapNameInput, setSnapNameInput] = useState('');

  const handleCreateSnapshot = (e) => {
    e.preventDefault();
    if (!snapNameInput.trim()) {
      saveSnapshot(`Snapshot ${new Date().toLocaleTimeString()}`);
    } else {
      saveSnapshot(snapNameInput.trim());
      setSnapNameInput('');
    }
  };

  return (
    <div className="connection-panel">
      {/* 1. Online/Offline Status */}
      <div className="kpi-card">
        <span className="kpi-title">System Status</span>
        <div className="kpi-value">
          <div className={`status-dot ${onlineStatus ? 'online' : 'offline'}`} />
          {onlineStatus ? 'Online' : 'Offline'}
        </div>
      </div>

      {/* 2. Current Network Type */}
      <div className="kpi-card">
        <span className="kpi-title">Connection Type</span>
        <div className="kpi-value">
          <Network size={18} color="#888" />
          {connectionInfo.effectiveType || 'N/A'}
        </div>
      </div>

      {/* 3. Downlink Speed */}
      <div className="kpi-card">
        <span className="kpi-title">Downlink Speed</span>
        <div className="kpi-value">
          <Activity size={18} color="#888" />
          {connectionInfo.downlink ? `${connectionInfo.downlink} Mbps` : 'N/A'}
        </div>
      </div>

      {/* 4. RTT (Round Trip Time) */}
      <div className="kpi-card">
        <span className="kpi-title">Latency (RTT)</span>
        <div className="kpi-value">
          <Globe size={18} color="#888" />
          {connectionInfo.rtt ? `${connectionInfo.rtt} ms` : 'N/A'}
        </div>
      </div>

      {/* 5. Network Quality Classification */}
      <div className="kpi-card">
        <span className="kpi-title">Network Grade</span>
        <div className="kpi-value" style={{ color: networkClass.color }}>
          <Award size={18} />
          {networkClass.grade}
        </div>
      </div>

      {/* 6. Snapshots Dashboard Panel */}
      <div className="snapshots-card">
        <span className="kpi-title" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '4px' }}>
          Session Snapshots
        </span>

        <form onSubmit={handleCreateSnapshot} style={{ display: 'flex', gap: '5px', marginTop: '5px' }}>
          <input
            type="text"
            className="form-input"
            style={{ flexGrow: 1, textAlign: 'left', fontSize: '10pt' }}
            placeholder="Snapshot Name..."
            value={snapNameInput}
            onChange={(e) => setSnapNameInput(e.target.value)}
          />
          <button
            type="submit"
            className="action-btn"
            style={{ padding: '2px 8px', fontSize: '10pt' }}
            title="Save Snapshot"
          >
            Save
          </button>
        </form>

        <div className="snapshot-list" style={{ marginTop: '8px' }}>
          {snapshotHistory.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '10pt', textAlign: 'center', padding: '10px' }}>
              No snapshots saved yet.
            </div>
          ) : (
            snapshotHistory.map((snap) => (
              <div key={snap.id} className="snapshot-item">
                <span
                  className="snapshot-name"
                  onClick={() => loadSnapshot(snap.id)}
                  title={`Click to load snapshot from: ${new Date(snap.timestamp).toLocaleString()}\nResources: ${snap.resources.length}`}
                >
                  {snap.name}
                </span>
                <button
                  className="snapshot-delete-btn"
                  onClick={() => deleteSnapshot(snap.id)}
                  title="Delete Snapshot"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default ConnectionStatusCardPanel;
