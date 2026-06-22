import { useEffect } from 'react';
import { useNetworkStore } from '../store/networkStore';

/**
 * Custom hook to monitor navigator online/offline states.
 * Syncs the connection status to the Zustand store.
 */
export function useOnlineStatus() {
  const setOnlineStatus = useNetworkStore((state) => state.setOnlineStatus);

  useEffect(() => {
    const handleOnline = () => setOnlineStatus(true);
    const handleOffline = () => setOnlineStatus(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check
    setOnlineStatus(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnlineStatus]);
}
export default useOnlineStatus;
