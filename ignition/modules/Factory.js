
const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");
const { ethers } = require("hardhat");

const FEE = ethers.parseUnits("0.01", 18)

module.exports = buildModule("FactoryModule", (m) => {
  const fee = m.getParameter("fee", FEE);

  const factory = m.contract("Factory", [fee]);

  return { factory };
})
