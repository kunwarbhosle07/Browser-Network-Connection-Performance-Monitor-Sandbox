import React, { useState, useMemo } from 'react';
import { useNetworkStore } from '../store/networkStore';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';

// Pie Chart colors matching Chrome DevTools
const PIE_COLORS = {
  Script: '#e6a23c',     // Yellow/Orange
  Stylesheet: '#409eff', // Blue
  Image: '#67c23a',     // Green
  Font: '#b152e2',      // Purple
  Other: '#909399',     // Gray
};

export function TelemetryChart() {
  const resources = useNetworkStore((state) => state.resources);
  const [activeTab, setActiveTab] = useState('ttfb');

  // Shorten name for chart X-axis labels
  const getShortName = (name) => {
    try {
      const url = new URL(name);
      return url.pathname.split('/').pop() || url.hostname;
    } catch (e) {
      return name.substring(0, 15);
    }
  };

  // 1. Prepare TTFB Line Chart Data
  const ttfbData = useMemo(() => {
    return resources.map((r, idx) => ({
      index: idx + 1,
      name: getShortName(r.name),
      ttfb: Number(r.ttfb.toFixed(1)),
    }));
  }, [resources]);

  // 2. Prepare Resource Sizes Bar Chart Data
  const sizeData = useMemo(() => {
    return resources.map((r, idx) => ({
      index: idx + 1,
      name: getShortName(r.name),
      sizeKB: Number((r.transferSize / 1024).toFixed(1)),
    }));
  }, [resources]);

  // 3. Prepare Asset Types Pie Chart Data
  const pieData = useMemo(() => {
    const counts = { Script: 0, Stylesheet: 0, Image: 0, Font: 0, Other: 0 };
    
    resources.forEach((r) => {
      const name = r.name.toLowerCase();
      const type = r.initiatorType.toLowerCase();

      if (type === 'script' || name.endsWith('.js') || name.endsWith('.mjs')) {
        counts.Script++;
      } else if (type === 'css' || type === 'link' || name.endsWith('.css')) {
        counts.Stylesheet++;
      } else if (type === 'img' || type === 'image' || /\.(png|jpg|jpeg|gif|svg|webp|ico)$/i.test(name)) {
        counts.Image++;
      } else if (type === 'font' || /\.(woff|woff2|ttf|otf|eot)$/i.test(name)) {
        counts.Font++;
      } else {
        counts.Other++;
      }
    });

    return Object.keys(counts)
      .map((key) => ({ name: key, value: counts[key] }))
      .filter((item) => item.value > 0);
  }, [resources]);

  // 4. Prepare Average Latency Area Chart Data (Cumulative Moving Average)
  const latencyData = useMemo(() => {
    let cumulativeSum = 0;
    return resources.map((r, idx) => {
      cumulativeSum += r.duration;
      return {
        index: idx + 1,
        name: getShortName(r.name),
        latency: Number(r.duration.toFixed(1)),
        averageLatency: Number((cumulativeSum / (idx + 1)).toFixed(1)),
      };
    });
  }, [resources]);

  const customTooltipStyle = {
    backgroundColor: '#2d2d30',
    border: '1px solid #3e3e42',
    color: '#f1f1f1',
    fontFamily: "'Times New Roman', Times, serif",
    fontSize: '11pt',
  };

  const renderChart = () => {
    if (resources.length === 0) {
      return (
        <div className="chart-placeholder">
          No data available. Generate resource requests to view charts.
        </div>
      );
    }

    switch (activeTab) {
      case 'ttfb':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={ttfbData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#3e3e42" />
              <XAxis dataKey="index" stroke="#888" label={{ value: 'Request Sequence', position: 'insideBottom', offset: -5, fill: '#888' }} />
              <YAxis stroke="#888" label={{ value: 'TTFB (ms)', angle: -90, position: 'insideLeft', offset: 10, fill: '#888' }} />
              <Tooltip contentStyle={customTooltipStyle} labelFormatter={(label) => `Request #${label}`} />
              <Line type="monotone" dataKey="ttfb" stroke="var(--phase-ttfb)" strokeWidth={2} activeDot={{ r: 6 }} name="TTFB" />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'size':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sizeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#3e3e42" />
              <XAxis dataKey="index" stroke="#888" />
              <YAxis stroke="#888" label={{ value: 'Size (KB)', angle: -90, position: 'insideLeft', offset: 10, fill: '#888' }} />
              <Tooltip contentStyle={customTooltipStyle} labelFormatter={(label) => `Request #${label}`} />
              <Bar dataKey="sizeKB" fill="var(--phase-download)" name="Size (KB)">
                {sizeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.sizeKB === 0 ? '#555555' : 'var(--phase-download)'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );

      case 'type':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={PIE_COLORS[entry.name] || '#909399'} />
                ))}
              </Pie>
              <Tooltip contentStyle={customTooltipStyle} />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'latency':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={latencyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#3e3e42" />
              <XAxis dataKey="index" stroke="#888" />
              <YAxis stroke="#888" label={{ value: 'Duration (ms)', angle: -90, position: 'insideLeft', offset: 10, fill: '#888' }} />
              <Tooltip contentStyle={customTooltipStyle} labelFormatter={(label) => `Request #${label}`} />
              <Area type="monotone" dataKey="latency" stroke="#909399" fill="#909399" fillOpacity={0.1} name="Individual Time" />
              <Area type="monotone" dataKey="averageLatency" stroke="#409eff" fill="#409eff" fillOpacity={0.2} name="Avg Session Latency" />
            </AreaChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <div className="charts-panel">
      <div className="charts-tabs">
        <button
          className={`chart-tab-btn ${activeTab === 'ttfb' ? 'active' : ''}`}
          onClick={() => setActiveTab('ttfb')}
        >
          TTFB History (Line)
        </button>
        <button
          className={`chart-tab-btn ${activeTab === 'size' ? 'active' : ''}`}
          onClick={() => setActiveTab('size')}
        >
          Resource Sizes (Bar)
        </button>
        <button
          className={`chart-tab-btn ${activeTab === 'type' ? 'active' : ''}`}
          onClick={() => setActiveTab('type')}
        >
          Asset Type (Pie)
        </button>
        <button
          className={`chart-tab-btn ${activeTab === 'latency' ? 'active' : ''}`}
          onClick={() => setActiveTab('latency')}
        >
          Average Latency (Area)
        </button>
      </div>

      <div className="chart-container">{renderChart()}</div>
    </div>
  );
}

export default TelemetryChart;
