const { expect } = require("chai");
const { ethers, fhevm } = require("hardhat");

describe("SealedBidNFTAuction - Auction Types (FirstPrice vs Vickrey)", function () {
  let auction;
  let mockNFT;
  let owner, seller, bidder1, bidder2, bidder3, bidder4, bidder5;

  const RESERVE_PRICE = ethers.parseEther("0.01");
  const DURATION = 3600; // 1 hour

  beforeEach(async function () {
    if (!fhevm.isMock) {
      throw new Error("This test must run in FHEVM mock environment");
    }

    await fhevm.initializeCLIApi();
    [owner, seller, bidder1, bidder2, bidder3, bidder4, bidder5] = await ethers.getSigners();

    // Deploy contracts
    const MockNFTFactory = await ethers.getContractFactory("MockNFT");
    mockNFT = await MockNFTFactory.deploy();
    await mockNFT.waitForDeployment();

    const AuctionFactory = await ethers.getContractFactory("SealedBidNFTAuction");
    auction = await AuctionFactory.deploy();
    await auction.waitForDeployment();

    console.log("✅ Test setup complete");
  });

  describe("FirstPrice Auction Tests", function () {
    it("should create FirstPrice auction correctly", async function () {
      await mockNFT.connect(seller).mint(seller.address, "ipfs://first-price-nft");
      const tokenId = 0;

      const tx = await auction.connect(seller).createAuction(
        await mockNFT.getAddress(),
        tokenId,
        RESERVE_PRICE,
        DURATION,
        0 // FirstPrice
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

      expect(event.args.auctionType).to.equal(0); // FirstPrice

      const auctionData = await auction.getAuction(0);
      expect(auctionData[5]).to.equal(0); // FirstPrice type

      console.log("✅ FirstPrice auction created");
    });

    it("should settle FirstPrice auction with winner paying their bid", async function () {
      console.log("Testing FirstPrice auction settlement...");

      // Setup auction
      await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
      await auction.connect(seller).createAuction(
        await mockNFT.getAddress(),
        0,
        RESERVE_PRICE,
        DURATION,
        0 // FirstPrice
      );

      // Submit encrypted bids
      const bidders = [bidder1, bidder2, bidder3];
      const bidAmounts = [
        ethers.parseEther("0.05"), // Highest bid
        ethers.parseEther("0.03"), // Second highest
        ethers.parseEther("0.02")  // Third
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

      console.log("✅ All encrypted bids submitted");

      // End auction and reveal bids
      await ethers.provider.send("evm_increaseTime", [DURATION + 1]);
      await ethers.provider.send("evm_mine", []);

      await auction.connect(owner).requestBidReveal(0);

      // Simulate decryption and settlement
      const bidderAddresses = [bidder1.address, bidder2.address, bidder3.address];
      const cleartextBids = [
        bidAmounts[0],
        bidAmounts[1],
        bidAmounts[2]
      ];
      const proofs = ["0x00", "0x00", "0x00"]; // Simplified for testing

      await auction.connect(owner).settleBids(
        0,
        bidderAddresses,
        cleartextBids,
        proofs
      );

      // Verify FirstPrice settlement
      const auctionData = await auction.getAuction(0);
      expect(auctionData[6]).to.equal(2); // Settled status
      expect(auctionData[8]).to.equal(bidder1.address); // Winner
      expect(auctionData[9]).to.equal(bidAmounts[0]); // Highest bid
      expect(auctionData[10]).to.equal(bidAmounts[1]); // Second highest bid

      // In FirstPrice, payment should be the highest bid
      const paymentAmount = await auction.getPaymentAmount(0);
      expect(paymentAmount).to.equal(bidAmounts[0]);

      console.log("✅ FirstPrice: Winner pays their own bid (highest)");
    });

    it("should handle FirstPrice auction with single bidder", async function () {
      await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
      await auction.connect(seller).createAuction(
        await mockNFT.getAddress(),
        0,
        RESERVE_PRICE,
        DURATION,
        0
      );

      // Single bid
      const bidAmount = ethers.parseEther("0.05");
      const encrypted = await fhevm
        .createEncryptedInput(await auction.getAddress(), bidder1.address)
        .add64(BigInt(bidAmount))
        .encrypt();

      await auction.connect(bidder1).submitBid(
        0,
        encrypted.handles[0],
        encrypted.inputProof,
        { value: ethers.parseEther("0.01") }
      );

      // End and settle
      await ethers.provider.send("evm_increaseTime", [DURATION + 1]);
      await ethers.provider.send("evm_mine", []);

      await auction.connect(owner).requestBidReveal(0);
      await auction.connect(owner).settleBids(
        0,
        [bidder1.address],
        [bidAmount],
        ["0x00"]
      );

      // Verify
      const paymentAmount = await auction.getPaymentAmount(0);
      expect(paymentAmount).to.equal(bidAmount); // Pays full bid even if only bidder

      console.log("✅ FirstPrice with single bidder works correctly");
    });
  });

  describe("Vickrey (Second-Price) Auction Tests", function () {
    it("should create Vickrey auction correctly", async function () {
      await mockNFT.connect(seller).mint(seller.address, "ipfs://vickrey-nft");
      const tokenId = 0;

      const tx = await auction.connect(seller).createAuction(
        await mockNFT.getAddress(),
        tokenId,
        RESERVE_PRICE,
        DURATION,
        1 // Vickrey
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

      expect(event.args.auctionType).to.equal(1); // Vickrey

      const auctionData = await auction.getAuction(0);
      expect(auctionData[5]).to.equal(1); // Vickrey type

      console.log("✅ Vickrey auction created");
    });

    it("should settle Vickrey auction with winner paying second-highest bid", async function () {
      console.log("Testing Vickrey (second-price) auction settlement...");

      // Setup auction
      await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
      await auction.connect(seller).createAuction(
        await mockNFT.getAddress(),
        0,
        RESERVE_PRICE,
        DURATION,
        1 // Vickrey
      );

      // Submit encrypted bids
      const bidders = [bidder1, bidder2, bidder3, bidder4];
      const bidAmounts = [
        ethers.parseEther("0.08"), // Highest bid (winner)
        ethers.parseEther("0.06"), // Second highest (payment amount)
        ethers.parseEther("0.04"), // Third
        ethers.parseEther("0.02")  // Fourth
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

      console.log("✅ All encrypted bids submitted");

      // End auction and reveal bids
      await ethers.provider.send("evm_increaseTime", [DURATION + 1]);
      await ethers.provider.send("evm_mine", []);

      await auction.connect(owner).requestBidReveal(0);

      // Simulate decryption and settlement
      const bidderAddresses = bidders.map(b => b.address);
      const cleartextBids = bidAmounts;
      const proofs = bidAmounts.map(() => "0x00");

      await auction.connect(owner).settleBids(
        0,
        bidderAddresses,
        cleartextBids,
        proofs
      );

      // Verify Vickrey settlement
      const auctionData = await auction.getAuction(0);
      expect(auctionData[6]).to.equal(2); // Settled status
      expect(auctionData[8]).to.equal(bidder1.address); // Winner (highest bidder)
      expect(auctionData[9]).to.equal(bidAmounts[0]); // Highest bid recorded
      expect(auctionData[10]).to.equal(bidAmounts[1]); // Second highest bid recorded

      // In Vickrey, payment should be the SECOND highest bid
      const paymentAmount = await auction.getPaymentAmount(0);
      expect(paymentAmount).to.equal(bidAmounts[1]); // Second-highest

      console.log("✅ Vickrey: Winner pays second-highest bid");
      console.log(`   Winning bid: ${ethers.formatEther(bidAmounts[0])} ETH`);
      console.log(`   Payment: ${ethers.formatEther(bidAmounts[1])} ETH`);
    });

    it("should handle Vickrey auction with two bidders", async function () {
      await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
      await auction.connect(seller).createAuction(
        await mockNFT.getAddress(),
        0,
        RESERVE_PRICE,
        DURATION,
        1
      );

      // Two bids
      const bidAmounts = [
        ethers.parseEther("0.07"),
        ethers.parseEther("0.05")
      ];

      for (let i = 0; i < 2; i++) {
        const encrypted = await fhevm
          .createEncryptedInput(await auction.getAddress(), [bidder1, bidder2][i].address)
          .add64(BigInt(bidAmounts[i]))
          .encrypt();

        await auction.connect([bidder1, bidder2][i]).submitBid(
          0,
          encrypted.handles[0],
          encrypted.inputProof,
          { value: ethers.parseEther("0.01") }
        );
      }

      // End and settle
      await ethers.provider.send("evm_increaseTime", [DURATION + 1]);
      await ethers.provider.send("evm_mine", []);

      await auction.connect(owner).requestBidReveal(0);
      await auction.connect(owner).settleBids(
        0,
        [bidder1.address, bidder2.address],
        bidAmounts,
        ["0x00", "0x00"]
      );

      // Verify
      const paymentAmount = await auction.getPaymentAmount(0);
      expect(paymentAmount).to.equal(bidAmounts[1]); // Pays second bid

      console.log("✅ Vickrey with two bidders works correctly");
    });

    it("should handle Vickrey auction with single bidder", async function () {
      await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
      await auction.connect(seller).createAuction(
        await mockNFT.getAddress(),
        0,
        RESERVE_PRICE,
        DURATION,
        1
      );

      // Single bid
      const bidAmount = ethers.parseEther("0.05");
      const encrypted = await fhevm
        .createEncryptedInput(await auction.getAddress(), bidder1.address)
        .add64(BigInt(bidAmount))
        .encrypt();

      await auction.connect(bidder1).submitBid(
        0,
        encrypted.handles[0],
        encrypted.inputProof,
        { value: ethers.parseEther("0.01") }
      );

      // End and settle
      await ethers.provider.send("evm_increaseTime", [DURATION + 1]);
      await ethers.provider.send("evm_mine", []);

      await auction.connect(owner).requestBidReveal(0);
      await auction.connect(owner).settleBids(
        0,
        [bidder1.address],
        [bidAmount],
        ["0x00"]
      );

      // Verify - with single bidder, second-highest is 0
      const auctionData = await auction.getAuction(0);
      expect(auctionData[10]).to.equal(0); // Second highest is 0

      const paymentAmount = await auction.getPaymentAmount(0);
      expect(paymentAmount).to.equal(0); // Pays zero (edge case)

      console.log("✅ Vickrey with single bidder: payment is 0 (no second bid)");
    });
  });

  describe("Comparing FirstPrice vs Vickrey", function () {
    it("should demonstrate payment difference between auction types", async function () {
      console.log("Comparing FirstPrice vs Vickrey with same bids...");

      // Create two identical auctions with different types
      await mockNFT.connect(seller).mint(seller.address, "ipfs://first");
      await mockNFT.connect(seller).mint(seller.address, "ipfs://second");

      await auction.connect(seller).createAuction(
        await mockNFT.getAddress(),
        0,
        RESERVE_PRICE,
        DURATION,
        0 // FirstPrice
      );

      await auction.connect(seller).createAuction(
        await mockNFT.getAddress(),
        1,
        RESERVE_PRICE,
        DURATION,
        1 // Vickrey
      );

      // Same bids for both auctions
      const bidAmounts = [
        ethers.parseEther("0.10"),
        ethers.parseEther("0.07"),
        ethers.parseEther("0.05")
      ];

      // Bid on FirstPrice auction
      for (let i = 0; i < 3; i++) {
        const encrypted = await fhevm
          .createEncryptedInput(await auction.getAddress(), [bidder1, bidder2, bidder3][i].address)
          .add64(BigInt(bidAmounts[i]))
          .encrypt();

        await auction.connect([bidder1, bidder2, bidder3][i]).submitBid(
          0,
          encrypted.handles[0],
          encrypted.inputProof,
          { value: ethers.parseEther("0.01") }
        );
      }

      // Bid on Vickrey auction
      for (let i = 0; i < 3; i++) {
        const encrypted = await fhevm
          .createEncryptedInput(await auction.getAddress(), [bidder4, bidder5, bidder1][i].address)
          .add64(BigInt(bidAmounts[i]))
          .encrypt();

        await auction.connect([bidder4, bidder5, bidder1][i]).submitBid(
          1,
          encrypted.handles[0],
          encrypted.inputProof,
          { value: ethers.parseEther("0.01") }
        );
      }

      // End both auctions
      await ethers.provider.send("evm_increaseTime", [DURATION + 1]);
      await ethers.provider.send("evm_mine", []);

      await auction.connect(owner).requestBidReveal(0);
      await auction.connect(owner).requestBidReveal(1);

      // Settle both
      await auction.connect(owner).settleBids(
        0,
        [bidder1.address, bidder2.address, bidder3.address],
        bidAmounts,
        ["0x00", "0x00", "0x00"]
      );

      await auction.connect(owner).settleBids(
        1,
        [bidder4.address, bidder5.address, bidder1.address],
        bidAmounts,
        ["0x00", "0x00", "0x00"]
      );

      // Compare payment amounts
      const firstPricePayment = await auction.getPaymentAmount(0);
      const vickreyPayment = await auction.getPaymentAmount(1);

      console.log(`\n📊 Payment Comparison:`);
      console.log(`   Highest bid: ${ethers.formatEther(bidAmounts[0])} ETH`);
      console.log(`   Second bid: ${ethers.formatEther(bidAmounts[1])} ETH`);
      console.log(`   FirstPrice payment: ${ethers.formatEther(firstPricePayment)} ETH`);
      console.log(`   Vickrey payment: ${ethers.formatEther(vickreyPayment)} ETH`);
      console.log(`   Savings with Vickrey: ${ethers.formatEther(firstPricePayment - vickreyPayment)} ETH`);

      expect(firstPricePayment).to.equal(bidAmounts[0]); // Pays highest
      expect(vickreyPayment).to.equal(bidAmounts[1]); // Pays second-highest
      expect(vickreyPayment).to.be.lessThan(firstPricePayment);

      console.log("✅ Vickrey auction saves winner money compared to FirstPrice");
    });
  });

  describe("Reserve Price Tests", function () {
    it("should cancel auction if highest bid below reserve (FirstPrice)", async function () {
      await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
      await auction.connect(seller).createAuction(
        await mockNFT.getAddress(),
        0,
        ethers.parseEther("0.1"), // High reserve
        DURATION,
        0
      );

      // Low bid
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

      // End and settle
      await ethers.provider.send("evm_increaseTime", [DURATION + 1]);
      await ethers.provider.send("evm_mine", []);

      await auction.connect(owner).requestBidReveal(0);
      await auction.connect(owner).settleBids(
        0,
        [bidder1.address],
        [ethers.parseEther("0.05")],
        ["0x00"]
      );

      // Verify cancelled
      const auctionData = await auction.getAuction(0);
      expect(auctionData[6]).to.equal(3); // Cancelled status

      console.log("✅ FirstPrice auction cancelled when bid below reserve");
    });

    it("should cancel auction if highest bid below reserve (Vickrey)", async function () {
      await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
      await auction.connect(seller).createAuction(
        await mockNFT.getAddress(),
        0,
        ethers.parseEther("0.1"),
        DURATION,
        1
      );

      // Low bids
      const bidAmounts = [
        ethers.parseEther("0.08"),
        ethers.parseEther("0.06")
      ];

      for (let i = 0; i < 2; i++) {
        const encrypted = await fhevm
          .createEncryptedInput(await auction.getAddress(), [bidder1, bidder2][i].address)
          .add64(BigInt(bidAmounts[i]))
          .encrypt();

        await auction.connect([bidder1, bidder2][i]).submitBid(
          0,
          encrypted.handles[0],
          encrypted.inputProof,
          { value: ethers.parseEther("0.01") }
        );
      }

      // End and settle
      await ethers.provider.send("evm_increaseTime", [DURATION + 1]);
      await ethers.provider.send("evm_mine", []);

      await auction.connect(owner).requestBidReveal(0);
      await auction.connect(owner).settleBids(
        0,
        [bidder1.address, bidder2.address],
        bidAmounts,
        ["0x00", "0x00"]
      );

      // Verify cancelled
      const auctionData = await auction.getAuction(0);
      expect(auctionData[6]).to.equal(3); // Cancelled status

      console.log("✅ Vickrey auction cancelled when bid below reserve");
    });
  });

  describe("Complex Scenarios", function () {
    it("should handle tie in bids for FirstPrice auction", async function () {
      await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
      await auction.connect(seller).createAuction(
        await mockNFT.getAddress(),
        0,
        RESERVE_PRICE,
        DURATION,
        0
      );

      // Two identical highest bids
      const bidAmount = ethers.parseEther("0.05");
      for (let i = 0; i < 2; i++) {
        const encrypted = await fhevm
          .createEncryptedInput(await auction.getAddress(), [bidder1, bidder2][i].address)
          .add64(BigInt(bidAmount))
          .encrypt();

        await auction.connect([bidder1, bidder2][i]).submitBid(
          0,
          encrypted.handles[0],
          encrypted.inputProof,
          { value: ethers.parseEther("0.01") }
        );
      }

      // End and settle
      await ethers.provider.send("evm_increaseTime", [DURATION + 1]);
      await ethers.provider.send("evm_mine", []);

      await auction.connect(owner).requestBidReveal(0);
      await auction.connect(owner).settleBids(
        0,
        [bidder1.address, bidder2.address],
        [bidAmount, bidAmount],
        ["0x00", "0x00"]
      );

      // Winner is first in processing order
      const auctionData = await auction.getAuction(0);
      expect(auctionData[8]).to.equal(bidder1.address);

      console.log("✅ Tie handled by processing order (first bidder wins)");
    });

    it("should handle many bidders with varying amounts", async function () {
      console.log("Testing auction with 5 bidders...");

      await mockNFT.connect(seller).mint(seller.address, "ipfs://test");
      await auction.connect(seller).createAuction(
        await mockNFT.getAddress(),
        0,
        RESERVE_PRICE,
        DURATION,
        1 // Vickrey
      );

      const allBidders = [bidder1, bidder2, bidder3, bidder4, bidder5];
      const bidAmounts = [
        ethers.parseEther("0.12"),
        ethers.parseEther("0.09"),
        ethers.parseEther("0.07"),
        ethers.parseEther("0.04"),
        ethers.parseEther("0.02")
      ];

      for (let i = 0; i < 5; i++) {
        const encrypted = await fhevm
          .createEncryptedInput(await auction.getAddress(), allBidders[i].address)
          .add64(BigInt(bidAmounts[i]))
          .encrypt();

        await auction.connect(allBidders[i]).submitBid(
          0,
          encrypted.handles[0],
          encrypted.inputProof,
          { value: ethers.parseEther("0.01") }
        );
      }

      // End and settle
      await ethers.provider.send("evm_increaseTime", [DURATION + 1]);
      await ethers.provider.send("evm_mine", []);

      await auction.connect(owner).requestBidReveal(0);
      await auction.connect(owner).settleBids(
        0,
        allBidders.map(b => b.address),
        bidAmounts,
        bidAmounts.map(() => "0x00")
      );

      // Verify
      const auctionData = await auction.getAuction(0);
      expect(auctionData[8]).to.equal(bidder1.address); // Highest bidder
      expect(auctionData[9]).to.equal(bidAmounts[0]); // Highest amount
      expect(auctionData[10]).to.equal(bidAmounts[1]); // Second highest

      const payment = await auction.getPaymentAmount(0);
      expect(payment).to.equal(bidAmounts[1]);

      console.log("✅ Auction with 5 bidders handled correctly");
    });
  });
});
