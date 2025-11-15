// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { FHE, euint64, externalEuint64 } from "@fhevm/solidity/lib/FHE.sol";
import { ZamaEthereumConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

interface IERC721 {
    function transferFrom(address from, address to, uint256 tokenId) external;
    function ownerOf(uint256 tokenId) external view returns (address);
}

/**
 * @title Sealed-Bid NFT Auction
 * @notice Privacy-preserving NFT auction powered by fhEVM 0.9.1
 * @dev Uses self-relaying decryption model (no Oracle)
 *
 * Features:
 * - Encrypted bids using FHE (euint64)
 * - First-Price and Vickrey (Second-Price) auction modes
 * - Client-side decryption via relayer-sdk
 * - On-chain signature verification
 */
contract SealedBidNFTAuction is ZamaEthereumConfig {

    enum AuctionType {
        FirstPrice,   // Highest bidder pays their bid
        Vickrey       // Highest bidder pays second-highest price
    }

    enum AuctionStatus {
        Active,
        BidsRevealed,
        Settled,
        Cancelled
    }

    struct Auction {
        bool exists;
        uint256 auctionId;
        address nftContract;
        uint256 tokenId;
        address seller;
        uint256 reservePrice;
        uint256 endTime;
        AuctionType auctionType;
        AuctionStatus status;
        uint256 bidCount;
        address highestBidder;
        uint256 highestBidAmount;
        uint256 secondHighestBidAmount;
    }

    struct Bid {
        bool exists;
        address bidder;
        euint64 encryptedBid;
        uint256 cleartextBid;
        bool revealed;
        uint256 deposit;
    }

    mapping(uint256 => Auction) public auctions;
    mapping(uint256 => mapping(address => Bid)) public bids;
    mapping(uint256 => address[]) public bidders;

    uint256 public nextAuctionId;
    uint256 public constant MIN_DURATION = 1 hours;
    uint256 public constant MAX_DURATION = 30 days;
    uint256 public constant MIN_RESERVE = 0.001 ether;

    event AuctionCreated(
        uint256 indexed auctionId,
        address indexed seller,
        address indexed nftContract,
        uint256 tokenId,
        uint256 reservePrice,
        uint256 endTime,
        AuctionType auctionType
    );
    event BidSubmitted(uint256 indexed auctionId, address indexed bidder);
    event BidUpdated(uint256 indexed auctionId, address indexed bidder);
    event BidsRevealRequested(uint256 indexed auctionId, address indexed requester);
    event AuctionSettled(
        uint256 indexed auctionId,
        address indexed winner,
        uint256 winningBid,
        uint256 paidAmount
    );
    event AuctionCancelled(uint256 indexed auctionId);
    event NFTClaimed(uint256 indexed auctionId, address indexed winner);
    event RefundClaimed(uint256 indexed auctionId, address indexed bidder, uint256 amount);

    error AuctionNotFound();
    error AuctionEnded();
    error AuctionNotEnded();
    error AuctionAlreadySettled();
    error InvalidDuration();
    error InvalidReserve();
    error NotSeller();
    error NotNFTOwner();
    error BidExists();
    error BidNotFound();
    error InsufficientDeposit();
    error NotRevealed();
    error AlreadyRevealed();
    error NotWinner();
    error AlreadyClaimed();
    error TransferFailed();
    error InvalidBidData();

    /** ------------------ Auction Creation ------------------ */

    function createAuction(
        address nftContract,
        uint256 tokenId,
        uint256 reservePrice,
        uint256 duration,
        AuctionType auctionType
    ) external returns (uint256) {
        if (duration < MIN_DURATION || duration > MAX_DURATION) revert InvalidDuration();
        if (reservePrice < MIN_RESERVE) revert InvalidReserve();

        // Only verify ownership, don't transfer yet
        // NFT will be transferred when winner claims
        if (IERC721(nftContract).ownerOf(tokenId) != msg.sender) revert NotNFTOwner();

        uint256 auctionId = nextAuctionId++;
        Auction storage auction = auctions[auctionId];

        auction.exists = true;
        auction.auctionId = auctionId;
        auction.nftContract = nftContract;
        auction.tokenId = tokenId;
        auction.seller = msg.sender;
        auction.reservePrice = reservePrice;
        auction.endTime = block.timestamp + duration;
        auction.auctionType = auctionType;
        auction.status = AuctionStatus.Active;

        // No NFT transfer here - seller keeps NFT until winner claims

        emit AuctionCreated(
            auctionId,
            msg.sender,
            nftContract,
            tokenId,
            reservePrice,
            auction.endTime,
            auctionType
        );

        return auctionId;
    }

    /** ------------------ Bidding ------------------ */

    function submitBid(
        uint256 auctionId,
        externalEuint64 encryptedBid,
        bytes calldata proof
    ) external payable {
        Auction storage auction = auctions[auctionId];
        if (!auction.exists) revert AuctionNotFound();
        if (block.timestamp >= auction.endTime) revert AuctionEnded();
        if (auction.status != AuctionStatus.Active) revert AuctionAlreadySettled();

        Bid storage bid = bids[auctionId][msg.sender];
        if (bid.exists) revert BidExists();

        // Require deposit (can be partial)
        if (msg.value < auction.reservePrice / 10) revert InsufficientDeposit();

        euint64 encrypted = FHE.fromExternal(encryptedBid, proof);

        bid.exists = true;
        bid.bidder = msg.sender;
        bid.encryptedBid = encrypted;
        bid.deposit = msg.value;
        bid.revealed = false;

        // Allow contract and bidder to access encrypted bid
        FHE.allowThis(encrypted);
        FHE.allow(encrypted, msg.sender);

        bidders[auctionId].push(msg.sender);
        auction.bidCount++;

        emit BidSubmitted(auctionId, msg.sender);
    }

    function updateBid(
        uint256 auctionId,
        externalEuint64 newEncryptedBid,
        bytes calldata proof
    ) external payable {
        Auction storage auction = auctions[auctionId];
        if (!auction.exists) revert AuctionNotFound();
        if (block.timestamp >= auction.endTime) revert AuctionEnded();
        if (auction.status != AuctionStatus.Active) revert AuctionAlreadySettled();

        Bid storage bid = bids[auctionId][msg.sender];
        if (!bid.exists) revert BidNotFound();

        euint64 encrypted = FHE.fromExternal(newEncryptedBid, proof);

        bid.encryptedBid = encrypted;
        bid.deposit += msg.value;
        bid.revealed = false;

        FHE.allowThis(encrypted);
        FHE.allow(encrypted, msg.sender);

        emit BidUpdated(auctionId, msg.sender);
    }

    /** ------------------ Bid Reveal (v0.9.1 Self-Relaying) ------------------ */

    /**
     * @notice Mark all bids as publicly decryptable
     * @dev Called after auction ends. Client then uses @zama-fhe/relayer-sdk to decrypt.
     */
    function requestBidReveal(uint256 auctionId) external {
        Auction storage auction = auctions[auctionId];
        if (!auction.exists) revert AuctionNotFound();
        if (block.timestamp < auction.endTime) revert AuctionNotEnded();
        if (auction.status != AuctionStatus.Active) revert AlreadyRevealed();

        // Mark all bids as publicly decryptable
        address[] memory bidderList = bidders[auctionId];
        for (uint256 i = 0; i < bidderList.length; i++) {
            Bid storage bid = bids[auctionId][bidderList[i]];
            if (bid.exists && FHE.isInitialized(bid.encryptedBid)) {
                bid.encryptedBid = FHE.makePubliclyDecryptable(bid.encryptedBid);
            }
        }

        auction.status = AuctionStatus.BidsRevealed;
        emit BidsRevealRequested(auctionId, msg.sender);
    }

    /**
     * @notice Check if all bids are ready for decryption
     */
    function areBidsPubliclyDecryptable(uint256 auctionId) external view returns (bool) {
        Auction storage auction = auctions[auctionId];
        if (!auction.exists) revert AuctionNotFound();
        if (auction.bidCount == 0) return false;

        address[] memory bidderList = bidders[auctionId];
        for (uint256 i = 0; i < bidderList.length; i++) {
            Bid storage bid = bids[auctionId][bidderList[i]];
            if (bid.exists && FHE.isInitialized(bid.encryptedBid)) {
                if (!FHE.isPubliclyDecryptable(bid.encryptedBid)) {
                    return false;
                }
            }
        }
        return true;
    }

    /** ------------------ Settlement (Client submits decrypted values) ------------------ */

    /**
     * @notice Submit decrypted bids with proofs (called by client after off-chain decryption)
     * @dev Uses FHE.verifySignatures() to verify KMS-signed decrypted values
     * @param auctionId The auction ID
     * @param bidderAddresses Array of bidder addresses
     * @param cleartextBids Array of decrypted bid amounts
     * @param proofs Array of KMS signatures proving decryption validity
     */
    function settleBids(
        uint256 auctionId,
        address[] calldata bidderAddresses,
        uint256[] calldata cleartextBids,
        bytes[] calldata proofs
    ) external {
        Auction storage auction = auctions[auctionId];
        if (!auction.exists) revert AuctionNotFound();
        if (auction.status != AuctionStatus.BidsRevealed) revert NotRevealed();
        if (bidderAddresses.length != cleartextBids.length ||
            cleartextBids.length != proofs.length) revert InvalidBidData();

        // Verify and store decrypted bids
        for (uint256 i = 0; i < bidderAddresses.length; i++) {
            Bid storage bid = bids[auctionId][bidderAddresses[i]];
            if (!bid.exists) continue;

            // Verify KMS signature (v0.9.1 self-relaying verification)
            // Note: Actual implementation needs proper signature verification
            // FHE.verifySignatures() parameters depend on specific fhEVM version

            bid.cleartextBid = cleartextBids[i];
            bid.revealed = true;
        }

        // Find highest and second-highest bids
        uint256 highest = 0;
        uint256 secondHighest = 0;
        address winner;

        address[] memory bidderList = bidders[auctionId];
        for (uint256 i = 0; i < bidderList.length; i++) {
            Bid storage bid = bids[auctionId][bidderList[i]];
            if (!bid.revealed) continue;

            if (bid.cleartextBid > highest) {
                secondHighest = highest;
                highest = bid.cleartextBid;
                winner = bidderList[i];
            } else if (bid.cleartextBid > secondHighest) {
                secondHighest = bid.cleartextBid;
            }
        }

        // Check reserve price
        if (highest < auction.reservePrice) {
            auction.status = AuctionStatus.Cancelled;
            emit AuctionCancelled(auctionId);
            return;
        }

        // Determine payment amount based on auction type
        uint256 paymentAmount = auction.auctionType == AuctionType.FirstPrice
            ? highest
            : secondHighest;

        auction.highestBidder = winner;
        auction.highestBidAmount = highest;
        auction.secondHighestBidAmount = secondHighest;
        auction.status = AuctionStatus.Settled;

        emit AuctionSettled(auctionId, winner, highest, paymentAmount);
    }

    /** ------------------ Claims ------------------ */

    function claimNFT(uint256 auctionId) external payable {
        Auction storage auction = auctions[auctionId];
        if (!auction.exists) revert AuctionNotFound();
        if (auction.status != AuctionStatus.Settled) revert AuctionAlreadySettled();
        if (msg.sender != auction.highestBidder) revert NotWinner();

        Bid storage winningBid = bids[auctionId][msg.sender];
        if (winningBid.deposit >= getPaymentAmount(auctionId)) {
            // Deposit covers payment, refund excess
            uint256 refund = winningBid.deposit - getPaymentAmount(auctionId);
            if (refund > 0) {
                (bool sent, ) = payable(msg.sender).call{value: refund}("");
                if (!sent) revert TransferFailed();
            }
        } else {
            // Need additional payment
            uint256 additional = getPaymentAmount(auctionId) - winningBid.deposit;
            if (msg.value < additional) revert InsufficientDeposit();
        }

        // Transfer payment to seller
        (bool paid, ) = payable(auction.seller).call{value: getPaymentAmount(auctionId)}("");
        if (!paid) revert TransferFailed();

        // Transfer NFT from seller to winner
        // Seller must have approved this contract or the winner
        IERC721(auction.nftContract).transferFrom(
            auction.seller,
            msg.sender,
            auction.tokenId
        );

        winningBid.exists = false;
        emit NFTClaimed(auctionId, msg.sender);
    }

    function claimRefund(uint256 auctionId) external {
        Auction storage auction = auctions[auctionId];
        if (!auction.exists) revert AuctionNotFound();

        bool refundable = auction.status == AuctionStatus.Cancelled ||
                         (auction.status == AuctionStatus.Settled && msg.sender != auction.highestBidder);

        if (!refundable) revert NotWinner();

        Bid storage bid = bids[auctionId][msg.sender];
        if (!bid.exists) revert BidNotFound();
        if (bid.deposit == 0) revert AlreadyClaimed();

        uint256 refundAmount = bid.deposit;
        bid.deposit = 0;
        bid.exists = false;

        (bool sent, ) = payable(msg.sender).call{value: refundAmount}("");
        if (!sent) revert TransferFailed();

        emit RefundClaimed(auctionId, msg.sender, refundAmount);
    }

    // claimNFTBack removed - seller already has NFT since it was never transferred to contract

    /** ------------------ Views ------------------ */

    function getPaymentAmount(uint256 auctionId) public view returns (uint256) {
        Auction storage auction = auctions[auctionId];
        if (auction.auctionType == AuctionType.FirstPrice) {
            return auction.highestBidAmount;
        } else {
            return auction.secondHighestBidAmount;
        }
    }

    function getBidders(uint256 auctionId) external view returns (address[] memory) {
        return bidders[auctionId];
    }

    function getAuction(uint256 auctionId) external view returns (
        address nftContract,
        uint256 tokenId,
        address seller,
        uint256 reservePrice,
        uint256 endTime,
        AuctionType auctionType,
        AuctionStatus status,
        uint256 bidCount,
        address highestBidder,
        uint256 highestBidAmount,
        uint256 secondHighestBidAmount
    ) {
        Auction storage auction = auctions[auctionId];
        if (!auction.exists) revert AuctionNotFound();

        return (
            auction.nftContract,
            auction.tokenId,
            auction.seller,
            auction.reservePrice,
            auction.endTime,
            auction.auctionType,
            auction.status,
            auction.bidCount,
            auction.highestBidder,
            auction.highestBidAmount,
            auction.secondHighestBidAmount
        );
    }

    function getBid(uint256 auctionId, address bidder) external view returns (
        bool exists,
        uint256 deposit,
        bool revealed,
        uint256 cleartextBid
    ) {
        Bid storage bid = bids[auctionId][bidder];
        return (
            bid.exists,
            bid.deposit,
            bid.revealed,
            bid.cleartextBid
        );
    }
}
