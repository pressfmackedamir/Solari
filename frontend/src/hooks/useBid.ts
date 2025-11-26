import { useWriteContract, useWaitForTransactionReceipt, useAccount } from 'wagmi';
import { parseEther } from 'viem';
import { encryptBidAmount } from '@/lib/fhe';
import { AUCTION_ABI } from '@/lib/contracts/abi';
import { AUCTION_CONTRACT_ADDRESS } from '@/lib/contracts/addresses';
import { toast } from '@/lib/toast';
import { useEffect } from 'react';

/**
 * Hook for submitting and updating encrypted bids
 */
export const useBid = () => {
  const { address } = useAccount();
  const { writeContract, data: hash, error: writeError } = useWriteContract();
  const { isLoading: isConfirming, isSuccess, isError, error: txError } = useWaitForTransactionReceipt({
    hash
  });

  // Monitor transaction status and show toast notifications
  useEffect(() => {
    if (hash) {
      // Transaction submitted - show pending notification
      toast.txSubmitted(hash, 'Bid transaction submitted');
    }
  }, [hash]);

  useEffect(() => {
    if (isSuccess && hash) {
      // Transaction confirmed - show success notification
      toast.txSuccess(hash, 'Bid submitted successfully!');
    }
  }, [isSuccess, hash]);

  useEffect(() => {
    if (isError && hash) {
      // Transaction failed - show error notification
      toast.txError(hash, 'Bid transaction failed', txError);
    }
  }, [isError, hash, txError]);

  /**
   * Submit a new encrypted bid
   * @param auctionId - Auction ID
   * @param bidAmount - Bid amount in ETH (string)
   * @param depositAmount - Deposit amount in ETH (string)
   */
  const submitBid = async (
    auctionId: bigint,
    bidAmount: string,
    depositAmount: string
  ) => {
    try {
      if (!address) {
        throw new Error('Wallet not connected');
      }

      // 1. Encrypt bid amount using FHE (Relayer SDK)
      const bidAmountWei = parseEther(bidAmount);
      const bidAmountNumber = Number(bidAmountWei);

      console.log('[useBid] Encrypting bid:', bidAmountNumber);
      const { data: encryptedData, proof } = await encryptBidAmount(
        bidAmountNumber,
        AUCTION_CONTRACT_ADDRESS,
        address
      );

      console.log('[useBid] Submitting encrypted bid to contract...');
      // 2. Submit to contract
      writeContract({
        address: AUCTION_CONTRACT_ADDRESS,
        abi: AUCTION_ABI,
        functionName: 'submitBid',
        args: [auctionId, encryptedData, proof],
        value: parseEther(depositAmount),
      });
    } catch (error) {
      console.error('❌ Failed to submit bid:', error);
      throw error;
    }
  };

  /**
   * Update existing encrypted bid
   * @param auctionId - Auction ID
   * @param bidAmount - New bid amount in ETH (string)
   * @param additionalDeposit - Additional deposit in ETH (string)
   */
  const updateBid = async (
    auctionId: bigint,
    bidAmount: string,
    additionalDeposit: string
  ) => {
    try {
      if (!address) {
        throw new Error('Wallet not connected');
      }

      // 1. Encrypt new bid amount
      const bidAmountWei = parseEther(bidAmount);
      const bidAmountNumber = Number(bidAmountWei);

      console.log('[useBid] Encrypting updated bid:', bidAmountNumber);
      const { data: encryptedData, proof } = await encryptBidAmount(
        bidAmountNumber,
        AUCTION_CONTRACT_ADDRESS,
        address
      );

      console.log('[useBid] Updating encrypted bid on contract...');
      // 2. Update in contract
      writeContract({
        address: AUCTION_CONTRACT_ADDRESS,
        abi: AUCTION_ABI,
        functionName: 'updateBid',
        args: [auctionId, encryptedData, proof],
        value: parseEther(additionalDeposit),
      });
    } catch (error) {
      console.error('❌ Failed to update bid:', error);
      throw error;
    }
  };

  return {
    submitBid,
    updateBid,
    isConfirming,
    isSuccess,
    error: writeError,
    hash,
  };
};

/**
 * Hook for settling auction after bids revealed
 */
export const useSettleBids = () => {
  const { writeContract, data: hash, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess, isError, error: txError } = useWaitForTransactionReceipt({
    hash
  });

  // Monitor transaction status
  useEffect(() => {
    if (hash) {
      toast.txSubmitted(hash, 'Settlement transaction submitted');
    }
  }, [hash]);

  useEffect(() => {
    if (isSuccess && hash) {
      toast.txSuccess(hash, 'Auction settled successfully!');
    }
  }, [isSuccess, hash]);

  useEffect(() => {
    if (isError && hash) {
      toast.txError(hash, 'Settlement failed', txError);
    }
  }, [isError, hash, txError]);

  const settleBids = async (auctionId: bigint) => {
    try {
      writeContract({
        address: AUCTION_CONTRACT_ADDRESS,
        abi: AUCTION_ABI,
        functionName: 'settleBids',
        args: [auctionId, [], [], []] as const,
      });
    } catch (error) {
      console.error('❌ Failed to settle bids:', error);
      throw error;
    }
  };

  return { settleBids, isConfirming, isSuccess, error };
};

/**
 * Hook for claiming NFT (winner)
 */
export const useClaimNFT = () => {
  const { writeContract, data: hash, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess, isError, error: txError } = useWaitForTransactionReceipt({
    hash
  });

  // Monitor transaction status
  useEffect(() => {
    if (hash) {
      toast.txSubmitted(hash, 'Claiming NFT...');
    }
  }, [hash]);

  useEffect(() => {
    if (isSuccess && hash) {
      toast.txSuccess(hash, 'NFT claimed successfully! 🎉');
    }
  }, [isSuccess, hash]);

  useEffect(() => {
    if (isError && hash) {
      toast.txError(hash, 'Failed to claim NFT', txError);
    }
  }, [isError, hash, txError]);

  const claimNFT = async (auctionId: bigint) => {
    try {
      writeContract({
        address: AUCTION_CONTRACT_ADDRESS,
        abi: AUCTION_ABI,
        functionName: 'claimNFT',
        args: [auctionId],
      });
    } catch (error) {
      console.error('❌ Failed to claim NFT:', error);
      throw error;
    }
  };

  return { claimNFT, isConfirming, isSuccess, error };
};

/**
 * Hook for claiming refund (non-winners)
 */
export const useClaimRefund = () => {
  const { writeContract, data: hash, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess, isError, error: txError } = useWaitForTransactionReceipt({
    hash
  });

  // Monitor transaction status
  useEffect(() => {
    if (hash) {
      toast.txSubmitted(hash, 'Claiming refund...');
    }
  }, [hash]);

  useEffect(() => {
    if (isSuccess && hash) {
      toast.txSuccess(hash, 'Refund claimed successfully!');
    }
  }, [isSuccess, hash]);

  useEffect(() => {
    if (isError && hash) {
      toast.txError(hash, 'Failed to claim refund', txError);
    }
  }, [isError, hash, txError]);

  const claimRefund = async (auctionId: bigint) => {
    try {
      writeContract({
        address: AUCTION_CONTRACT_ADDRESS,
        abi: AUCTION_ABI,
        functionName: 'claimRefund',
        args: [auctionId],
      });
    } catch (error) {
      console.error('❌ Failed to claim refund:', error);
      throw error;
    }
  };

  return { claimRefund, isConfirming, isSuccess, error };
};
