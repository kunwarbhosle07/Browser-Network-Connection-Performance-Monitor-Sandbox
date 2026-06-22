import React, { useState } from 'react';
import { useNetworkStore } from '../store/networkStore';
import { RefreshCw, Trash2, Camera, Eraser, Loader2 } from 'lucide-react';

// Sample CDN assets to fetch for simulating real-time network telemetry
const ASSETS_TO_FETCH = [
  { url: 'https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js', type: 'script' },
  { url: 'https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js', type: 'script' },
  { url: 'https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap', type: 'css' },
  { url: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=300&q=80', type: 'image' },
  { url: 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxK.woff2', type: 'font' },
];

export function NetworkActionStrip() {
  const activeFilter = useNetworkStore((state) => state.activeFilter);
  const setFilter = useNetworkStore((state) => state.setFilter);
  const clearResources = useNetworkStore((state) => state.clearResources);
  const saveSnapshot = useNetworkStore((state) => state.saveSnapshot);
  const clearCache = useNetworkStore((state) => state.clearCache);

  const [loading, setLoading] = useState(false);

  // Function to execute dynamic requests to populate browser telemetry
  const handleForceFetch = async () => {
    setLoading(true);
    try {
      const fetchPromises = ASSETS_TO_FETCH.map((asset) => {
        // Append unique cache buster query parameters to force network bypass
        const cacheBustedUrl = `${asset.url}?cb=${Math.random().toString(36).substring(7)}`;
        
        // Use no-cors to allow cross-origin requests without headers issues in sandbox
        return fetch(cacheBustedUrl, {
          cache: 'no-store',
          mode: 'no-cors',
        }).catch((err) => console.log('Simulated asset fetch failed (normal for some origins):', err));
      });

      // Await all fetches to complete
      await Promise.all(fetchPromises);
    } catch (e) {
      console.error('Failed to trigger mock asset downloads:', e);
    } finally {
      // Small timeout to allow PerformanceObserver to finish logging entries
      setTimeout(() => {
        setLoading(false);
      }, 500);
    }
  };

  const handleCaptureSnapshot = () => {
    const name = prompt('Enter a name for the performance snapshot:', `Snapshot ${new Date().toLocaleTimeString()}`);
    if (name !== null) {
      saveSnapshot(name.trim());
    }
  };

  return (
    <div className="action-strip">
      {/* 1. Control Buttons Group */}
      <div className="button-group">
        <button
          className="action-btn"
          onClick={handleForceFetch}
          disabled={loading}
          title="Bypasses cache to download standard CDN resources and populate timeline telemetry."
        >
          {loading ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Fetching Assets...
            </>
          ) : (
            <>
              <RefreshCw size={14} />
              Force Asset Re-Fetch
            </>
          )}
        </button>

        <button
          className="action-btn"
          onClick={clearResources}
          title="Clears all currently recorded network rows from the grid."
        >
          <Trash2 size={14} />
          Purge Telemetry Timeline
        </button>

        <button
          className="action-btn"
          onClick={handleCaptureSnapshot}
          title="Saves a snapshot of active table settings and resource metrics."
        >
          <Camera size={14} />
          Capture Session Snapshot
        </button>

        <button
          className="action-btn"
          onClick={clearCache}
          title="Flushes standard browser caches and resets the telemetry sandbox."
        >
          <Eraser size={14} />
          Flush Workbench Cache
        </button>
      </div>

      {/* 2. Resource Filters Tabs */}
      <div className="filter-strip">
        <span className="filter-label">Filters:</span>
        {['All', 'JS', 'CSS', 'Images', 'Fonts'].map((type) => (
          <button
            key={type}
            className={`filter-btn ${activeFilter === type ? 'active' : ''}`}
            onClick={() => setFilter(type)}
          >
            {type}
          </button>
        ))}
      </div>
    </div>
  );
}

export default NetworkActionStrip;
