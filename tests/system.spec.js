const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Authorization-Governed Vault System", function () {
  let authManager, vault, signer, user;

  beforeEach(async function () {
    [signer, user] = await ethers.getSigners();

    const AuthManager = await ethers.getContractFactory("AuthorizationManager");
    authManager = await AuthManager.deploy(signer.address);
    await authManager.waitForDeployment();

    const Vault = await ethers.getContractFactory("SecureVault");
    vault = await Vault.deploy(await authManager.getAddress());
    await vault.waitForDeployment();
  });

  it("should accept deposits", async function () {
    await signer.sendTransaction({ to: vault.target, value: ethers.parseEther("1") });
    expect(await vault.totalBalance()).to.equal(ethers.parseEther("1"));
  });

  it("should allow authorized withdrawal", async function () {
    await signer.sendTransaction({ to: vault.target, value: ethers.parseEther("1") });

    const recipient = user.address;
    const amount = ethers.parseEther("0.5");
    const nonce = 1;

    const chainId = (await ethers.provider.getNetwork()).chainId;
    const messageHash = ethers.keccak256(ethers.solidityPacked(["address", "uint256", "address", "uint256", "uint256"], [vault.target, chainId, recipient, amount, nonce]));
    const signature = await signer.signMessage(ethers.getBytes(messageHash));

    await vault.connect(user).withdraw(recipient, amount, nonce, signature);

    expect(await vault.totalBalance()).to.equal(ethers.parseEther("0.5"));
    expect(await ethers.provider.getBalance(recipient)).to.be.above(ethers.parseEther("9999")); // approx
  });

  it("should prevent unauthorized withdrawal", async function () {
    await signer.sendTransaction({ to: vault.target, value: ethers.parseEther("1") });

    const recipient = user.address;
    const amount = ethers.parseEther("0.5");
    const nonce = 1;

    // Wrong signature
    const wrongSig = "0x" + "00".repeat(65);

    await expect(vault.connect(user).withdraw(recipient, amount, nonce, wrongSig)).to.be.revertedWith("Invalid authorization");
  });

  it("should prevent reuse of authorization", async function () {
    await signer.sendTransaction({ to: vault.target, value: ethers.parseEther("1") });

    const recipient = user.address;
    const amount = ethers.parseEther("0.5");
    const nonce = 1;

    const chainId = (await ethers.provider.getNetwork()).chainId;
    const messageHash = ethers.keccak256(ethers.solidityPacked(["address", "uint256", "address", "uint256", "uint256"], [vault.target, chainId, recipient, amount, nonce]));
    const signature = await signer.signMessage(ethers.getBytes(messageHash));

    await vault.connect(user).withdraw(recipient, amount, nonce, signature);

    await expect(vault.connect(user).withdraw(recipient, amount, nonce, signature)).to.be.revertedWith("Invalid authorization");
  });
});