const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MockNFT - ERC721 Functionality Tests", function () {
  let mockNFT;
  let owner, user1, user2, user3;

  beforeEach(async function () {
    [owner, user1, user2, user3] = await ethers.getSigners();

    const MockNFTFactory = await ethers.getContractFactory("MockNFT");
    mockNFT = await MockNFTFactory.deploy();
    await mockNFT.waitForDeployment();

    console.log("✅ MockNFT deployed at:", await mockNFT.getAddress());
  });

  it("should deploy with correct name and symbol", async function () {
    expect(await mockNFT.name()).to.equal("Mock Auction NFT");
    expect(await mockNFT.symbol()).to.equal("MANFT");
    console.log("✅ Contract name and symbol verified");
  });

  it("should mint NFT to specified address", async function () {
    const tokenURI = "ipfs://QmTest123";
    const tx = await mockNFT.connect(user1).mint(user1.address, tokenURI);
    const receipt = await tx.wait();

    // Verify Transfer event
    const transferEvent = receipt.logs.find(log => {
      try {
        const decoded = mockNFT.interface.parseLog(log);
        return decoded.name === 'Transfer';
      } catch {
        return false;
      }
    });

    expect(transferEvent).to.not.be.undefined;
    expect(transferEvent.args.from).to.equal(ethers.ZeroAddress);
    expect(transferEvent.args.to).to.equal(user1.address);
    expect(transferEvent.args.tokenId).to.equal(0);

    // Verify ownership
    const owner = await mockNFT.ownerOf(0);
    expect(owner).to.equal(user1.address);

    // Verify token URI
    const uri = await mockNFT.tokenURI(0);
    expect(uri).to.equal(tokenURI);

    // Verify balance
    const balance = await mockNFT.balanceOf(user1.address);
    expect(balance).to.equal(1);

    console.log("✅ NFT minted successfully with correct metadata");
  });

  it("should mint multiple NFTs with sequential token IDs", async function () {
    const tokenURIs = [
      "ipfs://QmTest1",
      "ipfs://QmTest2",
      "ipfs://QmTest3"
    ];

    for (let i = 0; i < tokenURIs.length; i++) {
      await mockNFT.connect(user1).mint(user1.address, tokenURIs[i]);
    }

    // Verify all tokens
    for (let i = 0; i < tokenURIs.length; i++) {
      const owner = await mockNFT.ownerOf(i);
      expect(owner).to.equal(user1.address);

      const uri = await mockNFT.tokenURI(i);
      expect(uri).to.equal(tokenURIs[i]);
    }

    const balance = await mockNFT.balanceOf(user1.address);
    expect(balance).to.equal(3);

    console.log("✅ Multiple NFTs minted with sequential IDs");
  });

  it("should batch mint multiple NFTs efficiently", async function () {
    const tokenURIs = [
      "ipfs://Batch1",
      "ipfs://Batch2",
      "ipfs://Batch3",
      "ipfs://Batch4",
      "ipfs://Batch5"
    ];

    const tx = await mockNFT.connect(user1).batchMint(user2.address, tokenURIs);
    const receipt = await tx.wait();

    // Verify Transfer events
    const transferEvents = receipt.logs.filter(log => {
      try {
        const decoded = mockNFT.interface.parseLog(log);
        return decoded.name === 'Transfer';
      } catch {
        return false;
      }
    });

    expect(transferEvents.length).to.equal(5);

    // Verify all tokens
    for (let i = 0; i < tokenURIs.length; i++) {
      const owner = await mockNFT.ownerOf(i);
      expect(owner).to.equal(user2.address);

      const uri = await mockNFT.tokenURI(i);
      expect(uri).to.equal(tokenURIs[i]);
    }

    const balance = await mockNFT.balanceOf(user2.address);
    expect(balance).to.equal(5);

    console.log("✅ Batch mint works correctly");
  });

  it("should approve and transfer NFT", async function () {
    // Mint NFT to user1
    await mockNFT.connect(user1).mint(user1.address, "ipfs://Test");
    const tokenId = 0;

    // Approve user2
    const approveTx = await mockNFT.connect(user1).approve(user2.address, tokenId);
    const approveReceipt = await approveTx.wait();

    // Verify Approval event
    const approvalEvent = approveReceipt.logs.find(log => {
      try {
        const decoded = mockNFT.interface.parseLog(log);
        return decoded.name === 'Approval';
      } catch {
        return false;
      }
    });

    expect(approvalEvent).to.not.be.undefined;
    expect(approvalEvent.args.owner).to.equal(user1.address);
    expect(approvalEvent.args.approved).to.equal(user2.address);

    // Verify approval
    const approved = await mockNFT.getApproved(tokenId);
    expect(approved).to.equal(user2.address);

    // Transfer by approved user
    await mockNFT.connect(user2).transferFrom(user1.address, user3.address, tokenId);

    // Verify new owner
    const newOwner = await mockNFT.ownerOf(tokenId);
    expect(newOwner).to.equal(user3.address);

    // Verify balances updated
    expect(await mockNFT.balanceOf(user1.address)).to.equal(0);
    expect(await mockNFT.balanceOf(user3.address)).to.equal(1);

    // Verify approval cleared
    const clearedApproval = await mockNFT.getApproved(tokenId);
    expect(clearedApproval).to.equal(ethers.ZeroAddress);

    console.log("✅ Approval and transfer works correctly");
  });

  it("should set and use operator approval for all tokens", async function () {
    // Mint multiple NFTs to user1
    await mockNFT.connect(user1).mint(user1.address, "ipfs://Token1");
    await mockNFT.connect(user1).mint(user1.address, "ipfs://Token2");
    await mockNFT.connect(user1).mint(user1.address, "ipfs://Token3");

    // Set operator for all
    const setApprovalTx = await mockNFT.connect(user1).setApprovalForAll(user2.address, true);
    const receipt = await setApprovalTx.wait();

    // Verify ApprovalForAll event
    const approvalEvent = receipt.logs.find(log => {
      try {
        const decoded = mockNFT.interface.parseLog(log);
        return decoded.name === 'ApprovalForAll';
      } catch {
        return false;
      }
    });

    expect(approvalEvent).to.not.be.undefined;
    expect(approvalEvent.args.operator).to.equal(user2.address);
    expect(approvalEvent.args.approved).to.equal(true);

    // Verify operator status
    const isOperator = await mockNFT.isApprovedForAll(user1.address, user2.address);
    expect(isOperator).to.equal(true);

    // Transfer multiple tokens as operator
    await mockNFT.connect(user2).transferFrom(user1.address, user3.address, 0);
    await mockNFT.connect(user2).transferFrom(user1.address, user3.address, 1);

    // Verify transfers
    expect(await mockNFT.ownerOf(0)).to.equal(user3.address);
    expect(await mockNFT.ownerOf(1)).to.equal(user3.address);
    expect(await mockNFT.balanceOf(user3.address)).to.equal(2);

    console.log("✅ Operator approval for all tokens works");
  });

  it("should revoke operator approval", async function () {
    // Mint and approve
    await mockNFT.connect(user1).mint(user1.address, "ipfs://Test");
    await mockNFT.connect(user1).setApprovalForAll(user2.address, true);

    // Verify approved
    expect(await mockNFT.isApprovedForAll(user1.address, user2.address)).to.equal(true);

    // Revoke approval
    await mockNFT.connect(user1).setApprovalForAll(user2.address, false);

    // Verify revoked
    expect(await mockNFT.isApprovedForAll(user1.address, user2.address)).to.equal(false);

    // Attempt transfer should fail
    await expect(
      mockNFT.connect(user2).transferFrom(user1.address, user3.address, 0)
    ).to.be.revertedWith("Not authorized");

    console.log("✅ Operator approval revocation works");
  });

  it("should reject transfer from non-authorized user", async function () {
    await mockNFT.connect(user1).mint(user1.address, "ipfs://Test");
    const tokenId = 0;

    // Try to transfer without approval
    await expect(
      mockNFT.connect(user2).transferFrom(user1.address, user3.address, tokenId)
    ).to.be.revertedWith("Not authorized");

    console.log("✅ Unauthorized transfer correctly rejected");
  });

  it("should reject transfer with wrong owner", async function () {
    await mockNFT.connect(user1).mint(user1.address, "ipfs://Test");
    const tokenId = 0;

    // Try to transfer with wrong 'from' address
    await expect(
      mockNFT.connect(user1).transferFrom(user2.address, user3.address, tokenId)
    ).to.be.revertedWith("Wrong owner");

    console.log("✅ Transfer with wrong owner rejected");
  });

  it("should reject transfer to zero address", async function () {
    await mockNFT.connect(user1).mint(user1.address, "ipfs://Test");
    const tokenId = 0;

    // Try to transfer to zero address
    await expect(
      mockNFT.connect(user1).transferFrom(user1.address, ethers.ZeroAddress, tokenId)
    ).to.be.revertedWith("Invalid recipient");

    console.log("✅ Transfer to zero address rejected");
  });

  it("should reject ownerOf for non-existent token", async function () {
    await expect(
      mockNFT.ownerOf(999)
    ).to.be.revertedWith("Token does not exist");

    console.log("✅ ownerOf correctly rejects non-existent tokens");
  });

  it("should reject tokenURI for non-existent token", async function () {
    await expect(
      mockNFT.tokenURI(999)
    ).to.be.revertedWith("Token does not exist");

    console.log("✅ tokenURI correctly rejects non-existent tokens");
  });

  it("should reject balanceOf for zero address", async function () {
    await expect(
      mockNFT.balanceOf(ethers.ZeroAddress)
    ).to.be.revertedWith("Invalid owner");

    console.log("✅ balanceOf correctly rejects zero address");
  });

  it("should handle complex transfer scenarios", async function () {
    console.log("Testing complex transfer scenarios...");

    // Mint NFTs to multiple users
    await mockNFT.connect(user1).mint(user1.address, "ipfs://NFT1");
    await mockNFT.connect(user2).mint(user2.address, "ipfs://NFT2");
    await mockNFT.connect(user3).mint(user3.address, "ipfs://NFT3");

    // Create approval chain: user1 approves user2, user2 transfers to user3
    await mockNFT.connect(user1).approve(user2.address, 0);
    await mockNFT.connect(user2).transferFrom(user1.address, user3.address, 0);

    // Verify final state
    expect(await mockNFT.ownerOf(0)).to.equal(user3.address);
    expect(await mockNFT.ownerOf(1)).to.equal(user2.address);
    expect(await mockNFT.ownerOf(2)).to.equal(user3.address);

    expect(await mockNFT.balanceOf(user1.address)).to.equal(0);
    expect(await mockNFT.balanceOf(user2.address)).to.equal(1);
    expect(await mockNFT.balanceOf(user3.address)).to.equal(2);

    console.log("✅ Complex transfer scenarios work correctly");
  });

  it("should handle multiple transfers of same token", async function () {
    await mockNFT.connect(user1).mint(user1.address, "ipfs://Test");
    const tokenId = 0;

    // Transfer chain: user1 -> user2 -> user3 -> user1
    await mockNFT.connect(user1).transferFrom(user1.address, user2.address, tokenId);
    expect(await mockNFT.ownerOf(tokenId)).to.equal(user2.address);

    await mockNFT.connect(user2).transferFrom(user2.address, user3.address, tokenId);
    expect(await mockNFT.ownerOf(tokenId)).to.equal(user3.address);

    await mockNFT.connect(user3).transferFrom(user3.address, user1.address, tokenId);
    expect(await mockNFT.ownerOf(tokenId)).to.equal(user1.address);

    console.log("✅ Multiple transfers of same token work correctly");
  });

  it("should maintain correct balance after multiple mints and transfers", async function () {
    // Complex scenario with mints and transfers
    await mockNFT.connect(user1).mint(user1.address, "ipfs://1");
    await mockNFT.connect(user1).mint(user1.address, "ipfs://2");
    await mockNFT.connect(user2).mint(user2.address, "ipfs://3");

    expect(await mockNFT.balanceOf(user1.address)).to.equal(2);
    expect(await mockNFT.balanceOf(user2.address)).to.equal(1);

    await mockNFT.connect(user1).transferFrom(user1.address, user2.address, 0);

    expect(await mockNFT.balanceOf(user1.address)).to.equal(1);
    expect(await mockNFT.balanceOf(user2.address)).to.equal(2);

    await mockNFT.connect(user2).transferFrom(user2.address, user3.address, 2);

    expect(await mockNFT.balanceOf(user2.address)).to.equal(1);
    expect(await mockNFT.balanceOf(user3.address)).to.equal(1);

    console.log("✅ Balances correctly maintained through complex operations");
  });

  it("should test edge case: approval override", async function () {
    await mockNFT.connect(user1).mint(user1.address, "ipfs://Test");
    const tokenId = 0;

    // Approve user2
    await mockNFT.connect(user1).approve(user2.address, tokenId);
    expect(await mockNFT.getApproved(tokenId)).to.equal(user2.address);

    // Override with user3
    await mockNFT.connect(user1).approve(user3.address, tokenId);
    expect(await mockNFT.getApproved(tokenId)).to.equal(user3.address);

    // user2 should no longer be able to transfer
    await expect(
      mockNFT.connect(user2).transferFrom(user1.address, user2.address, tokenId)
    ).to.be.revertedWith("Not authorized");

    // user3 should be able to transfer
    await mockNFT.connect(user3).transferFrom(user1.address, user3.address, tokenId);
    expect(await mockNFT.ownerOf(tokenId)).to.equal(user3.address);

    console.log("✅ Approval override works correctly");
  });

  it("should test that owner can always transfer their own tokens", async function () {
    await mockNFT.connect(user1).mint(user1.address, "ipfs://Test");
    const tokenId = 0;

    // Owner transfers without explicit approval
    await mockNFT.connect(user1).transferFrom(user1.address, user2.address, tokenId);
    expect(await mockNFT.ownerOf(tokenId)).to.equal(user2.address);

    console.log("✅ Owner can transfer without self-approval");
  });

  it("should test operator can approve tokens on behalf of owner", async function () {
    await mockNFT.connect(user1).mint(user1.address, "ipfs://Test");
    const tokenId = 0;

    // Set user2 as operator
    await mockNFT.connect(user1).setApprovalForAll(user2.address, true);

    // Operator approves user3
    await mockNFT.connect(user2).approve(user3.address, tokenId);
    expect(await mockNFT.getApproved(tokenId)).to.equal(user3.address);

    // user3 can now transfer
    await mockNFT.connect(user3).transferFrom(user1.address, user3.address, tokenId);
    expect(await mockNFT.ownerOf(tokenId)).to.equal(user3.address);

    console.log("✅ Operator can approve on behalf of owner");
  });
});
