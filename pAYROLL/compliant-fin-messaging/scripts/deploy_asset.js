const fs = require("fs");
const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with", deployer.address);

  const initialOwner = process.env.INITIAL_OWNER || deployer.address;

  // Deploy Asset contract
  const Asset = await ethers.getContractFactory("Asset");
  const asset = await Asset.deploy(initialOwner);
  await asset.deployed();
  console.log("Asset contract deployed to:", asset.address);

  // Deploy ACHCreditController contract
  const ACHCreditController = await ethers.getContractFactory("ACHCreditController");
  const achCreditController = await ACHCreditController.deploy(asset.address);
  await achCreditController.deployed();
  console.log("ACHCreditController contract deployed to:", achCreditController.address);

  // Save deployed addresses
  const deployed = {
    asset: asset.address,
    achCreditController: achCreditController.address,
    network: (await ethers.provider.getNetwork()).name,
    owner: initialOwner
  };
  fs.writeFileSync("artifacts/deployed_asset.json", JSON.stringify(deployed, null, 2));
  console.log("Saved deployed_asset.json");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
