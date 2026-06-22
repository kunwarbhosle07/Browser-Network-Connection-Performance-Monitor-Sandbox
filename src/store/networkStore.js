import { create } from 'zustand';
import { classifyNetwork } from '../utils/networkClassifier';

// Retrieve values from localStorage if available with safe parsing fallbacks
let initialThresholds = { latencyWarningLimit: 200, maxAssetSizeLimit: 1048576 }; // 200ms, 1MB
try {
  const savedThresholds = localStorage.getItem('monitor_threshold_settings');
  if (savedThresholds) {
    initialThresholds = JSON.parse(savedThresholds);
  }
} catch (e) {
  console.warn('Failed to parse saved threshold settings from localStorage:', e);
}

let initialSnapshots = [];
try {
  const savedSnapshots = localStorage.getItem('monitor_snapshot_history');
  if (savedSnapshots) {
    initialSnapshots = JSON.parse(savedSnapshots);
  }
} catch (e) {
  console.warn('Failed to parse saved snapshots from localStorage:', e);
}

export const useNetworkStore = create((set, get) => ({
  // Core States
  resources: [],
  connectionInfo: {
    effectiveType: '4g',
    downlink: 10,
    rtt: 100,
  },
  networkClass: classifyNetwork(100, 10),
  thresholdSettings: initialThresholds,
  snapshotHistory: initialSnapshots,
  onlineStatus: navigator.onLine,
  observerLatency: 0,
  totalBytesDownloaded: 0,
  
  // UI filter & sort states
  activeFilter: 'All',
  sortBy: 'startTime',
  sortOrder: 'asc',
  searchQuery: '',

  // Actions
  addResource: (resource) => {
    set((state) => {
      // Prevent duplicate entries (name + startTime check)
      const exists = state.resources.some(
        (r) => r.name === resource.name && Math.abs(r.startTime - resource.startTime) < 0.1
      );
      if (exists) return {};

      const newResources = [...state.resources, resource];
      const newTotalBytes = newResources.reduce((acc, r) => acc + (r.transferSize || 0), 0);

      return {
        resources: newResources,
        totalBytesDownloaded: newTotalBytes,
      };
    });
  },

  clearResources: () => {
    set({
      resources: [],
      totalBytesDownloaded: 0,
    });
  },

  saveSnapshot: (name) => {
    const { resources, thresholdSettings, totalBytesDownloaded } = get();
    const newSnapshot = {
      id: `snapshot-${Date.now()}`,
      name: name || `Snapshot ${new Date().toLocaleTimeString()}`,
      timestamp: new Date().toISOString(),
      resources: [...resources],
      thresholdSettings: { ...thresholdSettings },
      totalBytesDownloaded,
    };

    set((state) => {
      const updatedHistory = [newSnapshot, ...state.snapshotHistory];
      localStorage.setItem('monitor_snapshot_history', JSON.stringify(updatedHistory));
      return { snapshotHistory: updatedHistory };
    });
  },

  loadSnapshot: (snapshotId) => {
    const { snapshotHistory } = get();
    const snapshot = snapshotHistory.find((s) => s.id === snapshotId);
    if (snapshot) {
      set({
        resources: snapshot.resources,
        thresholdSettings: snapshot.thresholdSettings,
        totalBytesDownloaded: snapshot.totalBytesDownloaded,
      });
    }
  },

  deleteSnapshot: (snapshotId) => {
    set((state) => {
      const updatedHistory = state.snapshotHistory.filter((s) => s.id !== snapshotId);
      localStorage.setItem('monitor_snapshot_history', JSON.stringify(updatedHistory));
      return { snapshotHistory: updatedHistory };
    });
  },

  clearCache: () => {
    // Attempt browser cache clearance if supported, and clear store resources
    if ('caches' in window) {
      caches.keys().then((names) => {
        names.forEach((name) => {
          caches.delete(name);
        });
      });
    }
    set({
      resources: [],
      totalBytesDownloaded: 0,
    });
    console.log('Sandbox workspace cache flushed.');
  },

  forceRefresh: () => {
    // Perform standard browser hard reload to re-poll timings
    window.location.reload();
  },

  updateThresholds: (newThresholds) => {
    set((state) => {
      const updated = { ...state.thresholdSettings, ...newThresholds };
      localStorage.setItem('monitor_threshold_settings', JSON.stringify(updated));
      return { thresholdSettings: updated };
    });
  },

  updateConnectionInfo: (info) => {
    const netClass = classifyNetwork(info.rtt, info.downlink);
    set({
      connectionInfo: info,
      networkClass: netClass,
    });
  },

  setOnlineStatus: (status) => {
    set({ onlineStatus: status });
  },

  setObserverLatency: (ms) => {
    set({ observerLatency: ms });
  },

  setFilter: (filter) => {
    set({ activeFilter: filter });
  },

  setSort: (field) => {
    set((state) => {
      const isAsc = state.sortBy === field && state.sortOrder === 'asc';
      return {
        sortBy: field,
        sortOrder: isAsc ? 'desc' : 'asc',
      };
    });
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },
}));
