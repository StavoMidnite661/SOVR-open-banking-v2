const fs = require("fs");
const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with", deployer.address);

  const initialOwner = process.env.INITIAL_OWNER || deployer.address;

  const Factory = await ethers.getContractFactory("CompliantFinancialMessaging");
  const contract = await Factory.deploy(initialOwner);
  await contract.deployed();
  console.log("Deployed to:", contract.address);

  // Save address to artifacts/deployed.json
  const deployed = {
    address: contract.address,
    network: (await ethers.provider.getNetwork()).name,
    owner: initialOwner
  };
  fs.writeFileSync("artifacts/deployed.json", JSON.stringify(deployed, null, 2));
  console.log("Saved deployed.json");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});