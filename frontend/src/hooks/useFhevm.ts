import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { initializeFHE, isSDKLoaded } from '@/lib/fhe';

/**
 * Hook to manage FHE SDK initialization
 */
export const useFhevm = () => {
  const { address, isConnected } = useAccount();
  const [isInitialized, setIsInitialized] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initialize = async () => {
      if (!isConnected || !address) {
        setIsInitialized(false);
        return;
      }

      // Check if SDK is loaded
      if (!isSDKLoaded()) {
        setError('Relayer SDK not loaded. Please refresh the page.');
        return;
      }

      if (isInitialized || isInitializing) {
        return;
      }

      setIsInitializing(true);
      setError(null);

      try {
        console.log('[useFhevm] Initializing FHE SDK for address:', address);
        await initializeFHE();
        setIsInitialized(true);
        console.log('[useFhevm] FHE SDK initialized successfully');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to initialize FHE SDK';
        console.error('[useFhevm] Initialization error:', errorMessage);
        setError(errorMessage);
        setIsInitialized(false);
      } finally {
        setIsInitializing(false);
      }
    };

    initialize();
  }, [isConnected, address, isInitialized, isInitializing]);

  return {
    isInitialized,
    isInitializing,
    error,
    sdkLoaded: isSDKLoaded(),
  };
};
