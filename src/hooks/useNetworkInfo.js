import { useEffect } from 'react';
import { useNetworkStore } from '../store/networkStore';

/**
 * Custom hook to monitor connection information (RTT, Downlink, Network Type).
 * Integrates with Zustand store. Provides fallback simulations for unsupported browsers.
 */
export function useNetworkInfo() {
  const updateConnectionInfo = useNetworkStore((state) => state.updateConnectionInfo);

  useEffect(() => {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

    if (conn) {
      // Browser supports Network Information API
      const handleConnectionChange = () => {
        updateConnectionInfo({
          effectiveType: conn.effectiveType || '4g',
          downlink: conn.downlink || 10,
          rtt: conn.rtt || 100,
        });
      };

      // Set initial values
      handleConnectionChange();

      // Listen for network change events
      conn.addEventListener('change', handleConnectionChange);

      return () => {
        conn.removeEventListener('change', handleConnectionChange);
      };
    } else {
      // Fallback/Simulation for browsers that do not support Network Information API (Safari/Firefox)
      // Provide healthy defaults
      updateConnectionInfo({
        effectiveType: '4g (Simulated)',
        downlink: 15,
        rtt: 80,
      });

      // Periodically add tiny fluctuations to make the dashboard feel alive/real-time
      const interval = setInterval(() => {
        // Mock slight RTT/downlink fluctuations
        const simulatedRtt = Math.max(20, Math.floor(60 + Math.random() * 50 - 25));
        const simulatedDownlink = Math.max(1, Number((12 + Math.random() * 6 - 3).toFixed(1)));
        
        updateConnectionInfo({
          effectiveType: '4g (Simulated)',
          downlink: simulatedDownlink,
          rtt: simulatedRtt,
        });
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [updateConnectionInfo]);
}
export default useNetworkInfo;
