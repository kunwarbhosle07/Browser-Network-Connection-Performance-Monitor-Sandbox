import React, { useMemo } from 'react';
import ResourceRow from './ResourceRow';
import { useNetworkStore } from '../store/networkStore';

/**
 * Filter resources by category.
 */
function filterResources(resources, activeFilter, searchQuery) {
  return resources.filter((r) => {
    // 1. Search Query Filter
    if (searchQuery && !r.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    // 2. Tab Filter
    if (activeFilter === 'All') return true;

    const lowerName = r.name.toLowerCase();
    const type = r.initiatorType.toLowerCase();

    if (activeFilter === 'JS') {
      return type === 'script' || lowerName.endsWith('.js') || lowerName.endsWith('.mjs') || lowerName.includes('/js');
    }
    if (activeFilter === 'CSS') {
      return type === 'css' || type === 'link' || lowerName.endsWith('.css');
    }
    if (activeFilter === 'Images') {
      return (
        type === 'img' ||
        type === 'image' ||
        /\.(png|jpg|jpeg|gif|svg|webp|ico)$/i.test(lowerName)
      );
    }
    if (activeFilter === 'Fonts') {
      return (
        type === 'font' ||
        /\.(woff|woff2|ttf|otf|eot)$/i.test(lowerName)
      );
    }

    return true;
  });
}

/**
 * Sort resources by field.
 */
function sortResources(resources, sortBy, sortOrder) {
  return [...resources].sort((a, b) => {
    let valA = a[sortBy];
    let valB = b[sortBy];

    if (sortBy === 'startTime') {
      valA = a.startTime;
      valB = b.startTime;
    } else if (sortBy === 'duration') {
      valA = a.duration;
      valB = b.duration;
    } else if (sortBy === 'transferSize') {
      valA = a.transferSize;
      valB = b.transferSize;
    }

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });
}

export function ResourceWaterfallDataGrid() {
  const resources = useNetworkStore((state) => state.resources);
  const activeFilter = useNetworkStore((state) => state.activeFilter);
  const sortBy = useNetworkStore((state) => state.sortBy);
  const sortOrder = useNetworkStore((state) => state.sortOrder);
  const searchQuery = useNetworkStore((state) => state.searchQuery);
  const setSort = useNetworkStore((state) => state.setSort);
  const setSearchQuery = useNetworkStore((state) => state.setSearchQuery);

  // Filter and sort the resource entries
  const processedResources = useMemo(() => {
    const filtered = filterResources(resources, activeFilter, searchQuery);
    return sortResources(filtered, sortBy, sortOrder);
  }, [resources, activeFilter, searchQuery, sortBy, sortOrder]);

  // Compute overall timeline duration maximum
  const maxTotalTime = useMemo(() => {
    if (resources.length === 0) return 1;
    return Math.max(...resources.map((r) => r.startTime + r.duration), 1);
  }, [resources]);

  const renderSortIndicator = (field) => {
    if (sortBy !== field) return null;
    return sortOrder === 'asc' ? ' ▴' : ' ▾';
  };

  return (
    <div className="grid-container">
      {/* Grid actions (search filter) */}
      <div className="grid-header-actions">
        <span style={{ fontWeight: 'bold' }}>Recorded Logs ({processedResources.length})</span>
        <input
          type="text"
          className="search-input"
          placeholder="Filter by name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Legend strip */}
      <div className="legend-container">
        <div className="legend-item">
          <div className="legend-color legend-dns" />
          <span>DNS</span>
        </div>
        <div className="legend-item">
          <div className="legend-color legend-tcp" />
          <span>TCP</span>
        </div>
        <div className="legend-item">
          <div className="legend-color legend-tls" />
          <span>TLS</span>
        </div>
        <div className="legend-item">
          <div className="legend-color legend-ttfb" />
          <span>TTFB</span>
        </div>
        <div className="legend-item">
          <div className="legend-color legend-download" />
          <span>Download</span>
        </div>
      </div>

      {/* Responsive table */}
      <div className="grid-wrapper">
        {processedResources.length === 0 ? (
          <div className="empty-state">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p>No network requests recorded.</p>
            <p style={{ fontSize: '10pt', opacity: 0.7 }}>
              Try generating mock network traffic or reloading page.
            </p>
          </div>
        ) : (
          <table className="dense-table">
            <thead>
              <tr>
                <th style={{ width: '25%' }} onClick={() => setSort('name')}>
                  Resource Name{renderSortIndicator('name')}
                </th>
                <th style={{ width: '8%' }}>Type</th>
                <th style={{ width: '10%' }} onClick={() => setSort('transferSize')}>
                  Size{renderSortIndicator('transferSize')}
                </th>
                <th style={{ width: '6%' }}>DNS</th>
                <th style={{ width: '6%' }}>TCP</th>
                <th style={{ width: '6%' }}>TLS</th>
                <th style={{ width: '6%' }}>TTFB</th>
                <th style={{ width: '8%' }}>Download</th>
                <th style={{ width: '10%' }} onClick={() => setSort('duration')}>
                  Total Time{renderSortIndicator('duration')}
                </th>
                <th style={{ width: '15%' }} onClick={() => setSort('startTime')}>
                  Timeline{renderSortIndicator('startTime')}
                </th>
              </tr>
            </thead>
            <tbody>
              {processedResources.map((resource) => (
                <ResourceRow
                  key={resource.id}
                  resource={resource}
                  maxTotalTime={maxTotalTime}
                />
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default ResourceWaterfallDataGrid;
