import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lock, AlertCircle, CheckCircle2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useBid } from "@/hooks/useBid";
import { useAccount } from "wagmi";
import { toast } from "@/lib/toast";

// Mock Label
const LabelMock = ({ children, className }: any) => <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}>{children}</label>;

interface BidModalProps {
    isOpen: boolean;
    onClose: () => void;
    auction: any;
}

export const BidModal = ({ isOpen, onClose, auction }: BidModalProps) => {
    const [bidAmount, setBidAmount] = useState<string>('');
    const [error, setError] = useState<string>('');
    const { submitBid, isConfirming, isSuccess, error: txError } = useBid();
    const { isConnected } = useAccount();

    // Reset form when modal opens/closes
    useEffect(() => {
        if (!isOpen) {
            setBidAmount('');
            setError('');
        }
    }, [isOpen]);

    // Close modal on success
    useEffect(() => {
        if (isSuccess) {
            setTimeout(() => {
                onClose();
            }, 2000);
        }
    }, [isSuccess, onClose]);

    const calculateDeposit = (): string => {
        try {
            const reservePrice = parseFloat(auction.reservePrice);
            if (isNaN(reservePrice) || reservePrice <= 0) return '0.000';
            // Contract requires minimum 10% of reserve price
            return (reservePrice * 0.1).toFixed(3);
        } catch {
            return '0.000';
        }
    };

    const validateBid = (): boolean => {
        const bidValue = parseFloat(bidAmount);
        const reservePrice = parseFloat(auction.reservePrice);

        if (!isConnected) {
            setError('Please connect your wallet first');
            return false;
        }

        if (!bidAmount || isNaN(bidValue) || bidValue <= 0) {
            setError('Please enter a valid bid amount');
            return false;
        }

        if (bidValue < reservePrice) {
            setError(`Bid must be at least ${auction.reservePrice} ETH`);
            return false;
        }

        setError('');
        return true;
    };

    const handleSubmit = async () => {
        if (!validateBid()) return;

        let encryptingToast: string | number | undefined;

        try {
            // Show encryption progress
            encryptingToast = toast.encrypting('Encrypting your bid with FHE...');

            await submitBid(
                BigInt(auction.id),
                bidAmount,
                calculateDeposit()
            );

            // Dismiss encryption toast once submitted
            if (encryptingToast) {
                toast.dismiss(encryptingToast);
            }
        } catch (err: any) {
            console.error('❌ Bid submission failed:', err);

            // Dismiss encryption toast
            if (encryptingToast) {
                toast.dismiss(encryptingToast);
            }

            // Show error toast with details
            const errorMessage = err?.message || 'Transaction failed. Please try again.';

            if (errorMessage.includes('User rejected') || errorMessage.includes('User denied')) {
                toast.error('Transaction cancelled by user');
            } else if (errorMessage.includes('insufficient funds')) {
                toast.error('Insufficient funds for transaction');
            } else if (errorMessage.includes('FHE')) {
                toast.error('FHE encryption failed. Please refresh and try again.');
            } else {
                toast.error(errorMessage);
            }

            setError(errorMessage);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md border-auction-gold/30 bg-background-card">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-display text-text-primary">
                        Submit Encrypted Bid
                    </DialogTitle>
                    <DialogDescription>
                        Your bid will be encrypted using FHE. It remains confidential until the auction ends.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Success Message */}
                    {isSuccess && (
                        <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
                            <CheckCircle2 className="h-5 w-5 text-green-600" />
                            <p className="text-sm text-green-700 font-medium">
                                Bid submitted successfully!
                            </p>
                        </div>
                    )}

                    {/* Error Message */}
                    {(error || txError) && (
                        <div className="flex items-center gap-2 p-3 bg-red-50 rounded-lg border border-red-200">
                            <AlertCircle className="h-5 w-5 text-red-600" />
                            <p className="text-sm text-red-700">
                                {error || txError?.message}
                            </p>
                        </div>
                    )}

                    {/* Amount Input */}
                    <div>
                        <LabelMock className="text-text-primary">Bid Amount (ETH)</LabelMock>
                        <div className="relative mt-2">
                            <Input
                                type="number"
                                value={bidAmount}
                                onChange={(e) => setBidAmount(e.target.value)}
                                className="text-2xl font-bold text-auction-gold border-auction-gold/30 focus:border-auction-gold pr-16 h-14"
                                placeholder="0.00"
                                step="0.01"
                                disabled={isConfirming || isSuccess}
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary font-medium">
                                ETH
                            </span>
                        </div>
                        <p className="text-xs text-text-secondary mt-2">
                            Minimum Bid: {auction.reservePrice} ETH
                        </p>
                    </div>

                    {/* Deposit Info */}
                    <div className="bg-auction-champagne/20 border border-auction-gold/30 rounded-lg p-4">
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-text-secondary">Minimum Deposit</span>
                            <span className="text-lg font-bold text-auction-gold">
                                {calculateDeposit()} ETH
                            </span>
                        </div>
                        <p className="text-xs text-text-muted mt-1">
                            10% of reserve price ({auction.reservePrice} ETH) required as deposit.
                        </p>
                    </div>

                    {/* Privacy Note */}
                    <div className="flex items-center gap-2 p-3 bg-auction-champagne/10 rounded-lg border border-auction-gold/10">
                        <Lock className="h-4 w-4 text-auction-gold" />
                        <p className="text-xs text-text-secondary">
                            Bid is encrypted locally using FHE before submission.
                        </p>
                    </div>

                    {/* Wallet Connection Warning */}
                    {!isConnected && (
                        <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                            <AlertCircle className="h-4 w-4 text-yellow-600" />
                            <p className="text-xs text-yellow-700">
                                Please connect your wallet to submit a bid.
                            </p>
                        </div>
                    )}
                </div>

                <DialogFooter className="flex gap-2 sm:justify-between">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        className="flex-1"
                        disabled={isConfirming}
                    >
                        {isSuccess ? 'Close' : 'Cancel'}
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        className="flex-1 bg-auction-gold hover:bg-auction-bronze text-white"
                        disabled={isConfirming || isSuccess || !isConnected}
                    >
                        {isConfirming ? 'Encrypting & Signing...' : isSuccess ? 'Submitted ✓' : 'Confirm Bid'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
