import { useEffect } from 'react';
import { useNetworkStore } from '../store/networkStore';
import { parseResourceTiming } from '../utils/timingParser';

/**
 * Custom hook to subscribe to browser Performance Resource and Navigation Timings.
 * Converts raw browser records to parsed objects and populates Zustand state.
 */
export function usePerformanceObserver() {
  const addResource = useNetworkStore((state) => state.addResource);
  const setObserverLatency = useNetworkStore((state) => state.setObserverLatency);

  useEffect(() => {
    // 1. Parse initial entries that might have loaded before the observer started
    try {
      const initialEntries = performance.getEntriesByType('resource');
      const navEntries = performance.getEntriesByType('navigation');
      const allInit = [...navEntries, ...initialEntries];
      
      const tStart = performance.now();
      allInit.forEach((entry) => {
        const parsed = parseResourceTiming(entry);
        addResource(parsed);
      });
      const tEnd = performance.now();
      setObserverLatency(Number((tEnd - tStart).toFixed(2)));
    } catch (e) {
      console.warn('Failed to parse pre-existing performance entries:', e);
    }

    // 2. Set up the PerformanceObserver
    let observer;
    try {
      observer = new PerformanceObserver((list) => {
        const tStart = performance.now();
        const entries = list.getEntries();
        
        entries.forEach((entry) => {
          const parsed = parseResourceTiming(entry);
          addResource(parsed);
        });
        
        const tEnd = performance.now();
        setObserverLatency(Number((tEnd - tStart).toFixed(2)));
      });

      // Observe both resources (stylesheets, scripts, images, etc.) and page navigation
      observer.observe({ entryTypes: ['resource', 'navigation'] });
    } catch (err) {
      console.error('PerformanceObserver is not supported or failed to start:', err);
    }

    // Cleanup observer on component unmount to avoid memory leaks
    return () => {
      if (observer) {
        observer.disconnect();
      }
    };
  }, [addResource, setObserverLatency]);
}
export default usePerformanceObserver;
