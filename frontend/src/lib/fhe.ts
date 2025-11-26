import { bytesToHex, getAddress } from "viem";
import type { Address } from "viem";

declare global {
  interface Window {
    RelayerSDK?: any;
    relayerSDK?: any;
    ethereum?: any;
    okxwallet?: any;
  }
}

let fheInstance: any = null;

/**
 * Get Relayer SDK from window
 */
const getSDK = () => {
  if (typeof window === "undefined") {
    throw new Error("FHE SDK requires a browser environment");
  }
  const sdk = window.RelayerSDK || window.relayerSDK;
  if (!sdk) {
    throw new Error("Relayer SDK not loaded. Ensure the CDN script tag is present.");
  }
  return sdk;
};

/**
 * Initialize FHE instance
 */
export const initializeFHE = async (provider?: any) => {
  if (fheInstance) return fheInstance;
  if (typeof window === "undefined") {
    throw new Error("FHE SDK requires a browser environment");
  }

  const ethereumProvider =
    provider || window.ethereum || window.okxwallet?.provider || window.okxwallet;
  if (!ethereumProvider) {
    throw new Error("No wallet provider detected. Connect a wallet first.");
  }

  const sdk = getSDK();
  const { initSDK, createInstance, SepoliaConfig } = sdk;

  console.log('[FHE] Initializing Relayer SDK...');
  await initSDK();

  const config = { ...SepoliaConfig, network: ethereumProvider };
  fheInstance = await createInstance(config);

  console.log('✅ FHE instance initialized');
  return fheInstance;
};

/**
 * Get FHE instance (initialize if needed)
 */
const getInstance = async (provider?: any) => {
  if (fheInstance) return fheInstance;
  return initializeFHE(provider);
};

/**
 * Encrypt a bid amount (euint64) for auction
 * @param bidAmount - Bid amount in Wei (as number, must fit in uint64)
 * @param contractAddress - Auction contract address
 * @param userAddress - User's wallet address
 * @param provider - Optional ethereum provider
 * @returns Encrypted data and proof
 */
export const encryptBidAmount = async (
  bidAmount: number,
  contractAddress: string,
  userAddress: Address,
  provider?: any
) => {
  if (bidAmount <= 0) {
    throw new Error("Bid amount must be greater than zero");
  }

  console.log('[FHE] Encrypting bid amount:', bidAmount);
  const instance = await getInstance(provider);
  const contractAddr = getAddress(contractAddress as Address);
  const userAddr = getAddress(userAddress);

  console.log('[FHE] Creating encrypted input for:', {
    contract: contractAddr,
    user: userAddr,
  });

  const input = instance.createEncryptedInput(contractAddr, userAddr);
  input.add64(bidAmount);  // euint64 for bid amount

  console.log('[FHE] Encrypting input...');
  const { handles, inputProof } = await input.encrypt();
  console.log('[FHE] Encryption complete, handles:', handles.length);

  if (handles.length < 1) {
    throw new Error('FHE SDK returned insufficient handles');
  }

  // handles[0] is a 32-byte handle for externalEuint64 (bytes32 in Solidity)
  const handle = handles[0];
  const handleHex = bytesToHex(handle) as `0x${string}`;
  const proofHex = bytesToHex(inputProof) as `0x${string}`;

  console.log('[FHE] Handle (bytes32):', handleHex, 'length:', handleHex.length);
  console.log('[FHE] Proof length:', proofHex.length);

  // Ensure handle is exactly 32 bytes (66 chars with 0x prefix)
  if (handleHex.length !== 66) {
    console.warn('[FHE] Warning: Handle is not 32 bytes, actual length:', (handleHex.length - 2) / 2);
  }

  return {
    data: handleHex,
    proof: proofHex,
  };
};

/**
 * Check if FHE is enabled in environment
 */
export const isFheEnabled = (): boolean => {
  return import.meta.env.VITE_FHE_ENABLED === 'true';
};

/**
 * Check if Relayer SDK is loaded
 */
export const isSDKLoaded = (): boolean => {
  return typeof window !== 'undefined' && !!(window.RelayerSDK || window.relayerSDK);
};

export { fheInstance };
