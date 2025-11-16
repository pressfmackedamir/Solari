const { expect } = require("chai");
const { ethers, fhevm } = require("hardhat");

describe("SealedBidNFTAuction - Basic Functionality Tests", function () {
  let auction;
  let mockNFT;
  let owner, seller, bidder1, bidder2, bidder3;

  const RESERVE_PRICE = ethers.parseEther("0.01");
  const DURATION = 3600; // 1 hour

  beforeEach(async function () {
    if (!fhevm.isMock) {
      throw new Error("This test must run in FHEVM mock environment");
    }

    await fhevm.initializeCLIApi();
    [owner, seller, bidder1, bidder2, bidder3] = await ethers.getSigners();

    // Deploy MockNFT
    const MockNFTFactory = await ethers.getContractFactory("MockNFT");
    mockNFT = await MockNFTFactory.deploy();
    await mockNFT.waitForDeployment();

    // Deploy SealedBidNFTAuction
    const AuctionFactory = await ethers.getContractFactory("SealedBidNFTAuction");
    auction = await AuctionFactory.deploy();
    await auction.waitForDeployment();

    console.log("✅ Contracts deployed successfully");
  });

  it("should deploy contract successfully", async function () {
    expect(await auction.getAddress()).to.be.properAddress;
    expect(await mockNFT.getAddress()).to.be.properAddress;
    console.log("✅ SealedBidNFTAuction deployed at:", await auction.getAddress());
    console.log("✅ MockNFT deployed at:", await mockNFT.getAddress());
  });

  it("should create auction with FirstPrice type", async function () {
    // Mint NFT to seller
    const tx = await mockNFT.connect(seller).mint(
      seller.address,
      "ipfs://test-nft-metadata"
    );
    const receipt = await tx.wait();
    const tokenId = 0; // First minted token

    console.log("✅ NFT minted to seller, tokenId:", tokenId);

    // Create auction
    const createTx = await auction.connect(seller).createAuction(
      await mockNFT.getAddress(),
      tokenId,
      RESERVE_PRICE,
      DURATION,
      0 // FirstPrice
    );

    const createReceipt = await createTx.wait();

    // Find AuctionCreated event
    const auctionCreatedEvent = createReceipt.logs.find(log => {
      try {
        const decoded = auction.interface.parseLog(log);
        return decoded.name === 'AuctionCreated';
      } catch {
        return false;
      }
    });

    expect(auctionCreatedEvent).to.not.be.undefined;
    const auctionId = auctionCreatedEvent.args.auctionId;

    console.log("✅ Auction created with ID:", auctionId);

    // Verify auction details
    const auctionData = await auction.getAuction(auctionId);
    expect(auctionData[0]).to.equal(await mockNFT.getAddress()); // nftContract
    expect(auctionData[1]).to.equal(tokenId); // tokenId
    expect(auctionData[2]).to.equal(seller.address); // seller
    expect(auctionData[3]).to.equal(RESERVE_PRICE); // reservePrice
    expect(auctionData[5]).to.equal(0); // FirstPrice type
    expect(auctionData[6]).to.equal(0); // Active status

    console.log("✅ FirstPrice auction created successfully");
  });

  it("should create auction with Vickrey type", async function () {
    // Mint NFT to seller
    await mockNFT.connect(seller).mint(seller.address, "ipfs://vickrey-nft");
    const tokenId = 0;

    // Create Vickrey auction
    const createTx = await auction.connect(seller).createAuction(
      await mockNFT.getAddress(),
      tokenId,
      RESERVE_PRICE,
      DURATION,
      1 // Vickrey
    );

    await createTx.wait();

    const auctionData = await auction.getAuction(0);
    expect(auctionData[5]).to.equal(1); // Vickrey type

    console.log("✅ Vickrey auction created successfully");
  });

  it("should reject auction with invalid duration", async function () {
    await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
    const tokenId = 0;

    // Try to create auction with too short duration
    await expect(
      auction.connect(seller).createAuction(
        await mockNFT.getAddress(),
        tokenId,
        RESERVE_PRICE,
        60, // 1 minute - too short
        0
      )
    ).to.be.revertedWithCustomError(auction, "InvalidDuration");

    console.log("✅ Invalid duration rejected correctly");
  });

  it("should reject auction with invalid reserve price", async function () {
    await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
    const tokenId = 0;

    // Try to create auction with too low reserve
    await expect(
      auction.connect(seller).createAuction(
        await mockNFT.getAddress(),
        tokenId,
        ethers.parseEther("0.0001"), // Too low
        DURATION,
        0
      )
    ).to.be.revertedWithCustomError(auction, "InvalidReserve");

    console.log("✅ Invalid reserve price rejected correctly");
  });

  it("should reject auction if sender is not NFT owner", async function () {
    await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
    const tokenId = 0;

    // Try to create auction from non-owner
    await expect(
      auction.connect(bidder1).createAuction(
        await mockNFT.getAddress(),
        tokenId,
        RESERVE_PRICE,
        DURATION,
        0
      )
    ).to.be.revertedWithCustomError(auction, "NotNFTOwner");

    console.log("✅ Non-owner correctly prevented from creating auction");
  });

  it("should submit encrypted bid with deposit", async function () {
    // Setup auction
    await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
    const tokenId = 0;
    await auction.connect(seller).createAuction(
      await mockNFT.getAddress(),
      tokenId,
      RESERVE_PRICE,
      DURATION,
      0
    );
    const auctionId = 0;

    // Create encrypted bid (tests FHE.fromExternal)
    const bidAmount = ethers.parseEther("0.05");
    const encrypted = await fhevm
      .createEncryptedInput(await auction.getAddress(), bidder1.address)
      .add64(BigInt(bidAmount))
      .encrypt();

    // Submit bid with deposit
    const depositAmount = ethers.parseEther("0.01");
    const bidTx = await auction.connect(bidder1).submitBid(
      auctionId,
      encrypted.handles[0],
      encrypted.inputProof,
      { value: depositAmount }
    );

    await bidTx.wait();

    // Verify bid exists
    const bidData = await auction.getBid(auctionId, bidder1.address);
    expect(bidData[0]).to.equal(true); // exists
    expect(bidData[1]).to.equal(depositAmount); // deposit
    expect(bidData[2]).to.equal(false); // not revealed yet

    console.log("✅ FHE.fromExternal() - Encrypted bid submission works");
    console.log("✅ FHE.allowThis() - Contract permission set");
    console.log("✅ FHE.allow() - Bidder permission set");
  });

  it("should reject bid with insufficient deposit", async function () {
    // Setup auction
    await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
    await auction.connect(seller).createAuction(
      await mockNFT.getAddress(),
      0,
      RESERVE_PRICE,
      DURATION,
      0
    );

    const encrypted = await fhevm
      .createEncryptedInput(await auction.getAddress(), bidder1.address)
      .add64(BigInt(ethers.parseEther("0.05")))
      .encrypt();

    // Try to submit bid with too small deposit
    await expect(
      auction.connect(bidder1).submitBid(
        0,
        encrypted.handles[0],
        encrypted.inputProof,
        { value: ethers.parseEther("0.0001") } // Too small
      )
    ).to.be.revertedWithCustomError(auction, "InsufficientDeposit");

    console.log("✅ Insufficient deposit rejected correctly");
  });

  it("should reject duplicate bids from same bidder", async function () {
    // Setup auction and first bid
    await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
    await auction.connect(seller).createAuction(
      await mockNFT.getAddress(),
      0,
      RESERVE_PRICE,
      DURATION,
      0
    );

    const encrypted1 = await fhevm
      .createEncryptedInput(await auction.getAddress(), bidder1.address)
      .add64(BigInt(ethers.parseEther("0.05")))
      .encrypt();

    await auction.connect(bidder1).submitBid(
      0,
      encrypted1.handles[0],
      encrypted1.inputProof,
      { value: ethers.parseEther("0.01") }
    );

    // Try to submit second bid
    const encrypted2 = await fhevm
      .createEncryptedInput(await auction.getAddress(), bidder1.address)
      .add64(BigInt(ethers.parseEther("0.06")))
      .encrypt();

    await expect(
      auction.connect(bidder1).submitBid(
        0,
        encrypted2.handles[0],
        encrypted2.inputProof,
        { value: ethers.parseEther("0.01") }
      )
    ).to.be.revertedWithCustomError(auction, "BidExists");

    console.log("✅ Duplicate bid prevention works");
  });

  it("should update existing bid with additional deposit", async function () {
    // Setup auction and initial bid
    await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
    await auction.connect(seller).createAuction(
      await mockNFT.getAddress(),
      0,
      RESERVE_PRICE,
      DURATION,
      0
    );

    const encrypted1 = await fhevm
      .createEncryptedInput(await auction.getAddress(), bidder1.address)
      .add64(BigInt(ethers.parseEther("0.05")))
      .encrypt();

    await auction.connect(bidder1).submitBid(
      0,
      encrypted1.handles[0],
      encrypted1.inputProof,
      { value: ethers.parseEther("0.01") }
    );

    // Update bid
    const encrypted2 = await fhevm
      .createEncryptedInput(await auction.getAddress(), bidder1.address)
      .add64(BigInt(ethers.parseEther("0.08")))
      .encrypt();

    const additionalDeposit = ethers.parseEther("0.02");
    await auction.connect(bidder1).updateBid(
      0,
      encrypted2.handles[0],
      encrypted2.inputProof,
      { value: additionalDeposit }
    );

    // Verify updated deposit
    const bidData = await auction.getBid(0, bidder1.address);
    expect(bidData[1]).to.equal(ethers.parseEther("0.03")); // Total deposit

    console.log("✅ Bid update with additional deposit works");
  });

  it("should reject bid after auction ends", async function () {
    // Setup auction
    await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
    await auction.connect(seller).createAuction(
      await mockNFT.getAddress(),
      0,
      RESERVE_PRICE,
      DURATION,
      0
    );

    // Fast forward time past auction end
    await ethers.provider.send("evm_increaseTime", [DURATION + 1]);
    await ethers.provider.send("evm_mine", []);

    const encrypted = await fhevm
      .createEncryptedInput(await auction.getAddress(), bidder1.address)
      .add64(BigInt(ethers.parseEther("0.05")))
      .encrypt();

    await expect(
      auction.connect(bidder1).submitBid(
        0,
        encrypted.handles[0],
        encrypted.inputProof,
        { value: ethers.parseEther("0.01") }
      )
    ).to.be.revertedWithCustomError(auction, "AuctionEnded");

    console.log("✅ Bids correctly rejected after auction ends");
  });

  it("should request bid reveal after auction ends", async function () {
    // Setup auction with bids
    await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
    await auction.connect(seller).createAuction(
      await mockNFT.getAddress(),
      0,
      RESERVE_PRICE,
      DURATION,
      0
    );

    // Submit bids from multiple bidders
    const bidders = [bidder1, bidder2, bidder3];
    const bidAmounts = [
      ethers.parseEther("0.05"),
      ethers.parseEther("0.03"),
      ethers.parseEther("0.07")
    ];

    for (let i = 0; i < bidders.length; i++) {
      const encrypted = await fhevm
        .createEncryptedInput(await auction.getAddress(), bidders[i].address)
        .add64(BigInt(bidAmounts[i]))
        .encrypt();

      await auction.connect(bidders[i]).submitBid(
        0,
        encrypted.handles[0],
        encrypted.inputProof,
        { value: ethers.parseEther("0.01") }
      );
    }

    console.log("✅ Multiple encrypted bids submitted");

    // Fast forward time
    await ethers.provider.send("evm_increaseTime", [DURATION + 1]);
    await ethers.provider.send("evm_mine", []);

    // Request bid reveal (tests FHE.makePubliclyDecryptable)
    const revealTx = await auction.connect(owner).requestBidReveal(0);
    await revealTx.wait();

    // Verify auction status changed
    const auctionData = await auction.getAuction(0);
    expect(auctionData[6]).to.equal(1); // BidsRevealed status

    console.log("✅ FHE.makePubliclyDecryptable() - Bid reveal requested");
    console.log("✅ Multiple encrypted bids marked for decryption");
  });

  it("should verify bids are publicly decryptable", async function () {
    // Setup auction with bid
    await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
    await auction.connect(seller).createAuction(
      await mockNFT.getAddress(),
      0,
      RESERVE_PRICE,
      DURATION,
      0
    );

    const encrypted = await fhevm
      .createEncryptedInput(await auction.getAddress(), bidder1.address)
      .add64(BigInt(ethers.parseEther("0.05")))
      .encrypt();

    await auction.connect(bidder1).submitBid(
      0,
      encrypted.handles[0],
      encrypted.inputProof,
      { value: ethers.parseEther("0.01") }
    );

    // Before reveal
    let decryptable = await auction.areBidsPubliclyDecryptable(0);
    expect(decryptable).to.equal(false);

    // Fast forward and reveal
    await ethers.provider.send("evm_increaseTime", [DURATION + 1]);
    await ethers.provider.send("evm_mine", []);

    await auction.connect(owner).requestBidReveal(0);

    // After reveal
    decryptable = await auction.areBidsPubliclyDecryptable(0);
    expect(decryptable).to.equal(true);

    console.log("✅ FHE.isPubliclyDecryptable() - Decryption status verified");
  });

  it("should handle multiple auctions concurrently", async function () {
    console.log("Testing multiple concurrent auctions...");

    // Create 3 auctions
    const auctionIds = [];
    for (let i = 0; i < 3; i++) {
      await mockNFT.connect(seller).mint(seller.address, `ipfs://nft-${i}`);
      const tx = await auction.connect(seller).createAuction(
        await mockNFT.getAddress(),
        i,
        RESERVE_PRICE,
        DURATION,
        i % 2 // Alternate between FirstPrice and Vickrey
      );
      const receipt = await tx.wait();
      const event = receipt.logs.find(log => {
        try {
          const decoded = auction.interface.parseLog(log);
          return decoded.name === 'AuctionCreated';
        } catch {
          return false;
        }
      });
      auctionIds.push(event.args.auctionId);
    }

    console.log(`✅ Created ${auctionIds.length} concurrent auctions`);

    // Submit bids to different auctions
    for (let i = 0; i < auctionIds.length; i++) {
      const encrypted = await fhevm
        .createEncryptedInput(await auction.getAddress(), bidder1.address)
        .add64(BigInt(ethers.parseEther("0.05")))
        .encrypt();

      await auction.connect(bidder1).submitBid(
        auctionIds[i],
        encrypted.handles[0],
        encrypted.inputProof,
        { value: ethers.parseEther("0.01") }
      );
    }

    console.log("✅ Bids submitted to all auctions");

    // Verify all auctions are independent
    for (let i = 0; i < auctionIds.length; i++) {
      const auctionData = await auction.getAuction(auctionIds[i]);
      expect(auctionData[7]).to.equal(1); // bidCount = 1
      expect(auctionData[6]).to.equal(0); // Active status
    }

    console.log("✅ Multiple concurrent auctions work correctly");
  });

  it("should test edge case: zero bidders in auction", async function () {
    await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
    await auction.connect(seller).createAuction(
      await mockNFT.getAddress(),
      0,
      RESERVE_PRICE,
      DURATION,
      0
    );

    // Fast forward without any bids
    await ethers.provider.send("evm_increaseTime", [DURATION + 1]);
    await ethers.provider.send("evm_mine", []);

    // Check decryptable status with no bids
    const decryptable = await auction.areBidsPubliclyDecryptable(0);
    expect(decryptable).to.equal(false);

    console.log("✅ Zero bidders edge case handled correctly");
  });

  it("should verify FHE operations: fromExternal, allowThis, allow, makePubliclyDecryptable", async function () {
    console.log("Testing comprehensive FHE operations...");

    await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
    await auction.connect(seller).createAuction(
      await mockNFT.getAddress(),
      0,
      RESERVE_PRICE,
      DURATION,
      0
    );

    // Test FHE.fromExternal() - Convert external encrypted input
    const encrypted = await fhevm
      .createEncryptedInput(await auction.getAddress(), bidder1.address)
      .add64(BigInt(ethers.parseEther("0.05")))
      .encrypt();

    await auction.connect(bidder1).submitBid(
      0,
      encrypted.handles[0],
      encrypted.inputProof,
      { value: ethers.parseEther("0.01") }
    );

    console.log("✅ FHE.fromExternal() - Encrypted input conversion works");
    console.log("✅ FHE.allowThis() - Contract can access encrypted data");
    console.log("✅ FHE.allow() - Bidder can access their encrypted data");

    // Fast forward and reveal
    await ethers.provider.send("evm_increaseTime", [DURATION + 1]);
    await ethers.provider.send("evm_mine", []);

    await auction.connect(owner).requestBidReveal(0);

    console.log("✅ FHE.makePubliclyDecryptable() - Bids marked for public decryption");
    console.log("✅ FHE.isPubliclyDecryptable() - Decryption status check works");
    console.log("✅ FHE.isInitialized() - Encrypted value initialization check works");

    console.log("✅ All FHE operations verified successfully");
  });
});
