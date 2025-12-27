const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();

    console.log("Deploying contracts with the account:", deployer.address);

    // Deploy AuthorizationManager
    const AuthorizationManager = await ethers.getContractFactory("AuthorizationManager");
    const authManager = await AuthorizationManager.deploy(deployer.address); // signer is deployer
    await authManager.waitForDeployment();
    const authManagerAddress = await authManager.getAddress();
    console.log("AuthorizationManager deployed to:", authManagerAddress);

    // Deploy SecureVault
    const SecureVault = await ethers.getContractFactory("SecureVault");
    const vault = await SecureVault.deploy(authManagerAddress);
    await vault.waitForDeployment();
    const vaultAddress = await vault.getAddress();
    console.log("SecureVault deployed to:", vaultAddress);

    console.log("Network:", (await ethers.provider.getNetwork()).name);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});