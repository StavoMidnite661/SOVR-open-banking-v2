require("dotenv").config();
require("@nomiclabs/hardhat-ethers");
require("@nomiclabs/hardhat-etherscan");

const { INFURA_KEY, ALCHEMY_KEY, PRIVATE_KEY, POLYGONSCAN_API_KEY } = process.env;

module.exports = {
  solidity: {
    compilers: [{ version: "0.8.20", settings: { optimizer: { enabled: true, runs: 200 } } }],
  },
  networks: {
    hardhat: {},
    mumbai: {
      url: ALCHEMY_KEY ? `https://polygon-mumbai.g.alchemy.com/v2/${ALCHEMY_KEY}` : `https://rpc-mumbai.maticvigil.com/v1/${INFURA_KEY}`,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
    },
    polygon: {
      url: ALCHEMY_KEY ? `https://polygon-mainnet.g.alchemy.com/v2/${ALCHEMY_KEY}` : `https://rpc-mainnet.maticvigil.com/v1/${INFURA_KEY}`,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
    }
  },
  etherscan: {
    // Polygonscan API key for verification
    apiKey: {
      polygonMumbai: POLYGONSCAN_API_KEY || "",
      polygon: POLYGONSCAN_API_KEY || ""
    }
  }
};
