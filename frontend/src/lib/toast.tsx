import { toast as sonnerToast } from 'sonner';
import { ExternalLink, CheckCircle2, XCircle, Loader2 } from 'lucide-react';

const EXPLORER_URL = 'https://sepolia.etherscan.io';

/**
 * Get transaction URL on block explorer
 */
export const getTxUrl = (hash: string) => {
  return `${EXPLORER_URL}/tx/${hash}`;
};

/**
 * Transaction link component
 */
const TxLink = ({ hash }: { hash: string }) => (
  <a
    href={getTxUrl(hash)}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 underline font-medium"
    onClick={(e) => e.stopPropagation()}
  >
    View on Etherscan
    <ExternalLink className="h-3 w-3" />
  </a>
);

/**
 * Toast notification helpers for blockchain transactions
 */
export const toast = {
  /**
   * Show transaction submitted notification
   */
  txSubmitted: (hash: string, message: string = 'Transaction submitted') => {
    sonnerToast.loading(
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="font-semibold">{message}</span>
        </div>
        <p className="text-sm text-gray-600">Waiting for confirmation...</p>
        <TxLink hash={hash} />
      </div>,
      {
        id: hash,
        duration: Infinity, // Keep showing until replaced
      }
    );
  },

  /**
   * Show transaction success notification
   */
  txSuccess: (hash: string, message: string = 'Transaction successful') => {
    sonnerToast.success(
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <span className="font-semibold">{message}</span>
        </div>
        <TxLink hash={hash} />
      </div>,
      {
        id: hash,
        duration: 5000,
      }
    );
  },

  /**
   * Show transaction error notification
   */
  txError: (hash: string | undefined, message: string = 'Transaction failed', error?: any) => {
    const errorMessage = error?.message || error?.toString() || 'Unknown error';

    sonnerToast.error(
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <XCircle className="h-4 w-4 text-red-600" />
          <span className="font-semibold">{message}</span>
        </div>
        <p className="text-sm text-gray-600">{errorMessage}</p>
        {hash && <TxLink hash={hash} />}
      </div>,
      {
        id: hash,
        duration: 8000,
      }
    );
  },

  /**
   * Show wallet connection error
   */
  walletError: (message: string = 'Wallet connection failed') => {
    sonnerToast.error(message, {
      duration: 4000,
    });
  },

  /**
   * Show FHE encryption notification
   */
  encrypting: (message: string = 'Encrypting bid...') => {
    return sonnerToast.loading(message, {
      duration: Infinity,
    });
  },

  /**
   * Dismiss a specific toast
   */
  dismiss: (id: string | number) => {
    sonnerToast.dismiss(id);
  },

  /**
   * Show generic success message
   */
  success: (message: string) => {
    sonnerToast.success(message);
  },

  /**
   * Show generic error message
   */
  error: (message: string) => {
    sonnerToast.error(message);
  },

  /**
   * Show generic info message
   */
  info: (message: string) => {
    sonnerToast.info(message);
  },
};
