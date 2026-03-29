import { ethers, network, run } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying SensorSeal with account:", deployer.address);
  console.log(
    "Account balance:",
    ethers.formatEther(await ethers.provider.getBalance(deployer.address)),
    "ETH"
  );

  const factory = await ethers.getContractFactory("SensorSeal");
  const sensorSeal = await factory.deploy();
  await sensorSeal.waitForDeployment();

  const contractAddress = await sensorSeal.getAddress();
  console.log("SensorSeal deployed to:", contractAddress);

  // Verify on Etherscan if deploying to Sepolia
  if (network.name === "sepolia") {
    console.log("Waiting for 5 block confirmations...");
    await sensorSeal.deploymentTransaction()?.wait(5);
    console.log("Verifying contract on Etherscan...");
    try {
      await run("verify:verify", {
        address: contractAddress,
        constructorArguments: [],
      });
      console.log("Contract verified on Etherscan!");
    } catch (error: any) {
      if (error.message.includes("Already Verified")) {
        console.log("Contract already verified.");
      } else {
        console.error("Verification failed:", error.message);
      }
    }
  }

  // Copy ABI to frontend
  const artifactPath = path.resolve(
    __dirname,
    "../artifacts/contracts/SensorSeal.sol/SensorSeal.json"
  );
  const frontendDir = path.resolve(
    __dirname,
    "../../frontend/lib/contracts"
  );

  if (fs.existsSync(artifactPath)) {
    fs.mkdirSync(frontendDir, { recursive: true });

    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf-8"));
    const abiContent = `export const SENSOR_SEAL_ABI = ${JSON.stringify(artifact.abi, null, 2)} as const;\n`;
    fs.writeFileSync(path.join(frontendDir, "abi.ts"), abiContent);

    const configContent = `export const CONTRACT_ADDRESS = "${contractAddress}" as \`0x\${string}\`;\nexport const CHAIN_ID = ${network.name === "sepolia" ? 11155111 : 31337};\n`;
    fs.writeFileSync(path.join(frontendDir, "config.ts"), configContent);

    console.log("ABI and config written to frontend/lib/contracts/");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
