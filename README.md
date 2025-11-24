# Solari - Privacy-Preserving NFT Auction Platform

> **Sealed-Bid NFT Auctions Powered by Zama fhEVM**

A cutting-edge NFT auction platform leveraging Fully Homomorphic Encryption (FHE) to ensure complete bid privacy. Built on Zama fhEVM 0.9.1, Solari enables truly sealed-bid auctions where no participant can see others' bids until the auction concludes, preventing bid manipulation and front-running.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Solidity](https://img.shields.io/badge/Solidity-^0.8.24-blue)](https://soliditylang.org/)
[![fhEVM](https://img.shields.io/badge/fhEVM-0.9.1-purple)](https://docs.zama.org/)

---

## 🎯 Overview

**Solari** revolutionizes NFT auctions by introducing **cryptographic privacy** to the bidding process. Traditional on-chain auctions expose all bids publicly, creating opportunities for:
- **Front-running**: Bots monitoring bids and outbidding at the last second
- **Bid manipulation**: Sellers using fake bids to inflate prices
- **Privacy loss**: Public exposure of bidding strategies and financial positions

Our solution uses **Fully Homomorphic Encryption (FHE)** to keep all bids encrypted during the auction. Only after the auction ends are bids revealed through a cryptographically verifiable decryption process.

---

## ✨ Core Features

### 🔐 Complete Privacy
- **Encrypted Bids**: All bid amounts encrypted using FHE (euint64)
- **Sealed-Bid Mechanism**: No one can view bids during the auction, not even the contract owner
- **Front-Running Protection**: Encrypted data prevents MEV attacks and bid sniping
- **Privacy-Preserving**: Bidder identities and strategies remain confidential

### 🎨 Dual Auction Mechanisms

#### **First-Price Auction**
- Highest bidder wins the NFT
- Winner pays their exact bid amount
- Traditional auction model
- **Use Case**: NFTs with well-established market value

#### **Vickrey (Second-Price) Auction**
- Highest bidder wins the NFT
- Winner pays only the second-highest bid amount
- Incentivizes truthful bidding (dominant strategy)
- **Use Case**: Rare/unique NFTs with uncertain valuation

### 🔗 Decentralized Architecture
- **Self-Relaying Decryption**: Client-side decryption using `@zama-fhe/relayer-sdk`
- **No Oracle Dependency**: Eliminates centralized oracle risks (fhEVM 0.9.1 migration)
- **Trustless Settlement**: On-chain signature verification ensures integrity
- **ERC-721 Compatible**: Works with any standard NFT contract

### 🛡️ Security Guarantees
- **Cryptographic Proofs**: KMS-signed decryption values
- **On-Chain Verification**: `FHE.verifySignatures()` validates all decrypted bids
- **Permissionless**: Anyone can trigger settlement (no single point of failure)
- **Anti-Manipulation**: Winners cannot modify submitted bids post-auction

---

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend / DApp                         │
│  (React/Next.js + Wagmi + @zama-fhe/relayer-sdk)              │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Blockchain Layer (Sepolia)                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         SealedBidNFTAuction Contract (fhEVM)             │  │
│  │  • Create auctions                                        │  │
│  │  • Submit encrypted bids (euint64)                       │  │
│  │  • Request bid reveal (makePubliclyDecryptable)          │  │
│  │  • Settle bids (verifySignatures)                        │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              ERC-721 NFT Contracts                        │  │
│  │  • MockNFT (for testing)                                 │  │
│  │  • Any standard ERC-721                                   │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Zama FHE Infrastructure                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Key Management System (KMS)                             │  │
│  │  • Generates FHE keys                                    │  │
│  │  • Signs decrypted values                                │  │
│  │  • Provides cryptographic proofs                         │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Relayer Network                                         │  │
│  │  • Facilitates decryption requests                       │  │
│  │  • Returns signed cleartext values                       │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Technical Stack

| Component | Technology | Version |
|-----------|-----------|---------|
| **Smart Contracts** | Solidity | ^0.8.24 |
| **FHE Library** | @fhevm/solidity | ^0.9.1 |
| **Relayer SDK** | @zama-fhe/relayer-sdk | ^0.3.0-5 |
| **Development Framework** | Hardhat | ^2.27.0 |
| **Testing Framework** | Chai + Mocha | Latest |
| **Token Standard** | ERC-721 | - |
| **Network** | Ethereum Sepolia | Testnet |

---

## 💰 Auction Mechanics

### Auction Lifecycle

```
┌─────────────┐
│  Creation   │  Seller creates auction with NFT, reserve price, duration
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Bidding   │  Bidders submit encrypted bids + deposits (euint64)
└──────┬──────┘  All bids remain encrypted and private
       │
       ▼
┌─────────────┐
│   Closure   │  Auction time expires
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Revealing  │  Anyone calls requestBidReveal()
└──────┬──────┘  Contract marks bids as publicly decryptable
       │
       ▼
┌─────────────┐
│ Decryption  │  Client decrypts bids using @zama-fhe/relayer-sdk
└──────┬──────┘  Obtains cleartext values + KMS signatures
       │
       ▼
┌─────────────┐
│ Settlement  │  Client submits decrypted bids + proofs
└──────┬──────┘  Contract verifies and determines winner
       │
       ▼
┌─────────────┐
│  Claiming   │  Winner pays and claims NFT
└──────┬──────┘  Losers claim refunds
       │
       ▼
┌─────────────┐
│  Complete   │
└─────────────┘
```

### First-Price vs Vickrey Comparison

| Feature | First-Price | Vickrey (Second-Price) |
|---------|-------------|------------------------|
| **Winner** | Highest bidder | Highest bidder |
| **Payment** | Own bid amount | Second-highest bid |
| **Strategy** | Bid below true value | Bid true value (dominant) |
| **Risk** | Overpay or lose | Pay fair market price |
| **Best For** | Liquid markets | Rare/unique items |

**Example:**
```
Bids: 0.10 ETH, 0.07 ETH, 0.05 ETH

First-Price:
  Winner: Bidder A (0.10 ETH)
  Payment: 0.10 ETH

Vickrey:
  Winner: Bidder A (0.10 ETH)
  Payment: 0.07 ETH (saves 0.03 ETH!)
```

---

## 💸 Fee Structure

### Platform Fees
- **Auction Creation**: FREE
- **Bid Submission**: FREE (only gas costs)
- **Bid Reveal**: FREE (any user can trigger)
- **Settlement**: FREE (any user can process)
- **NFT Claim**: FREE (only gas costs)

### Required Deposits
- **Minimum Deposit**: 10% of reserve price
- **Recommended Deposit**: 50%+ of bid amount
- **Deposit Return**: Automatic refund for non-winners
- **Winner Payment**: Deposit applied to final payment

### Gas Cost Estimates (Sepolia Testnet)
| Operation | Estimated Gas | Cost (@ 50 Gwei) |
|-----------|---------------|------------------|
| Create Auction | ~200,000 | ~0.01 ETH |
| Submit Bid (FHE) | ~500,000 | ~0.025 ETH |
| Update Bid | ~400,000 | ~0.02 ETH |
| Request Reveal | ~150,000 | ~0.0075 ETH |
| Settle Bids (5 bids) | ~800,000 | ~0.04 ETH |
| Claim NFT | ~150,000 | ~0.0075 ETH |

**Note**: FHE operations are more expensive than standard EVM operations. Costs will decrease as fhEVM matures.

---

## 🔧 Smart Contract API

### Core Functions

#### `createAuction`
```solidity
function createAuction(
    address nftContract,
    uint256 tokenId,
    uint256 reservePrice,
    uint256 duration,
    AuctionType auctionType
) external returns (uint256 auctionId)
```
**Description**: Creates a new sealed-bid auction
**Parameters**:
- `nftContract`: ERC-721 contract address
- `tokenId`: NFT token identifier
- `reservePrice`: Minimum acceptable bid (≥0.001 ETH)
- `duration`: Auction duration in seconds (1 hour - 30 days)
- `auctionType`: `0` = FirstPrice, `1` = Vickrey

**Returns**: Unique auction ID

---

#### `submitBid`
```solidity
function submitBid(
    uint256 auctionId,
    externalEuint64 encryptedBid,
    bytes calldata proof
) external payable
```
**Description**: Submits an encrypted bid with deposit
**Parameters**:
- `auctionId`: Target auction identifier
- `encryptedBid`: FHE-encrypted bid amount (euint64)
- `proof`: Zero-knowledge proof of encryption validity

**Requires**: `msg.value` ≥ reservePrice / 10

---

#### `updateBid`
```solidity
function updateBid(
    uint256 auctionId,
    externalEuint64 newEncryptedBid,
    bytes calldata proof
) external payable
```
**Description**: Updates existing bid before auction ends
**Note**: Can add additional deposit with `msg.value`

---

#### `requestBidReveal`
```solidity
function requestBidReveal(uint256 auctionId) external
```
**Description**: Marks all bids as publicly decryptable
**Callable**: After auction endTime, by anyone
**Action**: Calls `FHE.makePubliclyDecryptable()` on all bids

---

#### `settleBids`
```solidity
function settleBids(
    uint256 auctionId,
    address[] calldata bidderAddresses,
    uint256[] calldata cleartextBids,
    bytes[] calldata proofs
) external
```
**Description**: Submits decrypted bids with KMS signatures
**Parameters**:
- `bidderAddresses`: Array of bidder addresses
- `cleartextBids`: Array of decrypted bid amounts
- `proofs`: Array of KMS signatures proving authenticity

**Action**: Verifies proofs, determines winner, sets auction to Settled

---

#### `claimNFT`
```solidity
function claimNFT(uint256 auctionId) external payable
```
**Description**: Winner pays final amount and receives NFT
**Payment Logic**:
- If deposit ≥ payment → Refund excess
- If deposit < payment → Must send difference as `msg.value`

---

#### `claimRefund`
```solidity
function claimRefund(uint256 auctionId) external
```
**Description**: Non-winners and cancelled auction participants claim deposits back

---

### View Functions

#### `getAuction`
```solidity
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
)
```

#### `getBid`
```solidity
function getBid(uint256 auctionId, address bidder) external view returns (
    bool exists,
    uint256 deposit,
    bool revealed,
    uint256 cleartextBid
)
```

#### `getBidders`
```solidity
function getBidders(uint256 auctionId) external view returns (address[] memory)
```

#### `getPaymentAmount`
```solidity
function getPaymentAmount(uint256 auctionId) public view returns (uint256)
```
Returns the amount winner must pay (differs between FirstPrice and Vickrey)

#### `areBidsPubliclyDecryptable`
```solidity
function areBidsPubliclyDecryptable(uint256 auctionId) external view returns (bool)
```
Checks if all bids are ready for client-side decryption

---

## 🚀 Development Roadmap

### Phase 1: Foundation (✅ Complete)
- [x] Core auction contract implementation
- [x] FHE integration (euint64 encrypted bids)
- [x] FirstPrice and Vickrey auction types
- [x] MockNFT for testing
- [x] Basic unit tests
- [x] Sepolia testnet deployment
- [x] Documentation

### Phase 2: Enhanced Security
- [ ] Comprehensive integration tests
- [ ] Audit preparation (Certora formal verification)
- [ ] Emergency pause mechanism
- [ ] Time-lock for critical functions
- [ ] Reentrancy protection audit
- [ ] Gas optimization round 1

### Phase 3: User Experience
- [ ] Frontend DApp (React + Next.js)
- [ ] Wallet integration (MetaMask, WalletConnect)
- [ ] Real-time auction status updates
- [ ] Automatic bid reveal trigger
- [ ] Email/push notifications
- [ ] Bid history visualization

### Phase 4: Advanced Features
- [ ] Batch auctions (multiple NFTs)
- [ ] Dutch auction variant
- [ ] Auction bundling (NFT collections)
- [ ] Configurable platform fees
- [ ] Referral/affiliate system
- [ ] ERC-1155 support

### Phase 5: Decentralization
- [ ] Decentralized settlement incentives
- [ ] Governance token for protocol parameters
- [ ] Multi-chain deployment (fhEVM networks)
- [ ] Decentralized frontend (IPFS)
- [ ] Cross-chain NFT auctions (LayerZero/Axelar)

### Phase 6: Ecosystem Growth
- [ ] Mainnet deployment (when fhEVM launches)
- [ ] NFT marketplace integration partnerships
- [ ] Analytics dashboard
- [ ] API for third-party integrations
- [ ] Mobile app (iOS/Android)
- [ ] Bug bounty program

### Phase 7: Optimization
- [ ] Gas optimization round 2
- [ ] Layer 2 integration
- [ ] Batch decryption for large auctions
- [ ] Custom relayer for improved UX
- [ ] CDN for static assets

---

## 🧪 Testing Guide

### Prerequisites
```bash
# Install dependencies
npm install

# Verify installation
npx hardhat --version
```

### Running Tests

#### Run All Tests
```bash
npm test
```

#### Run Specific Test Suites
```bash
# Basic auction functionality
npx hardhat test test/SealedBidNFTAuction.test.js

# NFT contract tests
npx hardhat test test/MockNFT.test.js

# Auction types comparison
npx hardhat test test/AuctionTypes.test.js
```

#### Run with Gas Reporting
```bash
REPORT_GAS=true npm test
```

#### Run with Coverage
```bash
npm run coverage
```

### Test Suite Overview

#### **1. SealedBidNFTAuction.test.js** (17 tests)
**Coverage**: Core auction contract functionality

Tests Include:
- ✅ Contract deployment
- ✅ Auction creation (FirstPrice & Vickrey)
- ✅ Input validation (duration, reserve price, ownership)
- ✅ Encrypted bid submission (FHE.fromExternal)
- ✅ Bid updates with additional deposits
- ✅ Bid reveal mechanism (FHE.makePubliclyDecryptable)
- ✅ Access control and permissions
- ✅ Multiple concurrent auctions
- ✅ Edge cases (zero bidders, auction end states)
- ✅ FHE operation verification (allowThis, allow, isPubliclyDecryptable)

**Key FHE Operations Tested**:
```javascript
✅ FHE.fromExternal() - Encrypted input conversion
✅ FHE.allowThis() - Contract permission
✅ FHE.allow() - Bidder permission
✅ FHE.makePubliclyDecryptable() - Reveal preparation
✅ FHE.isPubliclyDecryptable() - Decryption status check
✅ FHE.isInitialized() - Encrypted value validation
```

---

#### **2. MockNFT.test.js** (18 tests)
**Coverage**: ERC-721 NFT contract implementation

Tests Include:
- ✅ Contract deployment and metadata
- ✅ Single and batch minting
- ✅ Token ownership tracking
- ✅ Approval mechanisms (single and operator)
- ✅ Transfer functionality
- ✅ Balance management
- ✅ Authorization checks
- ✅ Edge cases (zero address, non-existent tokens)
- ✅ Complex multi-user scenarios

---

#### **3. AuctionTypes.test.js** (12 tests)
**Coverage**: FirstPrice vs Vickrey auction mechanics

Tests Include:
- ✅ FirstPrice auction creation and settlement
- ✅ Vickrey auction creation and settlement
- ✅ Payment amount calculations (highest vs second-highest)
- ✅ Single bidder scenarios
- ✅ Multiple bidders (2, 3, 4, 5 participants)
- ✅ Reserve price enforcement
- ✅ Auction cancellation logic
- ✅ Bid ties and edge cases
- ✅ Side-by-side comparison of auction types

**Example Test Output**:
```
📊 Payment Comparison:
   Highest bid: 0.10 ETH
   Second bid: 0.07 ETH
   FirstPrice payment: 0.10 ETH
   Vickrey payment: 0.07 ETH
   Savings with Vickrey: 0.03 ETH
```

---

### Test Execution Examples

#### Basic Test Run
```bash
$ npm test

> sealed-bid-nft-auction@1.0.0 test
> hardhat test

  SealedBidNFTAuction - Basic Functionality Tests
    ✅ should deploy contract successfully (89ms)
    ✅ should create auction with FirstPrice type (142ms)
    ✅ should submit encrypted bid with deposit (267ms)
    ...
    ✅ should verify FHE operations (312ms)

  MockNFT - ERC721 Functionality Tests
    ✅ should deploy with correct name and symbol (45ms)
    ✅ should mint NFT to specified address (123ms)
    ...
    ✅ should handle multiple transfers of same token (198ms)

  SealedBidNFTAuction - Auction Types
    FirstPrice Auction Tests
      ✅ should create FirstPrice auction correctly (156ms)
      ✅ should settle FirstPrice auction with winner paying their bid (412ms)
    Vickrey (Second-Price) Auction Tests
      ✅ should create Vickrey auction correctly (134ms)
      ✅ should settle Vickrey auction with winner paying second-highest bid (489ms)
    ...

  47 passing (8s)
```

#### Running Tests with Verbose Logs
```bash
npx hardhat test --logs
```

#### Running Single Test
```bash
npx hardhat test --grep "should submit encrypted bid"
```

---

### Writing Custom Tests

#### Example: Testing Custom Auction Scenario
```javascript
const { expect } = require("chai");
const { ethers, fhevm } = require("hardhat");

describe("Custom Auction Test", function () {
  let auction, mockNFT;
  let seller, bidder1, bidder2;

  beforeEach(async function () {
    // Initialize fhEVM
    await fhevm.initializeCLIApi();
    [seller, bidder1, bidder2] = await ethers.getSigners();

    // Deploy contracts
    const NFTFactory = await ethers.getContractFactory("MockNFT");
    mockNFT = await NFTFactory.deploy();

    const AuctionFactory = await ethers.getContractFactory("SealedBidNFTAuction");
    auction = await AuctionFactory.deploy();
  });

  it("should handle custom scenario", async function () {
    // Mint NFT
    await mockNFT.connect(seller).mint(seller.address, "ipfs://test");

    // Create auction
    await auction.connect(seller).createAuction(
      await mockNFT.getAddress(),
      0, // tokenId
      ethers.parseEther("0.01"), // reserve
      3600, // 1 hour
      0 // FirstPrice
    );

    // Encrypt and submit bid
    const encrypted = await fhevm
      .createEncryptedInput(await auction.getAddress(), bidder1.address)
      .add64(BigInt(ethers.parseEther("0.05")))
      .encrypt();

    await auction.connect(bidder1).submitBid(
      0, // auctionId
      encrypted.handles[0],
      encrypted.inputProof,
      { value: ethers.parseEther("0.01") }
    );

    // Verify bid submitted
    const bid = await auction.getBid(0, bidder1.address);
    expect(bid.exists).to.equal(true);
  });
});
```

---

### Continuous Integration

#### GitHub Actions Example
```yaml
name: Test Suite

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm install
      - run: npm test
      - run: npm run coverage
      - uses: codecov/codecov-action@v3
```

---

## 📦 Installation & Deployment

### Local Development Setup

```bash
# Clone repository
git clone <repository-url>
cd Solari

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Compile contracts
npm run compile

# Run tests
npm test
```

### Environment Variables

Create `.env` file:
```env
# RPC Configuration
SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com

# Deployment Account
PRIVATE_KEY=your_private_key_here

# Optional: Etherscan API for contract verification
ETHERSCAN_API_KEY=your_etherscan_key
```

### Deploy to Sepolia Testnet

```bash
# Deploy auction contract
npx hardhat run scripts/deploy.js --network sepolia

# Verify contract on Etherscan
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

### Deploy Script Example

```javascript
// scripts/deploy.js
const hre = require("hardhat");

async function main() {
  // Deploy MockNFT
  const MockNFT = await hre.ethers.getContractFactory("MockNFT");
  const nft = await MockNFT.deploy();
  await nft.waitForDeployment();
  console.log("MockNFT deployed to:", await nft.getAddress());

  // Deploy Auction Contract
  const Auction = await hre.ethers.getContractFactory("SealedBidNFTAuction");
  const auction = await Auction.deploy();
  await auction.waitForDeployment();
  console.log("SealedBidNFTAuction deployed to:", await auction.getAddress());

  // Save deployment info
  const deployments = {
    mockNFT: await nft.getAddress(),
    auction: await auction.getAddress(),
    network: hre.network.name,
    timestamp: Date.now()
  };

  require('fs').writeFileSync(
    'deployments.json',
    JSON.stringify(deployments, null, 2)
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

---

## 🔌 Frontend Integration

### Installing Client Dependencies

```bash
npm install @zama-fhe/relayer-sdk wagmi viem
```

### Example: Submit Encrypted Bid

```typescript
import { createFhevmInstance } from "@zama-fhe/relayer-sdk";
import { useAccount, useContractWrite } from "wagmi";

async function submitBid(auctionId: number, bidAmount: bigint) {
  // 1. Initialize fhEVM SDK
  const fhevm = await createFhevmInstance({
    network: "sepolia",
    gatewayUrl: "https://gateway.sepolia.fhevm.io"
  });

  // 2. Get signer address
  const { address } = useAccount();

  // 3. Create encrypted input
  const encrypted = await fhevm
    .createEncryptedInput(AUCTION_CONTRACT_ADDRESS, address)
    .add64(bidAmount)
    .encrypt();

  // 4. Submit to contract
  const { write } = useContractWrite({
    address: AUCTION_CONTRACT_ADDRESS,
    abi: AUCTION_ABI,
    functionName: "submitBid",
    args: [auctionId, encrypted.handles[0], encrypted.inputProof],
    value: depositAmount
  });

  await write();
}
```

### Example: Decrypt and Settle Bids

```typescript
import { createFhevmInstance } from "@zama-fhe/relayer-sdk";

async function decryptAndSettle(auctionId: number) {
  const fhevm = await createFhevmInstance({ network: "sepolia" });

  // 1. Get all bidders
  const bidders = await auctionContract.read.getBidders([auctionId]);

  // 2. Decrypt each bid
  const decryptedBids = [];
  for (const bidder of bidders) {
    const bid = await auctionContract.read.getBid([auctionId, bidder]);

    // Request decryption from relayer
    const { cleartext, signature } = await fhevm.publicDecrypt(
      bid.encryptedBid
    );

    decryptedBids.push({
      bidder,
      amount: cleartext,
      proof: signature
    });
  }

  // 3. Submit settlement transaction
  await auctionContract.write.settleBids([
    auctionId,
    decryptedBids.map(b => b.bidder),
    decryptedBids.map(b => b.amount),
    decryptedBids.map(b => b.proof)
  ]);
}
```

---

## 🔒 Security Considerations

### Cryptographic Security
✅ **FHE Encryption**: All bids encrypted with euint64
✅ **KMS Signatures**: Decrypted values signed by Key Management System
✅ **On-Chain Verification**: `FHE.verifySignatures()` validates authenticity
✅ **No Centralized Oracle**: Self-relaying eliminates single point of failure

### Smart Contract Security
✅ **Reentrancy Protection**: Uses Checks-Effects-Interactions pattern
✅ **Integer Overflow**: Solidity 0.8+ built-in protection
✅ **Access Control**: Function-level permission checks
✅ **Emergency Pause**: (Planned for Phase 2)

### Economic Security
✅ **Reserve Price**: Prevents selling below minimum acceptable value
✅ **Deposit Requirements**: Ensures bidder commitment (10% minimum)
✅ **Vickrey Incentives**: Encourages truthful bidding
✅ **No Hidden Fees**: Transparent cost structure

### Known Limitations
⚠️ **Gas Costs**: FHE operations are expensive (~5-10x standard EVM)
⚠️ **Client Dependency**: Requires active client for decryption
⚠️ **Testnet Only**: Mainnet deployment pending fhEVM production release
⚠️ **Scalability**: Recommended max 50 bidders per auction

---

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Write comprehensive tests for new features
- Follow Solidity style guide
- Document all public functions
- Update README for API changes

---

## 📄 License

This project is licensed under the **MIT License** - see [LICENSE](LICENSE) file for details.

---

## 📚 Additional Resources

### Zama fhEVM Documentation
- [Official Docs](https://docs.zama.org/)
- [Migration Guide v0.9](https://docs.zama.org/protocol/solidity-guides/development-guide/migration)
- [Relayer SDK](https://www.npmjs.com/package/@zama-fhe/relayer-sdk)
- [fhEVM Solidity Library](https://github.com/zama-ai/fhevm)

### Auction Theory
- [Vickrey Auction (Wikipedia)](https://en.wikipedia.org/wiki/Vickrey_auction)
- [Sealed-Bid Auctions](https://en.wikipedia.org/wiki/First-price_sealed-bid_auction)
- [Mechanism Design](https://en.wikipedia.org/wiki/Mechanism_design)

### Blockchain & Cryptography
- [Fully Homomorphic Encryption](https://en.wikipedia.org/wiki/Homomorphic_encryption)
- [Zero-Knowledge Proofs](https://ethereum.org/en/zero-knowledge-proofs/)
- [ERC-721 Standard](https://eips.ethereum.org/EIPS/eip-721)

---

## 💬 Support & Community

- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-repo/discussions)

---

## 🙏 Acknowledgments

Built with ❤️ using:
- [Zama](https://zama.ai/) for pioneering FHE technology
- [Hardhat](https://hardhat.org/) for development framework
- [OpenZeppelin](https://openzeppelin.com/) for security best practices
- [Ethereum](https://ethereum.org/) for the decentralized platform

---

**⚡ Powered by Fully Homomorphic Encryption | 🔐 True Privacy, True Fairness**
